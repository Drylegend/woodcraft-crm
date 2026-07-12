import { useState, useRef } from 'react'
import { useMutation } from '@tanstack/react-query'
import { createLead } from '../lib/api'
import { Link } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

// Fix for default marker icon in Leaflet with bundlers
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const serviceTypes = [
  'Modular Kitchen',
  'Wardrobe',
  'TV Unit',
  'Office Furniture',
  'Doors & Frames',
  'Renovation Work',
  'Other',
]

const DEFAULT_CENTER = [13.1358, 77.6431] // Bangalore WoodCraft HQ

function LocationMarker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition(e.latlng)
    },
  })

  return position === null ? null : <Marker position={position} />
}

export default function RequestQuote() {
  const mapRef = useRef(null)

  const [form, setForm] = useState({
    name: '',
    phone: '',
    service_type: '',
    description: '',
  })

  // Start with default center
  const [location, setLocation] = useState({
    lat: DEFAULT_CENTER[0],
    lng: DEFAULT_CENTER[1],
  })

  const [submissionResult, setSubmissionResult] = useState(null) // { leadId, isRejected }

  // Detect location via Browser Geolocation API
  const detectLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude
        const lng = position.coords.longitude
        setLocation({ lat, lng })

        if (mapRef.current) {
          mapRef.current.flyTo([lat, lng], 15)
        }
      },
      (error) => {
        alert('Could not detect location. Please select it manually on the map.')
      },
      { enableHighAccuracy: true }
    )
  }

  const mutation = useMutation({
    mutationFn: (data) =>
      createLead({
        customer: {
          name: data.name,
          phone: data.phone,
          address: '', // Optional/blank as requested
          latitude: location.lat,
          longitude: location.lng,
        },
        service_type: data.service_type,
        description: data.description || null,
        source: 'website',
      }),
    onSuccess: (lead) => {
      setSubmissionResult({
        leadId: lead.id,
        isRejected: lead.status === 'auto_rejected_out_of_area',
      })
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name || !form.phone || !form.service_type) return
    if (location.lat === null || location.lng === null) {
      alert('Please select your location on the map.')
      return
    }
    mutation.mutate(form)
  }

  const updateField = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  // Render Post-Submission Response States
  if (submissionResult) {
    if (submissionResult.isRejected) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center px-4">
          <div className="max-w-md w-full text-center bg-surface-container-lowest border border-outline-variant p-8 rounded-xl shadow-[var(--shadow-deep)] animate-slide-up">
            <div className="w-16 h-16 rounded-full bg-error-container/20 flex items-center justify-center mx-auto mb-5">
              <span className="material-symbols-outlined text-[32px] text-error">location_off</span>
            </div>
            <h2 className="font-[var(--font-headline)] text-[22px] font-semibold text-primary mb-4 leading-tight">
              Service Unavailable
            </h2>
            <p className="font-[var(--font-body)] text-[15px] text-on-surface-variant mb-6 leading-relaxed">
              Sorry, we currently only serve within our service area.
            </p>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => {
                  setSubmissionResult(null)
                  setForm({ name: '', phone: '', service_type: '', description: '' })
                }}
                className="w-full h-12 deep-wood-btn rounded-xl font-[var(--font-label)] text-[13px] font-semibold tracking-wide"
              >
                Try Another Location
              </button>
              <Link
                to="/"
                className="text-[13px] text-on-surface-variant hover:text-primary font-semibold transition-colors mt-2"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      )
    }

    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center bg-surface-container-lowest border border-outline-variant p-8 rounded-xl shadow-[var(--shadow-deep)] animate-slide-up">
          <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-5">
            <span className="material-symbols-outlined text-[32px] text-success" style={{ fontVariationSettings: "'FILL' 1" }}>
              check_circle
            </span>
          </div>
          <h2 className="font-[var(--font-headline)] text-[22px] font-semibold text-primary mb-2 leading-tight">
            Request Received
          </h2>
          <p className="font-[var(--font-body)] text-[15px] text-on-surface-variant mb-4 leading-relaxed">
            Thanks! Your request is being reviewed, we'll be in touch soon.
          </p>
          <div className="bg-surface-container p-4 rounded-lg border border-outline-variant/60 mb-6">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider block mb-1">
              Reference ID
            </span>
            <span className="text-[20px] font-bold text-primary font-[var(--font-headline)]">
              #{submissionResult.leadId}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <Link
              to={`/track?id=${submissionResult.leadId}`}
              className="w-full h-12 deep-wood-btn rounded-xl font-[var(--font-label)] text-[13px] font-semibold tracking-wide flex items-center justify-center"
            >
              Track Request Status
            </Link>
            <Link
              to="/"
              className="text-[13px] text-on-surface-variant hover:text-primary font-semibold transition-colors mt-2"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background font-[var(--font-body)]">
      {/* Header */}
      <header className="bg-surface border-b-2 border-outline-variant px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary text-[24px]">carpenter</span>
            <span className="font-[var(--font-headline)] text-[20px] font-bold text-primary tracking-tight">
              WoodCraft
            </span>
          </Link>
          <Link
            to="/track"
            className="text-[13px] font-semibold text-on-surface-variant hover:text-primary transition-colors"
          >
            Track Request
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h2 className="font-[var(--font-headline)] text-[26px] md:text-[32px] font-bold text-primary tracking-tight mb-2">
            Request a Quote
          </h2>
          <p className="text-[14px] text-on-surface-variant">
            Provide details about your carpentry project and select your location on the map below.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Form Fields Column */}
          <div className="space-y-4">
            {/* Name */}
            <div>
              <label className="block font-[var(--font-label)] text-[11px] font-bold text-on-surface-variant uppercase tracking-[0.1em] mb-1.5">
                Your Name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={updateField('name')}
                required
                placeholder="e.g., Rajesh Nair"
                className="w-full h-12 px-4 bg-surface-container-lowest border border-outline-variant rounded-lg text-[14px] text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block font-[var(--font-label)] text-[11px] font-bold text-on-surface-variant uppercase tracking-[0.1em] mb-1.5">
                Phone Number *
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={updateField('phone')}
                required
                placeholder="e.g., +91 98765 43210"
                className="w-full h-12 px-4 bg-surface-container-lowest border border-outline-variant rounded-lg text-[14px] text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>

            {/* Service Type */}
            <div>
              <label className="block font-[var(--font-label)] text-[11px] font-bold text-on-surface-variant uppercase tracking-[0.1em] mb-1.5">
                Service Type *
              </label>
              <select
                value={form.service_type}
                onChange={updateField('service_type')}
                required
                className="w-full h-12 px-4 bg-surface-container-lowest border border-outline-variant rounded-lg text-[14px] text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
              >
                <option value="">Select a service...</option>
                {serviceTypes.map(st => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div>
              <label className="block font-[var(--font-label)] text-[11px] font-bold text-on-surface-variant uppercase tracking-[0.1em] mb-1.5">
                Description
              </label>
              <textarea
                value={form.description}
                onChange={updateField('description')}
                placeholder="Briefly describe what you need built..."
                rows={3}
                className="w-full p-4 bg-surface-container-lowest border border-outline-variant rounded-lg text-[14px] text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-none"
              />
            </div>

            {/* Error Message */}
            {mutation.isError && (
              <div className="bg-error-container text-on-error-container p-3 rounded-lg flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">error</span>
                <span className="text-[12px]">Something went wrong. Please try again.</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={mutation.isPending}
              className="w-full h-14 deep-wood-btn rounded-xl font-[var(--font-label)] text-[14px] font-bold tracking-wider flex items-center justify-center gap-2 disabled:opacity-60 mt-4"
            >
              {mutation.isPending ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span className="material-symbols-outlined text-[20px]">send</span>
                  Submit Quote Request
                </>
              )}
            </button>
          </div>

          {/* Map Location Column */}
          <div className="flex flex-col">
            <label className="block font-[var(--font-label)] text-[11px] font-bold text-on-surface-variant uppercase tracking-[0.1em] mb-1.5">
              Service Location *
            </label>
            <div className="relative flex-1 min-h-[300px] border border-outline-variant rounded-xl overflow-hidden shadow-[var(--shadow-soft)] bg-surface-container mb-2">
              <MapContainer 
                center={DEFAULT_CENTER} 
                zoom={12} 
                className="w-full h-full"
                ref={mapRef}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationMarker position={location} setPosition={setLocation} />
              </MapContainer>
              
              <button
                type="button"
                onClick={detectLocation}
                className="absolute bottom-4 right-4 z-[400] h-10 px-4 bg-surface-container-lowest border border-outline-variant hover:bg-surface-container-high rounded-full shadow-[var(--shadow-soft)] flex items-center gap-2 text-[12px] font-semibold text-primary transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">my_location</span>
                Detect My Location
              </button>
            </div>
            {location && location.lat !== null && (
              <div className="bg-surface-container-low p-3 rounded-lg border border-outline-variant/60 flex items-start gap-2">
                <span className="material-symbols-outlined text-[18px] text-primary mt-0.5">location_on</span>
                <div>
                  <span className="text-[12px] font-bold text-on-surface-variant block">Selected Location</span>
                  <span className="text-[14px] text-on-surface leading-tight block font-mono">
                    {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </form>
      </main>
    </div>
  )
}
