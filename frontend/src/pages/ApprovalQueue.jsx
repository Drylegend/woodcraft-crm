import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getApprovalQueue, actOnApproval } from '../lib/api'

function PriorityChip({ priority }) {
  const config = {
    high: {
      bg: 'bg-tertiary-container/20',
      text: 'text-on-tertiary-container',
      icon: 'star',
      label: 'High Priority',
      filled: true,
    },
    medium: {
      bg: 'bg-surface-container-highest',
      text: 'text-on-surface-variant',
      icon: 'schedule',
      label: 'Standard',
      filled: false,
    },
    low: {
      bg: 'bg-surface-container',
      text: 'text-on-surface-variant',
      icon: 'arrow_downward',
      label: 'Low',
      filled: false,
    },
  }
  const c = config[priority] || config.medium

  return (
    <div className={`${c.bg} ${c.text} px-3 py-1 rounded-full flex items-center gap-1`}>
      <span
        className="material-symbols-outlined text-[16px]"
        style={c.filled ? { fontVariationSettings: "'FILL' 1" } : {}}
      >
        {c.icon}
      </span>
      <span className="font-[var(--font-label)] text-[13px] font-semibold tracking-wide">{c.label}</span>
    </div>
  )
}

function ConfidenceBar({ confidence }) {
  const pct = Math.round((confidence || 0) * 100)
  let color = 'bg-success'
  let textColor = 'text-success'
  if (pct < 70) {
    color = 'bg-tertiary'
    textColor = 'text-tertiary'
  }
  if (pct < 40) {
    color = 'bg-error'
    textColor = 'text-error'
  }

  return (
    <div className="flex items-center gap-2">
      <div className="w-28 h-2 bg-outline-variant rounded-full overflow-hidden">
        <div className={`${color} h-full rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
      </div>
      <span className={`font-[var(--font-body)] text-[18px] font-semibold ${textColor}`}>{pct}%</span>
    </div>
  )
}

function ApprovalCard({ item, onAction, isActing }) {
  const [notes, setNotes] = useState('')
  const [showNotes, setShowNotes] = useState(false)

  const lead = item.lead
  if (!lead) return null

  const customer = lead.customer || {}
  const ai = lead.ai_decision || {}
  const isHighPriority = lead.priority === 'high'

  const decisionColor = {
    accept: 'text-success',
    reject: 'text-error',
    needs_review: 'text-on-surface-variant',
  }

  const handleAction = (action) => {
    onAction({ itemId: item.id, action, notes: notes || undefined })
    setNotes('')
    setShowNotes(false)
  }

  return (
    <div
      className={`${isHighPriority ? 'approval-card-gradient border-l-4 border-gold' : 'bg-white border-l-4 border-outline-variant'} 
        rounded-xl shadow-[var(--shadow-soft)] overflow-hidden transition-transform active:scale-[0.99] animate-slide-up`}
    >
      <div className="p-5 md:p-6">
        {/* Header */}
        <div className="flex justify-between items-start mb-5">
          <div>
            <h3 className="font-[var(--font-body)] text-[18px] font-semibold text-primary leading-snug">
              {lead.service_type}
            </h3>
            <div className="flex items-center gap-2 mt-1.5 text-on-surface-variant">
              <span className="material-symbols-outlined text-[17px]">person</span>
              <span className="font-[var(--font-label)] text-[13px] font-semibold tracking-wide">
                {customer.name}
                {customer.phone && ` • ${customer.phone}`}
              </span>
            </div>
            {customer.address && (
              <div className="flex items-center gap-2 mt-1 text-on-surface-variant">
                <span className="material-symbols-outlined text-[17px]">location_on</span>
                <span className="font-[var(--font-body)] text-[12px]">{customer.address}</span>
              </div>
            )}
          </div>
          <PriorityChip priority={lead.priority} />
        </div>

        {/* Description */}
        {lead.description && (
          <p className="font-[var(--font-body)] text-[14px] text-on-surface-variant mb-4 leading-relaxed">
            {lead.description}
          </p>
        )}

        {/* AI Insight Section */}
        <div className={`${isHighPriority ? 'bg-secondary-fixed/30' : 'bg-surface-container-low'} p-4 rounded-lg border border-outline-variant mb-5`}>
          <div className="flex items-center gap-2 mb-3">
            <span className="material-symbols-outlined text-primary text-[20px]">auto_awesome</span>
            <span className="font-[var(--font-label)] text-[12px] font-bold uppercase tracking-[0.1em] text-primary">
              AI Recommendation:{' '}
              <span className={decisionColor[ai.decision] || 'text-on-surface-variant'}>
                {ai.decision === 'accept' ? 'Approve' : ai.decision === 'reject' ? 'Reject' : 'Review'}
              </span>
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <span className="font-[var(--font-body)] text-[11px] font-medium text-on-surface-variant tracking-wide">Reasoning</span>
              <p className="font-[var(--font-body)] text-[14px] text-primary leading-relaxed">
                {ai.reason || 'No reasoning provided.'}
              </p>
            </div>
            <div className="flex flex-col gap-1 items-start md:items-end">
              <span className="font-[var(--font-body)] text-[11px] font-medium text-on-surface-variant tracking-wide">Confidence Score</span>
              <ConfidenceBar confidence={ai.confidence} />
            </div>
          </div>
          {lead.distance_km != null && (
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-outline-variant/50">
              <span className="material-symbols-outlined text-[16px] text-on-surface-variant">near_me</span>
              <span className="font-[var(--font-body)] text-[12px] text-on-surface-variant">
                {lead.distance_km.toFixed(1)} km from service center
                {lead.is_inside_service_area ? ' (within area)' : ' (outside area)'}
              </span>
            </div>
          )}
        </div>

        {/* Reviewer Notes Toggle */}
        {showNotes && (
          <div className="mb-4 animate-fade-in">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add reviewer notes (optional)..."
              className="w-full p-3 border border-outline-variant rounded-lg bg-surface-container-lowest text-on-surface font-[var(--font-body)] text-[14px] resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              rows={2}
            />
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => handleAction('reject')}
            disabled={isActing}
            className="h-12 bg-error text-on-error font-[var(--font-label)] text-[13px] font-semibold tracking-wide rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-transform disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
            Reject
          </button>
          <button
            onClick={() => {
              setShowNotes(!showNotes)
              if (showNotes && notes) handleAction('modify')
            }}
            disabled={isActing}
            className="h-12 border-2 border-outline text-primary font-[var(--font-label)] text-[13px] font-semibold tracking-wide rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-transform disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[18px]">edit</span>
            Modify
          </button>
          <button
            onClick={() => handleAction('approve')}
            disabled={isActing}
            className="h-12 bg-success text-on-success font-[var(--font-label)] text-[13px] font-semibold tracking-wide rounded-xl flex items-center justify-center gap-2 shadow-md active:scale-95 transition-transform disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              check_circle
            </span>
            Approve
          </button>
        </div>
      </div>
    </div>
  )
}

export default function ApprovalQueue() {
  const queryClient = useQueryClient()

  const { data: queue = [], isLoading, error } = useQuery({
    queryKey: ['approvalQueue'],
    queryFn: getApprovalQueue,
    refetchInterval: 15_000,
  })

  const mutation = useMutation({
    mutationFn: ({ itemId, action, notes }) =>
      actOnApproval(itemId, {
        action,
        reviewer_notes: notes,
        reviewed_by: 'owner',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approvalQueue'] })
      queryClient.invalidateQueries({ queryKey: ['leads'] })
    },
  })

  return (
    <div>
      {/* Page Header */}
      <header className="mb-8">
        <h2 className="font-[var(--font-headline)] text-[28px] md:text-[32px] font-semibold text-primary mb-1 tracking-tight">
          Approval Queue
        </h2>
        <p className="font-[var(--font-body)] text-[16px] text-on-surface-variant tracking-wide">
          Review AI-prioritized leads and confirm project starts.
        </p>
      </header>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <div className="flex flex-col items-center gap-3 text-on-surface-variant">
            <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
            <span className="font-[var(--font-body)] text-[14px]">Loading queue...</span>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-error-container text-on-error-container p-4 rounded-xl mb-6">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined">error</span>
            <span className="font-[var(--font-body)] text-[14px]">
              Failed to load approval queue. Make sure the backend is running on port 8000.
            </span>
          </div>
        </div>
      )}

      {/* Queue Cards */}
      {!isLoading && !error && (
        <div className="flex flex-col gap-5">
          {queue.map((item, i) => (
            <div key={item.id} style={{ animationDelay: `${i * 80}ms` }}>
              <ApprovalCard
                item={item}
                onAction={mutation.mutate}
                isActing={mutation.isPending}
              />
            </div>
          ))}

          {/* Empty State */}
          {queue.length === 0 && (
            <div className="text-center py-16 animate-fade-in">
              <span className="material-symbols-outlined text-[64px] text-outline-variant mb-3 block">
                task_alt
              </span>
              <h3 className="font-[var(--font-headline)] text-[20px] font-semibold text-primary mb-2">
                All Caught Up!
              </h3>
              <p className="font-[var(--font-body)] text-[14px] text-on-surface-variant max-w-sm mx-auto">
                No pending approvals right now. New leads will appear here automatically as they come in.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Stats Cards */}
      {!isLoading && queue.length > 0 && (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-primary-container text-on-primary-container p-5 rounded-xl flex flex-col items-center text-center">
            <span className="material-symbols-outlined text-[40px] mb-2 opacity-80">psychology</span>
            <h4 className="font-[var(--font-body)] text-[16px] font-semibold mb-1">AI Tuning</h4>
            <p className="font-[var(--font-body)] text-[12px] opacity-90 leading-relaxed">
              Based on your recent decisions, AI continuously adjusts scoring weights for better recommendations.
            </p>
          </div>
          <div className="bg-secondary-fixed text-on-secondary-fixed p-5 rounded-xl flex flex-col items-center text-center border border-outline-variant">
            <span className="material-symbols-outlined text-[40px] mb-2 opacity-80">fact_check</span>
            <h4 className="font-[var(--font-body)] text-[16px] font-semibold mb-1">Quick Actions</h4>
            <p className="font-[var(--font-body)] text-[12px] opacity-90 leading-relaxed">
              {queue.length} lead{queue.length !== 1 ? 's' : ''} awaiting your review. Swipe through them to keep the pipeline moving.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
