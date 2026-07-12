import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getLeads, getLead } from '../lib/api'

const statusConfig = {
  new: { label: 'New', bg: 'bg-surface-container', text: 'text-on-surface' },
  pending_approval: { label: 'Pending', bg: 'bg-tertiary-fixed/40', text: 'text-on-tertiary-fixed' },
  accepted: { label: 'Accepted', bg: 'bg-success/10', text: 'text-success' },
  rejected: { label: 'Rejected', bg: 'bg-error-container', text: 'text-on-error-container' },
  auto_rejected_out_of_area: { label: 'Out of Area', bg: 'bg-error-container', text: 'text-on-error-container' },
  contacted: { label: 'Contacted', bg: 'bg-primary-fixed/30', text: 'text-primary' },
  site_visit_scheduled: { label: 'Visit Scheduled', bg: 'bg-tertiary-fixed/30', text: 'text-tertiary' },
  quotation_sent: { label: 'Quote Sent', bg: 'bg-primary-fixed/30', text: 'text-primary' },
  work_started: { label: 'In Progress', bg: 'bg-tertiary-container/30', text: 'text-on-tertiary-container' },
  completed: { label: 'Completed', bg: 'bg-success/10', text: 'text-success' },
  cancelled: { label: 'Cancelled', bg: 'bg-surface-container', text: 'text-on-surface-variant' },
}

function StatusChip({ status }) {
  const s = statusConfig[status] || { label: status, bg: 'bg-surface-container', text: 'text-on-surface' }
  return (
    <span className={`${s.bg} ${s.text} px-2.5 py-0.5 rounded-full text-[12px] font-semibold font-[var(--font-label)] tracking-wide`}>
      {s.label}
    </span>
  )
}

function LeadDrawer({ leadId, onClose }) {
  const { data: lead, isLoading } = useQuery({
    queryKey: ['lead', leadId],
    queryFn: () => getLead(leadId),
    enabled: !!leadId,
  })

  if (!leadId) return null

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/30 z-50 animate-fade-in" onClick={onClose} />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-surface-container-lowest shadow-[var(--shadow-deep)] z-50 overflow-y-auto animate-slide-up">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-[var(--font-headline)] text-[20px] font-semibold text-primary">Lead Details</h3>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full hover:bg-surface-container-high flex items-center justify-center transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="w-7 h-7 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          ) : lead ? (
            <div className="space-y-5">
              <div>
                <p className="font-[var(--font-body)] text-[11px] font-medium text-on-surface-variant tracking-wide uppercase mb-1">Service</p>
                <p className="font-[var(--font-body)] text-[16px] text-primary font-semibold">{lead.service_type}</p>
              </div>
              <div className="flex gap-3">
                <StatusChip status={lead.status} />
                <span className="font-[var(--font-body)] text-[13px] text-on-surface-variant">
                  Priority: <span className="font-semibold text-primary capitalize">{lead.priority}</span>
                </span>
              </div>
              {lead.distance_km != null && (
                <div className="bg-surface-container-low p-3 rounded-lg border border-outline-variant">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px] text-on-surface-variant">near_me</span>
                    <span className="font-[var(--font-body)] text-[13px] text-on-surface-variant">
                      {lead.distance_km.toFixed(1)} km — {lead.is_inside_service_area ? 'Inside service area' : 'Outside service area'}
                    </span>
                  </div>
                </div>
              )}
              <div>
                <p className="font-[var(--font-body)] text-[11px] font-medium text-on-surface-variant tracking-wide uppercase mb-1">Source</p>
                <p className="font-[var(--font-body)] text-[14px] text-primary capitalize">{lead.source}</p>
              </div>
              <div>
                <p className="font-[var(--font-body)] text-[11px] font-medium text-on-surface-variant tracking-wide uppercase mb-1">Created</p>
                <p className="font-[var(--font-body)] text-[14px] text-primary">
                  {new Date(lead.created_at).toLocaleString()}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-on-surface-variant">Lead not found.</p>
          )}
        </div>
      </div>
    </>
  )
}

