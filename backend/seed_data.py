import os
import sys
import random
from datetime import datetime, timedelta

# Dynamically add the current directory and its parent to path so it can import app.models
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal, Base, engine
from app.models import Customer, Lead, AIDecision, ApprovalQueueItem, Call, WhatsAppLog, LeadStatus, ApprovalStatus, CallOutcome
from app.config import settings
from app.agents.maps_agent import haversine_km

def clean_database(db):
    print("Clearing existing demo data...")
    # Delete in order of dependency to respect foreign keys
    db.query(ApprovalQueueItem).delete()
    db.query(Call).delete()
    db.query(AIDecision).delete()
    db.query(Lead).delete()
    db.query(Customer).delete()
    db.query(WhatsAppLog).delete()
    db.commit()
    print("Database cleared.")

def generate_coordinates(inside=True):
    center_lat = settings.SERVICE_AREA_CENTER_LAT
    center_lng = settings.SERVICE_AREA_CENTER_LNG
    radius_limit = settings.SERVICE_AREA_RADIUS_KM
    
    # Simple calculation: 1 deg lat is ~111km, 1 deg lng is ~108km
    if inside:
        # Generate within the 25km circle
        # Offset max ~0.15 degrees to guarantee inside 25km
        while True:
            offset_lat = random.uniform(-0.15, 0.15)
            offset_lng = random.uniform(-0.15, 0.15)
            lat = center_lat + offset_lat
            lng = center_lng + offset_lng
            dist = haversine_km(center_lat, center_lng, lat, lng)
            if dist <= radius_limit:
                return round(lat, 5), round(lng, 5), round(dist, 2), True
    else:
        # Generate outside, distance between 40km and 900km
        # Let's say offset between 0.4 and 5.0 degrees
        while True:
            offset_lat = random.choice([-1, 1]) * random.uniform(0.4, 6.0)
            offset_lng = random.choice([-1, 1]) * random.uniform(0.4, 6.0)
            lat = center_lat + offset_lat
            lng = center_lng + offset_lng
            dist = haversine_km(center_lat, center_lng, lat, lng)
            if 40.0 <= dist <= 900.0:
                return round(lat, 5), round(lng, 5), round(dist, 2), False

