import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getCalls, startCall, getLeads } from '../lib/api'

const outcomeConfig = {
  interested: { label: 'Interested', bg: 'bg-success/10', text: 'text-success', icon: 'thumb_up' },
  not_interested: { label: 'Not Interested', bg: 'bg-error-container', text: 'text-on-error-container', icon: 'thumb_down' },
  busy: { label: 'Busy', bg: 'bg-tertiary-fixed/30', text: 'text-tertiary', icon: 'schedule' },
  call_back_later: { label: 'Call Back', bg: 'bg-tertiary-fixed/30', text: 'text-on-tertiary-fixed', icon: 'call_missed' },
  no_answer: { label: 'No Answer', bg: 'bg-surface-container', text: 'text-on-surface-variant', icon: 'phone_missed' },
}

function OutcomeChip({ outcome }) {
  const c = outcomeConfig[outcome] || { label: outcome || 'Pending', bg: 'bg-surface-container', text: 'text-on-surface-variant', icon: 'pending' }
  return (
    <div className={`${c.bg} ${c.text} px-2.5 py-0.5 rounded-full flex items-center gap-1 inline-flex`}>
      <span className="material-symbols-outlined text-[14px]">{c.icon}</span>
      <span className="font-[var(--font-label)] text-[11px] font-semibold tracking-wide">{c.label}</span>
    </div>
  )
}

export default function CallLog() {
  const queryClient = useQueryClient()
  const [selectedLeadId, setSelectedLeadId] = useState('')
  const { data: calls = [], isLoading } = useQuery({ queryKey: ['calls'], queryFn: getCalls })
  const { data: leads = [] } = useQuery({ queryKey: ['leads'], queryFn: getLeads })

  const startMutation = useMutation({
    mutationFn: (leadId) => startCall({ lead_id: parseInt(leadId), provider: 'mock' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calls'] })
      setSelectedLeadId('')
    },
  })

  const acceptedLeads = leads.filter(l => l.status === 'accepted' || l.status === 'contacted')

  return (
    <div>
      <header className="mb-6">
        <h2 className="font-[var(--font-headline)] text-[28px] md:text-[32px] font-semibold text-primary mb-1 tracking-tight">
          Call Log
        </h2>
        <p className="font-[var(--font-body)] text-[16px] text-on-surface-variant tracking-wide">
          Track outbound calls and their outcomes.
        </p>
      </header>

      {/* Start Call */}
      <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 shadow-[var(--shadow-soft)] mb-6">
        <h3 className="font-[var(--font-headline)] text-[15px] font-semibold text-primary mb-3">Start a Call</h3>
        <div className="flex gap-3">
          <select
            value={selectedLeadId}
            onChange={e => setSelectedLeadId(e.target.value)}
            className="flex-1 h-12 px-4 bg-surface-container-lowest border border-outline-variant rounded-lg font-[var(--font-body)] text-[14px] text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            <option value="">Select a lead...</option>
            {acceptedLeads.map(l => (
              <option key={l.id} value={l.id}>Lead #{l.id} — {l.service_type}</option>
            ))}
          </select>
          <button
            onClick={() => selectedLeadId && startMutation.mutate(selectedLeadId)}
            disabled={!selectedLeadId || startMutation.isPending}
            className="h-12 px-5 deep-wood-btn rounded-xl font-[var(--font-label)] text-[13px] font-semibold tracking-wide flex items-center gap-2 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[18px]">call</span>
            Call
          </button>
        </div>
        {startMutation.isError && (
          <p className="mt-2 font-[var(--font-body)] text-[12px] text-error">Failed to start call. Try again.</p>
        )}
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      )}

      {/* Call List */}
      {!isLoading && (
        <div className="flex flex-col gap-3">
          {calls.map(call => (
            <div
              key={call.id}
              className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 shadow-[var(--shadow-soft)]"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="material-symbols-outlined text-[18px] text-primary">call</span>
                    <span className="font-[var(--font-body)] text-[14px] text-primary font-medium">
                      Call #{call.id} → Lead #{call.lead_id}
                    </span>
                  </div>
                  <span className="font-[var(--font-body)] text-[12px] text-on-surface-variant">
                    Provider: {call.provider} • {new Date(call.created_at).toLocaleString()}
                  </span>
                </div>
                <OutcomeChip outcome={call.outcome} />
              </div>
              {call.summary && (
                <div className="mt-2 bg-surface-container-low p-3 rounded-lg border border-outline-variant/50">
                  <p className="font-[var(--font-body)] text-[13px] text-on-surface leading-relaxed">{call.summary}</p>
                </div>
              )}
            </div>
          ))}

          {calls.length === 0 && (
            <div className="text-center py-16">
              <span className="material-symbols-outlined text-[48px] text-outline-variant mb-2 block">call_end</span>
              <p className="font-[var(--font-body)] text-[14px] text-on-surface-variant">No calls recorded yet.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