export default function Leads() {
  const [selectedLeadId, setSelectedLeadId] = useState(null)
  const [filter, setFilter] = useState('all')
  const { data: leads = [], isLoading } = useQuery({ queryKey: ['leads'], queryFn: getLeads })

  const filtered = filter === 'all' ? leads : leads.filter(l => l.status === filter)

  const statusFilters = [
    { key: 'all', label: 'All' },
    { key: 'pending_approval', label: 'Pending' },
    { key: 'accepted', label: 'Accepted' },
    { key: 'rejected', label: 'Rejected' },
    { key: 'auto_rejected_out_of_area', label: 'Out of Area' },
  ]

  return (
    <div>
      <header className="mb-6">
        <h2 className="font-[var(--font-headline)] text-[28px] md:text-[32px] font-semibold text-primary mb-1 tracking-tight">
          Leads
        </h2>
        <p className="font-[var(--font-body)] text-[16px] text-on-surface-variant tracking-wide">
          All customer enquiries and their current status.
        </p>
      </header>

      {/* Filters */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {statusFilters.map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-4 py-2 rounded-full text-[13px] font-semibold font-[var(--font-label)] tracking-wide whitespace-nowrap transition-colors ${
              filter === f.key
                ? 'bg-primary-container text-on-primary-container'
                : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      )}

      {/* Leads Table */}
      {!isLoading && (
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-[var(--shadow-soft)] overflow-hidden">
          {/* Table Header */}
          <div className="hidden md:grid grid-cols-12 gap-3 px-5 py-3 bg-surface-container border-b border-outline-variant">
            <span className="col-span-1 font-[var(--font-label)] text-[11px] font-bold text-on-surface-variant uppercase tracking-[0.1em]">ID</span>
            <span className="col-span-3 font-[var(--font-label)] text-[11px] font-bold text-on-surface-variant uppercase tracking-[0.1em]">Service</span>
            <span className="col-span-2 font-[var(--font-label)] text-[11px] font-bold text-on-surface-variant uppercase tracking-[0.1em]">Status</span>
            <span className="col-span-2 font-[var(--font-label)] text-[11px] font-bold text-on-surface-variant uppercase tracking-[0.1em]">Priority</span>
            <span className="col-span-2 font-[var(--font-label)] text-[11px] font-bold text-on-surface-variant uppercase tracking-[0.1em]">Distance</span>
            <span className="col-span-2 font-[var(--font-label)] text-[11px] font-bold text-on-surface-variant uppercase tracking-[0.1em]">Date</span>
          </div>

          {/* Rows */}
          {filtered.map(lead => (
            <div
              key={lead.id}
              onClick={() => setSelectedLeadId(lead.id)}
              className="grid grid-cols-1 md:grid-cols-12 gap-1 md:gap-3 px-5 py-4 border-b border-outline-variant/50 hover:bg-surface-container-low cursor-pointer transition-colors"
            >
              <span className="col-span-1 font-[var(--font-body)] text-[13px] text-on-surface-variant">#{lead.id}</span>
              <span className="col-span-3 font-[var(--font-body)] text-[14px] text-primary font-medium">{lead.service_type}</span>
              <div className="col-span-2"><StatusChip status={lead.status} /></div>
              <span className="col-span-2 font-[var(--font-body)] text-[13px] text-on-surface capitalize">{lead.priority}</span>
              <span className="col-span-2 font-[var(--font-body)] text-[13px] text-on-surface-variant">
                {lead.distance_km != null ? `${lead.distance_km.toFixed(1)} km` : '—'}
              </span>
              <span className="col-span-2 font-[var(--font-body)] text-[12px] text-on-surface-variant">
                {new Date(lead.created_at).toLocaleDateString()}
              </span>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="text-center py-12 text-on-surface-variant">
              <span className="material-symbols-outlined text-[48px] text-outline-variant mb-2 block">search_off</span>
              <p className="font-[var(--font-body)] text-[14px]">No leads found with this filter.</p>
            </div>
          )}
        </div>
      )}

      {/* Detail Drawer */}
      <LeadDrawer leadId={selectedLeadId} onClose={() => setSelectedLeadId(null)} />
    </div>
  )
}
