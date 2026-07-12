import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getLeads } from '../lib/api'

const SERVICE_CENTER = { lat: 13.1358, lng: 77.6431 }
const SERVICE_RADIUS_KM = 25

export default function MapView() {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const [mapError, setMapError] = useState(null)
  const { data: leads = [] } = useQuery({ queryKey: ['leads'], queryFn: getLeads })

  useEffect(() => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY

    if (!apiKey) {
      setMapError('Set VITE_GOOGLE_MAPS_API_KEY in frontend/.env to enable the map.')
      return
    }

    // Load Google Maps script
    if (!window.google?.maps) {
      const script = document.createElement('script')
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=marker`
      script.async = true
      script.defer = true
      script.onload = initMap
      script.onerror = () => setMapError('Failed to load Google Maps.')
      document.head.appendChild(script)
    } else {
      initMap()
    }

    function initMap() {
      if (!mapRef.current || mapInstanceRef.current) return
      const map = new window.google.maps.Map(mapRef.current, {
        center: SERVICE_CENTER,
        zoom: 11,
        styles: [
          { elementType: 'geometry', stylers: [{ color: '#f5f0eb' }] },
          { elementType: 'labels.text.fill', stylers: [{ color: '#504442' }] },
          { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#c8d7e0' }] },
          { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#e6ddd7' }] },
        ],
      })
      mapInstanceRef.current = map

      // Service area circle
      new window.google.maps.Circle({
        map,
        center: SERVICE_CENTER,
        radius: SERVICE_RADIUS_KM * 1000,
        fillColor: '#3e2723',
        fillOpacity: 0.06,
        strokeColor: '#3e2723',
        strokeOpacity: 0.3,
        strokeWeight: 2,
      })

      // Service center marker
      new window.google.maps.Marker({
        map,
        position: SERVICE_CENTER,
        title: 'WoodCraft HQ',
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          scale: 10,
          fillColor: '#3e2723',
          fillOpacity: 1,
          strokeWeight: 3,
          strokeColor: '#ffffff',
        },
      })
    }
  }, [])

  // Update markers when leads change
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map || !window.google?.maps) return

    // For simplicity, just re-add markers (in production you'd track and update)
    leads.forEach(lead => {
      // We don't have lat/lng on leads directly from the list endpoint
      // but we do have is_inside_service_area
      if (lead.distance_km != null) {
        // Generate approximate position based on distance and a random angle for visualization
        const angle = (lead.id * 137.5 * Math.PI) / 180 // golden angle spread
        const distDeg = (lead.distance_km || 5) / 111
        const lat = SERVICE_CENTER.lat + distDeg * Math.cos(angle)
        const lng = SERVICE_CENTER.lng + distDeg * Math.sin(angle)

        const marker = new window.google.maps.Marker({
          map,
          position: { lat, lng },
          title: `Lead #${lead.id}: ${lead.service_type}`,
          icon: {
            path: window.google.maps.SymbolPath.CIRCLE,
            scale: 7,
            fillColor: lead.is_inside_service_area ? '#2e7d32' : '#ba1a1a',
            fillOpacity: 0.9,
            strokeWeight: 2,
            strokeColor: '#ffffff',
          },
        })

        const infoWindow = new window.google.maps.InfoWindow({
          content: `
            <div style="font-family: Plus Jakarta Sans, sans-serif; padding: 4px;">
              <strong>Lead #${lead.id}</strong><br/>
              ${lead.service_type}<br/>
              <span style="color: #504442;">
                ${lead.distance_km?.toFixed(1)} km — ${lead.is_inside_service_area ? 'Inside area' : 'Outside area'}
              </span>
            </div>
          `,
        })

        marker.addListener('click', () => infoWindow.open(map, marker))
      }
    })
  }, [leads])

  return (
    <div>
      <header className="mb-6">
        <h2 className="font-[var(--font-headline)] text-[28px] md:text-[32px] font-semibold text-primary mb-1 tracking-tight">
          Map View
        </h2>
        <p className="font-[var(--font-body)] text-[16px] text-on-surface-variant tracking-wide">
          Service area coverage and lead locations.
        </p>
      </header>

      {/* Legend */}
      <div className="flex gap-4 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-success" />
          <span className="font-[var(--font-body)] text-[12px] text-on-surface-variant">Inside area</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-error" />
          <span className="font-[var(--font-body)] text-[12px] text-on-surface-variant">Outside area</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-primary-container" />
          <span className="font-[var(--font-body)] text-[12px] text-on-surface-variant">HQ ({SERVICE_RADIUS_KM}km radius)</span>
        </div>
      </div>

      {/* Map Container */}
      {mapError ? (
        <div className="bg-surface-container rounded-xl border border-outline-variant p-8 text-center">
          <span className="material-symbols-outlined text-[48px] text-outline-variant mb-3 block">map</span>
          <p className="font-[var(--font-body)] text-[14px] text-on-surface-variant mb-2">{mapError}</p>
          <p className="font-[var(--font-body)] text-[12px] text-outline">
            Create a <code className="bg-surface-container-high px-1 rounded">.env</code> file in the frontend directory with your key.
          </p>
        </div>
      ) : (
        <div
          ref={mapRef}
          className="w-full h-[500px] md:h-[600px] rounded-xl border border-outline-variant shadow-[var(--shadow-soft)] overflow-hidden bg-surface-container"
        />
      )}
    </div>
  )
}
