import enum
from datetime import datetime

from sqlalchemy import (
    Boolean, Column, DateTime, Enum, Float, ForeignKey, Integer, String, Text
)
from sqlalchemy.orm import relationship

from app.database import Base


class LeadStatus(str, enum.Enum):
    NEW = "new"
    AUTO_REJECTED_OUT_OF_AREA = "auto_rejected_out_of_area"
    PENDING_APPROVAL = "pending_approval"
    ACCEPTED = "accepted"
    REJECTED = "rejected"
    CONTACTED = "contacted"
    SITE_VISIT_SCHEDULED = "site_visit_scheduled"
    QUOTATION_SENT = "quotation_sent"
    WORK_STARTED = "work_started"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class ApprovalStatus(str, enum.Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    MODIFIED = "modified"


class CallOutcome(str, enum.Enum):
    INTERESTED = "interested"
    NOT_INTERESTED = "not_interested"
    BUSY = "busy"
    CALL_BACK_LATER = "call_back_later"
    NO_ANSWER = "no_answer"


class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    phone = Column(String, nullable=False, index=True)
    address = Column(String)
    latitude = Column(Float)
    longitude = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)
    is_deleted = Column(Boolean, default=False)

    leads = relationship("Lead", back_populates="customer")


class Lead(Base):
    __tablename__ = "leads"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"))
    service_type = Column(String, nullable=False)  # e.g. Modular Kitchen, Wardrobe
    description = Column(Text)
    status = Column(Enum(LeadStatus), default=LeadStatus.NEW)
    priority = Column(String, default="medium")  # low | medium | high
    is_inside_service_area = Column(Boolean, nullable=True)
    distance_km = Column(Float, nullable=True)
    source = Column(String, default="website")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    is_deleted = Column(Boolean, default=False)

    customer = relationship("Customer", back_populates="leads")
    ai_decisions = relationship("AIDecision", back_populates="lead")
    calls = relationship("Call", back_populates="lead")


class AIDecision(Base):
    __tablename__ = "ai_decisions"

    id = Column(Integer, primary_key=True, index=True)
    lead_id = Column(Integer, ForeignKey("leads.id"))
    decision = Column(String)  # accept | reject | needs_review
    reason = Column(Text)
    confidence = Column(Float, default=0.0)
    raw_model_output = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    lead = relationship("Lead", back_populates="ai_decisions")


class ApprovalQueueItem(Base):
    __tablename__ = "approval_queue"

    id = Column(Integer, primary_key=True, index=True)
    lead_id = Column(Integer, ForeignKey("leads.id"))
    ai_decision_id = Column(Integer, ForeignKey("ai_decisions.id"))
    status = Column(Enum(ApprovalStatus), default=ApprovalStatus.PENDING)
    reviewed_by = Column(String, nullable=True)
    reviewer_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    reviewed_at = Column(DateTime, nullable=True)


class Call(Base):
    __tablename__ = "calls"

    id = Column(Integer, primary_key=True, index=True)
    lead_id = Column(Integer, ForeignKey("leads.id"))
    provider = Column(String, default="twilio")  # twilio | vapi | mock
    provider_call_id = Column(String, nullable=True)
    transcript = Column(Text, nullable=True)
    summary = Column(Text, nullable=True)
    outcome = Column(Enum(CallOutcome), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    lead = relationship("Lead", back_populates="calls")


class WhatsAppLog(Base):
    __tablename__ = "whatsapp_logs"

    id = Column(Integer, primary_key=True, index=True)
    to_number = Column(String)
    message = Column(Text)
    status = Column(String, default="sent")  # sent | failed | mock
    created_at = Column(DateTime, default=datetime.utcnow)
