from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.agents import call_agent
from app.database import get_db
from app.models import Call, Lead
from app.schemas import CallStartRequest

router = APIRouter(prefix="/calls", tags=["calls"])


class CallCompleteRequest(BaseModel):
    transcript: str


@router.post("/start")
async def start_call(payload: CallStartRequest, db: Session = Depends(get_db)):
    lead = db.query(Lead).filter(Lead.id == payload.lead_id).first()
    if not lead:
        raise HTTPException(404, "Lead not found")
    try:
        call = await call_agent.start_call(db, lead, provider=payload.provider)
    except (RuntimeError, NotImplementedError) as e:
        raise HTTPException(400, str(e))
    return {
        "call_id": call.id,
        "provider": call.provider,
        "summary": call.summary,
        "outcome": call.outcome,
    }


@router.post("/{call_id}/complete")
async def complete_call(call_id: int, payload: CallCompleteRequest, db: Session = Depends(get_db)):
    """Point your Twilio/VAPI webhook here once you have real keys - it posts
    the final transcript and this generates the summary + outcome."""
    call = db.query(Call).filter(Call.id == call_id).first()
    if not call:
        raise HTTPException(404, "Call not found")
    call = await call_agent.complete_call(db, call, payload.transcript)
    return {"call_id": call.id, "summary": call.summary, "outcome": call.outcome}


@router.get("")
def list_calls(db: Session = Depends(get_db)):
    calls = db.query(Call).order_by(Call.created_at.desc()).all()
    return [
        {
            "id": c.id,
            "lead_id": c.lead_id,
            "provider": c.provider,
            "summary": c.summary,
            "outcome": c.outcome,
            "created_at": c.created_at,
        }
        for c in calls
    ]
