from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class CustomerCreate(BaseModel):
    name: str
    phone: str
    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None


class LeadCreate(BaseModel):
    customer: CustomerCreate
    service_type: str
    description: Optional[str] = None
    source: str = "website"


class CustomerOut(BaseModel):
    name: str
    phone: str
    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None

    class Config:
        from_attributes = True


class LeadOut(BaseModel):
    id: int
    service_type: str
    status: str
    priority: str
    is_inside_service_area: Optional[bool]
    distance_km: Optional[float]
    created_at: datetime
    customer: Optional[CustomerOut] = None

    class Config:
        from_attributes = True


class MapsCheckRequest(BaseModel):
    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None


class MapsCheckResponse(BaseModel):
    is_inside_service_area: bool
    distance_km: float
    resolved_latitude: float
    resolved_longitude: float


class ApprovalActionRequest(BaseModel):
    action: str  # approve | reject | modify
    reviewer_notes: Optional[str] = None
    reviewed_by: Optional[str] = "owner"


class CallStartRequest(BaseModel):
    lead_id: int
    provider: str = "mock"  # mock | twilio | vapi
