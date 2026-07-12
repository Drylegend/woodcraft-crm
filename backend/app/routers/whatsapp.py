from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.agents import whatsapp_agent
from app.database import get_db
from app.models import WhatsAppLog

router = APIRouter(prefix="/whatsapp", tags=["whatsapp"])


@router.post("/send-daily-summary-now")
async def send_now(db: Session = Depends(get_db)):
    """Manual trigger for testing - the real one runs automatically on a
    schedule (see main.py), once per day, never spamming."""
    log = await whatsapp_agent.send_daily_summary(db)
    return {"status": log.status, "message": log.message}


@router.get("/logs")
def logs(db: Session = Depends(get_db)):
    return db.query(WhatsAppLog).order_by(WhatsAppLog.created_at.desc()).limit(30).all()
