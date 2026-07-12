"""
WhatsApp Agent
---------------
Sends exactly ONE daily summary to the owner (never per-event spam).
Scheduled by APScheduler in main.py at DAILY_SUMMARY_HOUR:MINUTE.
"""
from datetime import datetime, timedelta

import httpx
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.config import settings
from app.models import Call, Lead, LeadStatus, WhatsAppLog


def build_daily_summary(db: Session) -> str:
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)

    todays_leads = db.query(Lead).filter(Lead.created_at >= today_start).count()
    pending = db.query(Lead).filter(Lead.status == LeadStatus.PENDING_APPROVAL).count()
    accepted_today = (
        db.query(Lead)
        .filter(Lead.status == LeadStatus.ACCEPTED, Lead.updated_at >= today_start)
        .count()
    )
    rejected_today = (
        db.query(Lead)
        .filter(
            Lead.status.in_([LeadStatus.REJECTED, LeadStatus.AUTO_REJECTED_OUT_OF_AREA]),
            Lead.updated_at >= today_start,
        )
        .count()
    )
    completed_today = (
        db.query(Lead)
        .filter(Lead.status == LeadStatus.COMPLETED, Lead.updated_at >= today_start)
        .count()
    )
    calls_today = db.query(Call).filter(Call.created_at >= today_start).count()

    return (
        "*WoodCraft CRM - Daily Summary*\n"
        f"Date: {today_start.strftime('%d %b %Y')}\n\n"
        f"New leads today: {todays_leads}\n"
        f"Pending your approval: {pending}\n"
        f"Accepted today: {accepted_today}\n"
        f"Rejected today: {rejected_today}\n"
        f"Completed today: {completed_today}\n"
        f"Calls made today: {calls_today}\n"
    )


async def send_daily_summary(db: Session) -> WhatsAppLog:
    message = build_daily_summary(db)

    if not settings.WHATSAPP_CLOUD_API_TOKEN or not settings.WHATSAPP_OWNER_NUMBER:
        log = WhatsAppLog(
            to_number=settings.WHATSAPP_OWNER_NUMBER or "unset",
            message=message,
            status="mock - WHATSAPP_CLOUD_API_TOKEN not set in .env yet",
        )
        db.add(log)
        db.commit()
        db.refresh(log)
        return log

    async with httpx.AsyncClient(timeout=15) as client:
        try:
            resp = await client.post(
                f"https://graph.facebook.com/v20.0/{settings.WHATSAPP_PHONE_NUMBER_ID}/messages",
                headers={"Authorization": f"Bearer {settings.WHATSAPP_CLOUD_API_TOKEN}"},
                json={
                    "messaging_product": "whatsapp",
                    "to": settings.WHATSAPP_OWNER_NUMBER,
                    "type": "text",
                    "text": {"body": message},
                },
            )
            resp.raise_for_status()
            status = "sent"
        except Exception as e:  # noqa: BLE001
            status = f"failed: {e}"

    log = WhatsAppLog(to_number=settings.WHATSAPP_OWNER_NUMBER, message=message, status=status)
    db.add(log)
    db.commit()
    db.refresh(log)
    return log
