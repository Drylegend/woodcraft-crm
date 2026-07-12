# WoodCraft CRM — Full-Stack Lead Management & Booking Platform

A premium, full-stack lead management platform and public booking website designed specifically for a custom woodworking and carpentry business. 

It features an automated AI lead classification backend, a public customer portal with interactive map locator, and a sleek, unified administrative dashboard built in a warm wood-toned, cream-and-gold aesthetic.

---

## 📸 Screenshots

### 1. Customer Landing Page & Public Showcase
![Customer Landing Page](screenshots/landing_page.png)

### 2. Interactive "Request a Quote" Location Form (Leaflet + OpenStreetMap)
![Request a Quote Page](screenshots/request_quote.png)

### 3. Administrative Portal Dashboard (Active Metrics & Lead Analysis)
![Admin Dashboard Overview](screenshots/admin_dashboard.png)

---

## ⚡ Core Features

### 🏢 Customer-Facing Features (Public Portal)
- **Premium Landing Page**: Highlights services (Modular Kitchen, Wardrobes, TV Units, Office Furniture, Doors, Renovation), client testimonials, and showcases.
- **Interactive Quote Requests**: Instead of typed addresses, customers drop a pin on a Leaflet-based OpenStreetMap or click "Use my current location". No Google Maps API key is required.
- **Automatic Service Area Validation**: Instantly checks if coordinates are within the configured 25 km shop service radius.
- **Lead Tracking Lookup**: Allows customers to view the status of their request using their Phone number or Lead Reference ID.

### 🛠️ Administrative Features (Protected Admin Dashboard)
- **Admin Authentication**: Secure login gate (`/login`) protecting all dashboard endpoints. 
- **Approval Queue**: Review AI-evaluated leads with decision confidence scores, priority ratings (Low/Medium/High), and automated geofence evaluation details. Easily Approve, Reject, or Modify details.
- **Leads Management**: Enriched database view of all past customer inquiries, complete with customer details drawer.
- **Service Area Map View**: Full map view plotting all accepted/pending lead markers along with the 25km circular service area boundary.
- **Call Logger & Transcript Summarizer**: Mock/Twilio outbound phone logs that record calls, parse transcripts, and categorize customer outcomes (Interested, Callback, Not Interested).
- **Daily WhatsApp summaries**: Scheduled scheduler that summarizes daily leads, site visits, and queue statuses, and logs sent notifications.

---

## 🚀 Running the Application

This repository contains two primary components: the **FastAPI Backend** and the **React + Vite Frontend**.

### 1. Run the Backend (FastAPI)

Navigate to the `backend` folder, set up your virtual environment, and run the server:

```bash
cd backend

# Create & activate a virtual environment (optional but recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env from the template
cp .env.example .env

# Run the dev server
uvicorn app.main:app --reload --port 8000
```
- API Documentation (Swagger) will be available at `http://localhost:8000/docs`.

#### 🧪 Seeding Demo Data
To view the charts and statistics with realistic, non-flat data spread across the last 7 days, run the database seed script:
```bash
python seed_data.py
```

---

### 2. Run the Frontend (React + Vite + Tailwind CSS)

Open a new terminal, navigate to the `frontend` folder, install the packages, and launch:

```bash
cd frontend

# Install Node dependencies
npm install

# Run the Vite development server
npm run dev
```
- The frontend will be served at `http://localhost:5173`.
- **Public Routes**: `/` (Landing Page), `/quote` (Request Quote), `/track` (Track Request).
- **Admin Access**: `/login` (Logs you in with credentials `admin` / `admin` and redirects to `/admin` dashboard).

---

## 🔑 Configuration & API Keys

The application works completely out-of-the-box with **mock AI configurations, local geofencing, and mock calls**. If you wish to enable production features, configure the following keys in `backend/.env`:

| Key | Description |
|---|---|
| `GEMINI_API_KEY` | Powers lead evaluation, priority routing, and call transcript summaries. |
| `SERVICE_AREA_CENTER_LAT` / `LNG` | Defines the lat/lng center for the shop's service area. |
| `SERVICE_AREA_RADIUS_KM` | Set boundary limit (defaults to 25 km). |
| `TWILIO_ACCOUNT_SID` / `AUTH_TOKEN` | Enables real Twilio call routing. |
| `WHATSAPP_CLOUD_API_TOKEN` | Dispatches WhatsApp alerts for high-priority leads and daily summaries. |

---

## 🏗️ Tech Stack

- **Backend**: Python 3.10+, FastAPI, SQLite, SQLAlchemy.
- **Frontend**: React 18, Vite, Tailwind CSS v4, TanStack Query (React Query), React Router, Recharts, Leaflet / React Leaflet.
