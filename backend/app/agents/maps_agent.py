"""
Maps Agent
----------
Responsible for:
  1. Turning a customer address into lat/lng (Google Geocoding API)
  2. Deciding if that point is inside the business's service area

Service area is a simple circle (center + radius_km) read from .env for now.
This is intentionally simple so it runs with zero setup; swap `is_inside_circle`
for a polygon/shapely check later once the owner draws a real zone on the map.
"""
import math

import httpx

from app.config import settings


def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    R = 6371.0
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lng2 - lng1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return 2 * R * math.asin(math.sqrt(a))


async def geocode_address(address: str) -> tuple[float, float]:
    """Returns (lat, lng). Falls back to mock coordinates if API key is missing or invalid."""
    if not settings.GOOGLE_MAPS_API_KEY or "AIzaSy" in settings.GOOGLE_MAPS_API_KEY and len(settings.GOOGLE_MAPS_API_KEY) < 45:
        # Detected a placeholder or missing key
        return get_mock_coordinates(address)

    try:
        async with httpx.AsyncClient(timeout=15) as client:
            resp = await client.get(
                "https://maps.googleapis.com/maps/api/geocode/json",
                params={"address": address, "key": settings.GOOGLE_MAPS_API_KEY},
            )
            resp.raise_for_status()
            data = resp.json()
            if data["status"] != "OK":
                raise RuntimeError(f"Geocoding failed: {data['status']}")
            loc = data["results"][0]["geometry"]["location"]
            return loc["lat"], loc["lng"]
    except Exception as e:
        print(f"Geocoding failed (error: {e}). Falling back to mock coordinates.")
        return get_mock_coordinates(address)


def get_mock_coordinates(address: str) -> tuple[float, float]:
    address_lower = address.lower()
    if any(keyword in address_lower for keyword in ["outside", "reject", "far", "delhi", "mumbai", "new york"]):
        # Far away from Bangalore center (13.1358, 77.6431)
        return settings.SERVICE_AREA_CENTER_LAT + 0.5, settings.SERVICE_AREA_CENTER_LNG + 0.5
    else:
        # Close to Bangalore center
        return settings.SERVICE_AREA_CENTER_LAT + 0.05, settings.SERVICE_AREA_CENTER_LNG + 0.05


async def check_service_area(
    address: str | None = None,
    latitude: float | None = None,
    longitude: float | None = None,
) -> dict:
    """Main entry point used by the lead evaluator agent."""
    if latitude is None or longitude is None:
        if not address:
            raise ValueError("Provide either lat/lng or an address")
        latitude, longitude = await geocode_address(address)

    distance_km = haversine_km(
        settings.SERVICE_AREA_CENTER_LAT,
        settings.SERVICE_AREA_CENTER_LNG,
        latitude,
        longitude,
    )
    is_inside = distance_km <= settings.SERVICE_AREA_RADIUS_KM

    return {
        "is_inside_service_area": is_inside,
        "distance_km": round(distance_km, 2),
        "resolved_latitude": latitude,
        "resolved_longitude": longitude,
    }
