from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.agents.lead_evaluator import evaluate_lead
from app.database import get_db
from app.models import AIDecision, ApprovalQueueItem, ApprovalStatus, Customer, Lead, LeadStatus
from app.schemas import ApprovalActionRequest, LeadCreate, LeadOut

router = APIRouter(prefix="/leads", tags=["leads"])


@router.post("", response_model=LeadOut)
async def create_lead(payload: LeadCreate, db: Session = Depends(get_db)):
    customer = Customer(**payload.customer.model_dump())
    db.add(customer)
    db.commit()
    db.refresh(customer)

    lead = Lead(
        customer_id=customer.id,
        service_type=payload.service_type,
        description=payload.description,
        source=payload.source,
        status=LeadStatus.NEW,
    )
    db.add(lead)
    db.commit()
    db.refresh(lead)

    # Run the AI evaluation agent immediately (service-area check + priority)
    await evaluate_lead(db, lead)
    db.refresh(lead)
    return lead


@router.get("", response_model=list[LeadOut])
def list_leads(db: Session = Depends(get_db)):
    return db.query(Lead).filter(Lead.is_deleted.is_(False)).order_by(Lead.created_at.desc()).all()


@router.get("/{lead_id}", response_model=LeadOut)
def get_lead(lead_id: int, db: Session = Depends(get_db)):
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(404, "Lead not found")
    return lead


@router.get("/approvals/queue")
def list_approval_queue(db: Session = Depends(get_db)):
    items = (
        db.query(ApprovalQueueItem)
        .filter(ApprovalQueueItem.status == ApprovalStatus.PENDING)
        .order_by(ApprovalQueueItem.created_at.desc())
        .all()
    )
    result = []
    for i in items:
        lead = db.query(Lead).filter(Lead.id == i.lead_id).first()
        customer = db.query(Customer).filter(Customer.id == lead.customer_id).first() if lead else None
        ai_decision = db.query(AIDecision).filter(AIDecision.id == i.ai_decision_id).first()
        result.append({
            "id": i.id,
            "lead_id": i.lead_id,
            "status": i.status,
            "created_at": i.created_at,
            "lead": {
                "id": lead.id,
                "service_type": lead.service_type,
                "description": lead.description,
                "priority": lead.priority,
                "distance_km": lead.distance_km,
                "is_inside_service_area": lead.is_inside_service_area,
                "source": lead.source,
                "customer": {
                    "name": customer.name if customer else "Unknown",
                    "phone": customer.phone if customer else "",
                    "address": customer.address if customer else "",
                    "latitude": customer.latitude if customer else None,
                    "longitude": customer.longitude if customer else None,
                },
                "ai_decision": {
                    "decision": ai_decision.decision if ai_decision else None,
                    "reason": ai_decision.reason if ai_decision else None,
                    "confidence": ai_decision.confidence if ai_decision else 0,
                },
            } if lead else None,
        })
    return result


@router.post("/approvals/{item_id}/action")
def act_on_approval(item_id: int, payload: ApprovalActionRequest, db: Session = Depends(get_db)):
    item = db.query(ApprovalQueueItem).filter(ApprovalQueueItem.id == item_id).first()
    if not item:
        raise HTTPException(404, "Approval item not found")

    lead = db.query(Lead).filter(Lead.id == item.lead_id).first()

    if payload.action == "approve":
        item.status = ApprovalStatus.APPROVED
        lead.status = LeadStatus.ACCEPTED
    elif payload.action == "reject":
        item.status = ApprovalStatus.REJECTED
        lead.status = LeadStatus.REJECTED
    elif payload.action == "modify":
        item.status = ApprovalStatus.MODIFIED
    else:
        raise HTTPException(400, "action must be approve | reject | modify")

    item.reviewer_notes = payload.reviewer_notes
    item.reviewed_by = payload.reviewed_by
    db.add(item)
    db.add(lead)
    db.commit()
    return {"ok": True, "lead_status": lead.status}
