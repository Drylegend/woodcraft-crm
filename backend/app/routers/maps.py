from fastapi import APIRouter, HTTPException

from app.agents import maps_agent
from app.schemas import MapsCheckRequest, MapsCheckResponse

router = APIRouter(prefix="/maps", tags=["maps"])


@router.post("/check", response_model=MapsCheckResponse)
async def check_area(payload: MapsCheckRequest):
    try:
        result = await maps_agent.check_service_area(
            address=payload.address,
            latitude=payload.latitude,
            longitude=payload.longitude,
        )
    except (RuntimeError, ValueError) as e:
        raise HTTPException(400, str(e))
    return result