def seed():
    db = SessionLocal()
    clean_database(db)
    
    # 20 Leads spread across 7 days
    now = datetime.utcnow()
    
    customers_data = [
        # 6 Days Ago
        {"name": "Rajesh Kumar", "phone": "+91 98765 43210", "address": "Jayanagar 4th Block, Bangalore", "inside": True, "days_ago": 6},
        {"name": "Vijay Kumar", "phone": "+91 99000 12345", "address": "Devaraja Mohalla, Mysore", "inside": False, "days_ago": 6},
        # 5 Days Ago
        {"name": "Priya Patel", "phone": "+91 91234 56789", "address": "Indiranagar 12th Main, Bangalore", "inside": True, "days_ago": 5},
        {"name": "Amit Sharma", "phone": "+91 98450 11223", "address": "HSR Layout Sector 3, Bangalore", "inside": True, "days_ago": 5},
        # 4 Days Ago
        {"name": "Sangeeta Rao", "phone": "+91 98800 55443", "address": "Koramangala 5th Block, Bangalore", "inside": True, "days_ago": 4},
        {"name": "Vikram Singh", "phone": "+91 98123 45678", "address": "Whitefield Phase 2, Bangalore", "inside": True, "days_ago": 4},
        {"name": "Anjali Desai", "phone": "+91 97400 99887", "address": "Bypass Road, Tumakuru", "inside": False, "days_ago": 4},
        # 3 Days Ago
        {"name": "Suresh Hegde", "phone": "+91 99011 22334", "address": "Malleshwaram 15th Cross, Bangalore", "inside": True, "days_ago": 3},
        {"name": "Kavitha Reddy", "phone": "+91 98440 98765", "address": "Electronic City Phase 1, Bangalore", "inside": True, "days_ago": 3},
        {"name": "Manoj Nair", "phone": "+91 96112 34567", "address": "Marathahalli Multiplex Lane, Bangalore", "inside": True, "days_ago": 3},
        # 2 Days Ago
        {"name": "Divya Joshi", "phone": "+91 95350 44556", "address": "Rajajinagar 3rd Block, Bangalore", "inside": True, "days_ago": 2},
        {"name": "Sandeep Gowda", "phone": "+91 94480 33445", "address": "Kolar Town Bypass, Kolar", "inside": False, "days_ago": 2},
        {"name": "Meera Iyer", "phone": "+91 93410 22334", "address": "Bannerghatta Road near IIMB, Bangalore", "inside": True, "days_ago": 2},
        # 1 Day Ago
        {"name": "Vijay Kulkarni", "phone": "+91 91122 33445", "address": "Yelahanka New Town, Bangalore", "inside": True, "days_ago": 1},
        {"name": "Sneha Murthy", "phone": "+91 99887 76655", "address": "Hebbal Flyover Junction, Bangalore", "inside": True, "days_ago": 1},
        {"name": "Ramesh Babu", "phone": "+91 98761 12233", "address": "Jayanagar 9th Block, Bangalore", "inside": True, "days_ago": 1},
        # Last 12-2 hours
        {"name": "Sunita Krishnan", "phone": "+91 98455 22334", "address": "Frazer Town, Bangalore", "inside": True, "days_ago": 0.5}, # 12h
        {"name": "Arjun Varma", "phone": "+91 98866 55443", "address": "RT Nagar, Bangalore", "inside": True, "days_ago": 0.33}, # 8h
        {"name": "Deepa Prasad", "phone": "+91 99022 88776", "address": "Basaveshwaranagar, Bangalore", "inside": True, "days_ago": 0.2}, # 5h
        {"name": "Karthik Swamy", "phone": "+91 98111 22233", "address": "Sadashivanagar, Bangalore", "inside": True, "days_ago": 0.08}, # 2h
    ]

    service_types = [
        'Modular Kitchen',
        'Wardrobe',
        'TV Unit',
        'Office Furniture',
        'Doors',
        'Renovation Work'
    ]

    # Map our customers to status distribution requested:
    # 40% accepted (8 leads)
    # 15% rejected (3 leads)
    # 15% auto_rejected_out_of_area (3 leads - these must correspond to our outside customers!)
    # 20% pending_approval (4 leads)
    # 10% new (2 leads)
    
    # Map index to status:
    # Index 0: accepted
    # Index 1: auto_rejected_out_of_area
    # Index 2: accepted
    # Index 3: rejected
    # Index 4: accepted
    # Index 5: accepted
    # Index 6: auto_rejected_out_of_area
    # Index 7: accepted
    # Index 8: rejected
    # Index 9: accepted
    # Index 10: accepted
    # Index 11: auto_rejected_out_of_area
    # Index 12: pending_approval (Meera Iyer - high confidence)
    # Index 13: pending_approval (Vijay Kulkarni - medium confidence)
    # Index 14: pending_approval (Sneha Murthy - low confidence)
    # Index 15: pending_approval (Ramesh Babu - medium confidence)
    # Index 16: rejected
    # Index 17: new
    # Index 18: new
    # Index 19: accepted

    statuses = [
        LeadStatus.ACCEPTED,                 # 0
        LeadStatus.AUTO_REJECTED_OUT_OF_AREA,# 1
        LeadStatus.ACCEPTED,                 # 2
        LeadStatus.REJECTED,                 # 3
        LeadStatus.ACCEPTED,                 # 4
        LeadStatus.ACCEPTED,                 # 5
        LeadStatus.AUTO_REJECTED_OUT_OF_AREA,# 6
        LeadStatus.ACCEPTED,                 # 7
        LeadStatus.REJECTED,                 # 8
        LeadStatus.ACCEPTED,                 # 9
        LeadStatus.ACCEPTED,                 # 10
        LeadStatus.AUTO_REJECTED_OUT_OF_AREA,# 11
        LeadStatus.PENDING_APPROVAL,         # 12 (Meera)
        LeadStatus.PENDING_APPROVAL,         # 13 (Vijay)
        LeadStatus.PENDING_APPROVAL,         # 14 (Sneha)
        LeadStatus.PENDING_APPROVAL,         # 15 (Ramesh)
        LeadStatus.REJECTED,                 # 16
        LeadStatus.NEW,                      # 17
        LeadStatus.NEW,                      # 18
        LeadStatus.ACCEPTED,                 # 19
    ]

    ai_decisions_data = {
        12: {"decision": "accept", "confidence": 0.94, "reason": "Large budget, clear scope, urgent timeline. Ready to start within 2 weeks.", "priority": "high"},
        13: {"decision": "accept", "confidence": 0.72, "reason": "Reasonable scope but vague budget mentioned. Requires initial phone call to confirm.", "priority": "medium"},
        14: {"decision": "accept", "confidence": 0.42, "reason": "Limited details provided, unclear if serious inquiry. Needs careful vetting.", "priority": "low"},
        15: {"decision": "accept", "confidence": 0.68, "reason": "Good location, standard renovation scope, but flexible budget.", "priority": "medium"},
    }

    descriptions = [
        "Need a complete modular kitchen setup with acrylic finish cabinets and chimney.",
        "Need a custom 4-door sliding wardrobe for master bedroom.",
        "Modern TV unit design with back panel, led lights and console storage.",
        "Office workspace design with 5 desks, manager cabin, and storage units.",
        "Premium solid wood doors and frames for a new villa project.",
        "Renovation of living room and dining room, including gypsum false ceiling and painting.",
        "Small corner study desk and wall shelf.",
        "L-shaped kitchen modular unit with quartz countertop.",
    ]

    leads_db = []
    customers_db = []
    
    print("Generating leads...")
    for i, c_info in enumerate(customers_data):
        # Generate location
        lat, lng, dist, is_inside = generate_coordinates(c_info["inside"])
        
        # Create Customer
        cust = Customer(
            name=c_info["name"],
            phone=c_info["phone"],
            address=c_info["address"],
            latitude=lat,
            longitude=lng,
            created_at=now - timedelta(days=c_info["days_ago"])
        )
        db.add(cust)
        db.flush() # Populate ID
        customers_db.append(cust)
        
        # Determine status
        status = statuses[i]
        
        # Determine priority based on status or index
        priority = "medium"
        if i in ai_decisions_data:
            priority = ai_decisions_data[i]["priority"]
        elif status == LeadStatus.ACCEPTED:
            priority = random.choice(["medium", "high"])
        elif status == LeadStatus.REJECTED:
            priority = random.choice(["low", "medium"])
        
        # Create Lead
        lead = Lead(
            customer_id=cust.id,
            service_type=random.choice(service_types),
            description=random.choice(descriptions),
            status=status,
            priority=priority,
            is_inside_service_area=is_inside,
            distance_km=dist,
            source="website",
            created_at=now - timedelta(days=c_info["days_ago"]),
            updated_at=now - timedelta(days=c_info["days_ago"])
        )
        db.add(lead)
        db.flush()
        leads_db.append(lead)
        
        # For pending approval, add AI Decision + Approval Queue Item
        if status == LeadStatus.PENDING_APPROVAL and i in ai_decisions_data:
            ai_data = ai_decisions_data[i]
            ai_dec = AIDecision(
                lead_id=lead.id,
                decision=ai_data["decision"],
                reason=ai_data["reason"],
                confidence=ai_data["confidence"],
                raw_model_output='{"status": "success", "analysis": "' + ai_data["reason"] + '"}',
                created_at=lead.created_at + timedelta(minutes=2)
            )
            db.add(ai_dec)
            db.flush()
            
            queue_item = ApprovalQueueItem(
                lead_id=lead.id,
                ai_decision_id=ai_dec.id,
                status=ApprovalStatus.PENDING,
                created_at=ai_dec.created_at + timedelta(seconds=10)
            )
            db.add(queue_item)
            
        # For already accepted/rejected leads, let's optionally add historic AI Decision + Approval Queue Item
        elif status in [LeadStatus.ACCEPTED, LeadStatus.REJECTED]:
            dec = "accept" if status == LeadStatus.ACCEPTED else "reject"
            conf = random.uniform(0.55, 0.98) if status == LeadStatus.ACCEPTED else random.uniform(0.15, 0.65)
            reason = "Pre-approved based on standard matching criteria." if status == LeadStatus.ACCEPTED else "Budget too low or scope out of capability."
            
            ai_dec = AIDecision(
                lead_id=lead.id,
                decision=dec,
                reason=reason,
                confidence=round(conf, 2),
                created_at=lead.created_at + timedelta(minutes=2)
            )
            db.add(ai_dec)
            db.flush()
            
            q_status = ApprovalStatus.APPROVED if status == LeadStatus.ACCEPTED else ApprovalStatus.REJECTED
            queue_item = ApprovalQueueItem(
                lead_id=lead.id,
                ai_decision_id=ai_dec.id,
                status=q_status,
                reviewed_by="Owner",
                reviewer_notes="Approved during seed initialization." if status == LeadStatus.ACCEPTED else "Rejected during seed initialization.",
                created_at=ai_dec.created_at + timedelta(seconds=10),
                reviewed_at=ai_dec.created_at + timedelta(hours=random.randint(1, 4))
            )
            db.add(queue_item)
            
        # For auto-rejected, add a rejection AI Decision (no queue item needed or status is auto_rejected)
        elif status == LeadStatus.AUTO_REJECTED_OUT_OF_AREA:
            ai_dec = AIDecision(
                lead_id=lead.id,
                decision="reject",
                reason=f"Outside service area ({dist} km away).",
                confidence=1.0,
                created_at=lead.created_at + timedelta(minutes=1)
            )
            db.add(ai_dec)

    # Seed Calls for some of the accepted leads
    print("Generating call records...")
    calls_data = [
        # Call 1: Rajesh Kumar (accepted) - Interested
        {"lead_index": 0, "provider": "mock", "transcript": "Hello Rajesh? Yes, this is WoodCraft calling. I saw you requested a Modular Kitchen quote. Can we discuss your budget? Rajesh: Yes, I am looking for a high-quality acrylic finish modular kitchen, budget around 3-4 lakhs. We want it completed by next month. WoodCraft: Excellent, we will schedule a site visit.", "summary": "Customer confirmed modular kitchen request, budget 3-4L. Ready for site visit.", "outcome": CallOutcome.INTERESTED, "days_ago": 5.5},
        # Call 2: Priya Patel (accepted) - Callback later
        {"lead_index": 2, "provider": "mock", "transcript": "Hello Priya? Priya: Yes but I am in a meeting, can you call me back tomorrow? WoodCraft: Sure, will call you tomorrow around this time.", "summary": "Customer requested call back due to meeting.", "outcome": CallOutcome.CALL_BACK_LATER, "days_ago": 4.5},
        # Call 3: Priya Patel (accepted) - Interested (second call)
        {"lead_index": 2, "provider": "mock", "transcript": "Hello Priya? Yes, I am free now. I want to discuss the wardrobe quote. It's for 2 bedrooms. Budget around 1.5 lakhs. WoodCraft: Perfect, let's schedule a measurement session.", "summary": "Customer interested in 2 wardrobes, budget 1.5L. Site visit agreed.", "outcome": CallOutcome.INTERESTED, "days_ago": 3.5},
        # Call 4: Amit Sharma (rejected) - Not Interested
        {"lead_index": 3, "provider": "mock", "transcript": "Hello Amit? Amit: Actually, I think I will drop the idea for now. We decided to buy pre-made office furniture instead of custom building. Thanks.", "summary": "Customer changed mind, bought readymade furniture.", "outcome": CallOutcome.NOT_INTERESTED, "days_ago": 4.2},
        # Call 5: Suresh Hegde (accepted) - Busy
        {"lead_index": 7, "provider": "mock", "transcript": "Hello Suresh? Suresh: Busy right now, please call after 6 PM today.", "summary": "Customer busy, callback after 6.", "outcome": CallOutcome.BUSY, "days_ago": 2.5},
    ]

    for c_info in calls_data:
        lead = leads_db[c_info["lead_index"]]
        call = Call(
            lead_id=lead.id,
            provider=c_info["provider"],
            provider_call_id=f"call_{random.randint(10000, 99999)}",
            transcript=c_info["transcript"],
            summary=c_info["summary"],
            outcome=c_info["outcome"],
            created_at=now - timedelta(days=c_info["days_ago"])
        )
        db.add(call)

    # Seed WhatsApp Logs
    print("Generating WhatsApp logs...")
    whatsapp_logs_data = [
        {"to_number": settings.WHATSAPP_OWNER_NUMBER or "+919876543210", "message": "[WoodCraft CRM] New high-priority lead from Meera Iyer (Modular Kitchen) needs review. Confidence: 94%.", "status": "sent", "days_ago": 1.9},
        {"to_number": settings.WHATSAPP_OWNER_NUMBER or "+919876543210", "message": "[WoodCraft CRM] Daily Summary: 2 leads accepted, 1 rejected, 1 outside area. Total active leads: 12.", "status": "sent", "days_ago": 1.0},
        {"to_number": settings.WHATSAPP_OWNER_NUMBER or "+919876543210", "message": "[WoodCraft CRM] New medium-priority lead from Vijay Kulkarni (Wardrobe) needs review. Confidence: 72%.", "status": "sent", "days_ago": 0.9},
        {"to_number": settings.WHATSAPP_OWNER_NUMBER or "+919876543210", "message": "[WoodCraft CRM] New low-priority lead from Sneha Murthy (TV Unit) needs review. Confidence: 42%.", "status": "sent", "days_ago": 0.8},
        {"to_number": settings.WHATSAPP_OWNER_NUMBER or "+919876543210", "message": "[WoodCraft CRM] Daily Summary: 0 leads accepted, 0 rejected, 1 outside area. Total active leads: 15.", "status": "sent", "days_ago": 0.01},
    ]

    for w_info in whatsapp_logs_data:
        w_log = WhatsAppLog(
            to_number=w_info["to_number"],
            message=w_info["message"],
            status=w_info["status"],
            created_at=now - timedelta(days=w_info["days_ago"])
        )
        db.add(w_log)

    db.commit()
    db.close()
    print("Database seeding completed successfully!")

if __name__ == "__main__":
    seed()
