"""
Lead Evaluation Agent
----------------------
Rules (in order):
  1. Always check service area first (maps_agent).
  2. If outside the service area -> auto-reject. This is final, no human
     approval queue needed (matches the "politely reject" requirement).
  3. If inside -> ask the LLM to classify priority (low/medium/high) based
     on service type + description.
  4. NEVER changes production lead status directly to "accepted" - it only
     ever proposes a decision and drops it into the human approval queue.
     The owner has the final say (matches the "AI never executes directly" rule).

This agent logs every decision to the ai_decisions table for auditability.
"""
from sqlalchemy.orm import Session

from app.agents import maps_agent
from app.models import AIDecision, ApprovalQueueItem, ApprovalStatus, Lead, LeadStatus
from app.services.llm_client import llm_client

SYSTEM_PROMPT = """You are a lead triage assistant for a custom woodworking/carpentry
business (modular kitchens, wardrobes, TV units, doors, renovation work).
Given a service request, classify its priority as "low", "medium", or "high"
based on likely job value and urgency, and give a one-sentence reason.
Respond ONLY as JSON: {"priority": "...", "reason": "...", "confidence": 0.0-1.0}"""


async def evaluate_lead(db: Session, lead: Lead) -> AIDecision:
    # Step 1: service area check
    area_result = await maps_agent.check_service_area(
        latitude=lead.customer.latitude,
        longitude=lead.customer.longitude,
        address=lead.customer.address,
    )
    lead.is_inside_service_area = area_result["is_inside_service_area"]
    lead.distance_km = area_result["distance_km"]

    if not area_result["is_inside_service_area"]:
        lead.status = LeadStatus.AUTO_REJECTED_OUT_OF_AREA
        decision = AIDecision(
            lead_id=lead.id,
            decision="reject",
            reason=f"Outside service area ({area_result['distance_km']} km away).",
            confidence=1.0,
        )
        db.add(decision)
        db.commit()
        db.refresh(decision)
        return decision

    # Step 2: priority classification via LLM
    user_prompt = (
        f"Service type: {lead.service_type}\n"
        f"Description: {lead.description or 'N/A'}\n"
        f"Distance from shop: {area_result['distance_km']} km"
    )
    llm_result = await llm_client.complete_json(SYSTEM_PROMPT, user_prompt)
    lead.priority = llm_result.get("priority", "medium")
    lead.status = LeadStatus.PENDING_APPROVAL

    decision = AIDecision(
        lead_id=lead.id,
        decision="accept",
        reason=llm_result.get("reason", ""),
        confidence=float(llm_result.get("confidence", 0.5)),
        raw_model_output=str(llm_result),
    )
    db.add(decision)
    db.commit()
    db.refresh(decision)

    # Step 3: never auto-execute - always drop into human approval queue
    queue_item = ApprovalQueueItem(
        lead_id=lead.id,
        ai_decision_id=decision.id,
        status=ApprovalStatus.PENDING,
    )
    db.add(queue_item)
    db.commit()

    return decision
