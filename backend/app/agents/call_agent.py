"""
Voice Calling Agent
--------------------
Places (or simulates) an outbound call to a lead, then stores a transcript,
an AI-generated summary, and a detected outcome.

Three modes, controlled by `provider`:
  - "mock"   : no keys needed, generates a fake transcript so you can build
               the rest of the CRM UI against a stable response shape today.
  - "twilio" : uses TWILIO_* keys once you paste them in .env.
  - "vapi"   : uses VAPI_* keys once you paste them in .env.

Wire up your Twilio/VAPI webhook to POST the final transcript back to
`/calls/{call_id}/complete` (see routers/calls.py) - that's where the LLM
summary + outcome detection actually happens, regardless of provider.
"""
from sqlalchemy.orm import Session

from app.config import settings
from app.models import Call, CallOutcome, Lead
from app.services.llm_client import llm_client

SUMMARY_SYSTEM_PROMPT = """You summarize phone call transcripts between a
woodworking business and a customer lead. Extract:
- a 2-3 sentence summary
- outcome: one of "interested", "not_interested", "busy", "call_back_later", "no_answer"
Respond ONLY as JSON: {"summary": "...", "outcome": "..."}"""


async def start_call(db: Session, lead: Lead, provider: str = "mock") -> Call:
    call = Call(lead_id=lead.id, provider=provider)

    if provider == "mock":
        call.provider_call_id = "mock-call-id"
        call.transcript = (
            "[MOCK CALL - paste TWILIO_* or VAPI_* keys in .env to place real calls]\n"
            "Agent: Hi, this is regarding your enquiry for a modular kitchen. "
            "Customer: Yes, I'm interested, can you share a quote?"
        )
    elif provider == "twilio":
        if not settings.TWILIO_ACCOUNT_SID:
            raise RuntimeError("TWILIO_ACCOUNT_SID/AUTH_TOKEN not set in .env yet.")
        call.provider_call_id = await _place_twilio_call(lead)
    elif provider == "vapi":
        if not settings.VAPI_API_KEY:
            raise RuntimeError("VAPI_API_KEY not set in .env yet.")
        call.provider_call_id = await _place_vapi_call(lead)
    else:
        raise ValueError(f"Unknown provider: {provider}")

    db.add(call)
    db.commit()
    db.refresh(call)

    # For mock mode we can summarize immediately since we already "have" a transcript.
    if provider == "mock":
        await complete_call(db, call, call.transcript)

    return call


async def complete_call(db: Session, call: Call, transcript: str) -> Call:
    """Called once the real transcript is available (e.g. from a Twilio/VAPI
    webhook) to generate the summary + outcome."""
    call.transcript = transcript
    result = await llm_client.complete_json(SUMMARY_SYSTEM_PROMPT, transcript)
    call.summary = result.get("summary", "")
    try:
        call.outcome = CallOutcome(result.get("outcome", "no_answer"))
    except ValueError:
        call.outcome = CallOutcome.NO_ANSWER

    db.add(call)
    db.commit()
    db.refresh(call)
    return call


async def _place_twilio_call(lead: Lead) -> str:
    # Real implementation once keys are pasted in .env:
    #
    # from twilio.rest import Client
    # client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)
    # call = client.calls.create(
    #     to=lead.customer.phone,
    #     from_=settings.TWILIO_PHONE_NUMBER,
    #     url="https://your-domain.com/twilio/voice-webhook",
    # )
    # return call.sid
    raise NotImplementedError(
        "Add `twilio` to requirements.txt and uncomment the code in "
        "_place_twilio_call() once TWILIO keys are in .env."
    )


async def _place_vapi_call(lead: Lead) -> str:
    # Real implementation once keys are pasted in .env:
    #
    # async with httpx.AsyncClient() as client:
    #     resp = await client.post(
    #         "https://api.vapi.ai/call",
    #         headers={"Authorization": f"Bearer {settings.VAPI_API_KEY}"},
    #         json={"assistantId": settings.VAPI_ASSISTANT_ID,
    #               "customer": {"number": lead.customer.phone}},
    #     )
    #     return resp.json()["id"]
    raise NotImplementedError(
        "Uncomment the code in _place_vapi_call() once VAPI keys are in .env."
    )
