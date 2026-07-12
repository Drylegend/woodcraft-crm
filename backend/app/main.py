from contextlib import asynccontextmanager

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.agents import whatsapp_agent
from app.config import settings
from app.database import Base, SessionLocal, engine
from app.routers import calls, leads, maps, whatsapp

scheduler = AsyncIOScheduler()


async def scheduled_daily_summary():
    db = SessionLocal()
    try:
        await whatsapp_agent.send_daily_summary(db)
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    scheduler.add_job(
        scheduled_daily_summary,
        "cron",
        hour=settings.DAILY_SUMMARY_HOUR,
        minute=settings.DAILY_SUMMARY_MINUTE,
        id="daily_whatsapp_summary",
        replace_existing=True,
    )
    scheduler.start()
    yield
    scheduler.shutdown()


app = FastAPI(title=settings.APP_NAME, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten this once the frontend domain is known
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(leads.router)
app.include_router(maps.router)
app.include_router(calls.router)
app.include_router(whatsapp.router)


@app.get("/")
def root():
    return {"status": "ok", "app": settings.APP_NAME, "env": settings.ENV}


@app.get("/health")
def health():
    return {"status": "healthy"}
