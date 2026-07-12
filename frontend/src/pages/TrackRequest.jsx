import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getLead, getLeads } from '../lib/api'

// Simple status mappings
const statusMapping = {
  new: { label: 'Submitted', desc: 'We have received your request and will review it shortly.', step: 0 },
  pending_approval: { label: 'Under Review', desc: 'Our estimators are evaluating your requirements.', step: 1 },
  contacted: { label: 'Under Review', desc: 'We are in touch to gather more details or arrange a call.', step: 1 },
  quotation_sent: { label: 'Under Review', desc: 'Quotation sent. Awaiting your approval.', step: 1 },
  accepted: { label: 'Accepted', desc: 'Your request has been approved! We are scheduling the next steps.', step: 2 },
  site_visit_scheduled: { label: 'Accepted', desc: 'Site visit scheduled to take exact measurements.', step: 2 },
  work_started: { label: 'In Progress', desc: 'Our craftsmen have started building your order in the studio.', step: 3 },
  completed: { label: 'Completed', desc: 'Project successfully installed and completed. Thank you!', step: 4 },
  rejected: { label: 'Declined', desc: 'Your project request was not accepted by our team.', step: -1 },
  auto_rejected_out_of_area: { label: 'Declined', desc: 'We are sorry, but we currently only serve within our service area.', step: -1 },
  cancelled: { label: 'Declined', desc: 'This request was cancelled.', step: -1 },
}

const steps = [
  { label: 'Submitted', icon: 'send' },
  { label: 'Under Review', icon: 'find_in_page' },
  { label: 'Accepted', icon: 'thumb_up' },
  { label: 'In Progress', icon: 'handyman' },
  { label: 'Completed', icon: 'task_alt' },
]

export default function TrackRequest() {
  const [searchParams] = useSearchParams()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeQuery, setActiveQuery] = useState('')
  const [searchType, setSearchType] = useState('id') // 'id' | 'phone'

  // Pre-fill query from URL search parameters if available
  useEffect(() => {
    const urlId = searchParams.get('id')
    if (urlId) {
      setSearchQuery(urlId)
      setActiveQuery(urlId)
      setSearchType('id')
    }
  }, [searchParams])

  const isIdQuery = activeQuery && /^\d+$/.test(activeQuery)

  // 1. Single lead lookup query (by ID)
  const {
    data: singleLead,
    isLoading: isLoadingSingle,
    error: singleError,
  } = useQuery({
    queryKey: ['lead', activeQuery],
    queryFn: () => getLead(parseInt(activeQuery)),
    enabled: !!activeQuery && isIdQuery,
    retry: false,
  })

  // 2. Fetch all leads query (used for phone lookup)
  const { data: allLeads = [], isLoading: isLoadingAll } = useQuery({
    queryKey: ['leads'],
    queryFn: getLeads,
    enabled: !!activeQuery && !isIdQuery,
  })

  // Filter leads by phone number client-side
  const matchedLeads = !isIdQuery && activeQuery
    ? allLeads.filter(
        (l) =>
          l.customer?.phone?.replace(/\s+/g, '') === activeQuery.replace(/\s+/g, '') ||
          l.customer?.phone?.includes(activeQuery)
      )
    : []

  const handleSearch = (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) return
    setActiveQuery(searchQuery.trim())
    setSearchType(/^\d+$/.test(searchQuery.trim()) ? 'id' : 'phone')
  }

  const isLoading = isLoadingSingle || isLoadingAll

  // Determine lead to display
  let displayedLead = null
  let noResults = false

  if (activeQuery) {
    if (isIdQuery) {
      if (singleLead) displayedLead = singleLead
      else if (!isLoading) noResults = true
    } else {
      if (matchedLeads.length > 0) {
        // Pick the latest lead matching the phone number
        displayedLead = matchedLeads[0]
      } else if (!isLoading) {
        noResults = true
      }
    }
  }

  const statusInfo = displayedLead ? statusMapping[displayedLead.status] || { label: displayedLead.status, desc: '', step: 0 } : null

  return (
    <div className="min-h-screen bg-background font-[var(--font-body)]">
      {/* Header */}
      <header className="bg-surface border-b-2 border-outline-variant px-4 py-4">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary text-[24px]">carpenter</span>
            <span className="font-[var(--font-headline)] text-[20px] font-bold text-primary tracking-tight">
              WoodCraft
            </span>
          </Link>
          <Link
            to="/quote"
            className="text-[13px] font-semibold text-primary hover:underline transition-colors"
          >
            Get Quote
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h2 className="font-[var(--font-headline)] text-[26px] md:text-[32px] font-bold text-primary tracking-tight mb-2">
            Track My Request
          </h2>
          <p className="text-[14px] text-on-surface-variant">
            Enter your Reference ID or Phone Number to check the real-time status of your request.
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex gap-2 mb-8">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Reference ID (e.g. 12) or Phone number..."
            className="flex-1 h-12 px-4 bg-surface-container-lowest border border-outline-variant rounded-lg text-[14px] text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
          />
          <button
            type="submit"
            className="h-12 px-5 deep-wood-btn rounded-xl font-[var(--font-label)] text-[13px] font-semibold tracking-wide flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">search</span>
            Search
          </button>
        </form>

        {/* Loading State */}
        {isLoading && (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
          </div>
        )}

        {/* No Results */}
        {noResults && !isLoading && (
          <div className="bg-surface-container-lowest border border-outline-variant p-6 rounded-xl text-center animate-slide-up">
            <span className="material-symbols-outlined text-[44px] text-outline-variant mb-2 block">search_off</span>
            <h3 className="font-[var(--font-headline)] text-[16px] font-semibold text-primary mb-1">No Request Found</h3>
            <p className="text-[13px] text-on-surface-variant max-w-xs mx-auto">
              We couldn't find any request matching "{activeQuery}". Please double-check your ID or phone number.
            </p>
          </div>
        )}

        {/* Search Errors */}
        {isIdQuery && singleError && !isLoading && (
          <div className="bg-error-container text-on-error-container p-4 rounded-xl text-center">
            <span className="material-symbols-outlined text-[24px] mb-1">error</span>
            <p className="text-[13px] font-medium">Request #{activeQuery} not found.</p>
          </div>
        )}

        {/* Result Details */}
        {displayedLead && !isLoading && (
          <div className="space-y-6 animate-slide-up">
            {/* Status Summary Card */}
            <div className="bg-surface-container-lowest border border-outline-variant p-6 rounded-xl shadow-[var(--shadow-soft)]">
              <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block mb-1">
                Project Type
              </span>
              <h3 className="font-[var(--font-headline)] text-[18px] font-semibold text-primary mb-4">
                {displayedLead.service_type}
              </h3>

              <div className="flex justify-between items-start border-t border-outline-variant/50 pt-4">
                <div>
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block mb-1">
                    Current Status
                  </span>
                  <span className="text-[18px] font-bold text-primary font-[var(--font-headline)]">
                    {statusInfo.label}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block mb-1">
                    Reference ID
                  </span>
                  <span className="text-[14px] font-semibold text-on-surface-variant">
                    #{displayedLead.id}
                  </span>
                </div>
              </div>

              {statusInfo.desc && (
                <p className="text-[13px] text-on-surface-variant leading-relaxed mt-4 bg-surface-container p-3 rounded-lg border border-outline-variant/40">
                  {statusInfo.desc}
                </p>
              )}
            </div>

            {/* Timeline Progress Tracker (Only show if not Declined) */}
            {statusInfo.step >= 0 ? (
              <div className="bg-surface-container-lowest border border-outline-variant p-6 rounded-xl shadow-[var(--shadow-soft)]">
                <h4 className="font-[var(--font-headline)] text-[14px] font-semibold text-primary mb-6">
                  Processing Timeline
                </h4>
                <div className="space-y-6 relative before:absolute before:left-5 before:top-2 before:bottom-2 before:w-0.5 before:bg-outline-variant">
                  {steps.map((step, idx) => {
                    const isCompleted = idx <= statusInfo.step
                    const isCurrent = idx === statusInfo.step

                    return (
                      <div key={step.label} className="flex gap-4 items-start relative z-10">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${
                            isCompleted
                              ? 'bg-primary-container border-primary text-on-primary-container'
                              : 'bg-surface-container-lowest border-outline-variant text-on-surface-variant'
                          } ${isCurrent ? 'ring-4 ring-primary/20' : ''}`}
                        >
                          <span className="material-symbols-outlined text-[18px]">{step.icon}</span>
                        </div>
                        <div className="pt-2">
                          <h5
                            className={`text-[14px] font-semibold ${
                              isCompleted ? 'text-primary' : 'text-on-surface-variant'
                            }`}
                          >
                            {step.label}
                          </h5>
                          {isCurrent && (
                            <span className="text-[11px] font-bold text-gold uppercase tracking-wider block mt-0.5">
                              Active Step
                            </span>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ) : (
              // Declined / Out of Area Banner
              <div className="bg-error-container/20 text-on-error-container p-5 rounded-xl border border-error/20 flex gap-3">
                <span className="material-symbols-outlined text-[24px] text-error mt-0.5">cancel</span>
                <div>
                  <h4 className="text-[14px] font-bold text-error">Request Declined</h4>
                  <p className="text-[13px] text-on-surface-variant mt-1 leading-relaxed">
                    This request has been declined. If you have questions about our service area, please call our office directly.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
