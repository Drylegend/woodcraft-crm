import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getWhatsAppLogs, sendDailySummary } from '../lib/api'

const statusConfig = {
  sent: { label: 'Sent', bg: 'bg-success/10', text: 'text-success', icon: 'check_circle' },
  mock: { label: 'Mock', bg: 'bg-tertiary-fixed/30', text: 'text-tertiary', icon: 'science' },
  failed: { label: 'Failed', bg: 'bg-error-container', text: 'text-on-error-container', icon: 'error' },
}

export default function WhatsAppLog() {
  const queryClient = useQueryClient()
  const { data: logs = [], isLoading } = useQuery({ queryKey: ['whatsappLogs'], queryFn: getWhatsAppLogs })

  const sendMutation = useMutation({
    mutationFn: sendDailySummary,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['whatsappLogs'] }),
  })

  return (
    <div>
      <header className="mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-[var(--font-headline)] text-[28px] md:text-[32px] font-semibold text-primary mb-1 tracking-tight">
              WhatsApp Summary
            </h2>
            <p className="font-[var(--font-body)] text-[16px] text-on-surface-variant tracking-wide">
              Daily summary messages sent to the business owner.
            </p>
          </div>
          <button
            onClick={() => sendMutation.mutate()}
            disabled={sendMutation.isPending}
            className="deep-wood-btn px-4 py-2.5 rounded-xl font-[var(--font-label)] text-[13px] font-semibold tracking-wide flex items-center gap-2 disabled:opacity-50 shrink-0"
          >
            {sendMutation.isPending ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <span className="material-symbols-outlined text-[18px]">send</span>
            )}
            Send Now
          </button>
        </div>
      </header>

      {/* Success feedback */}
      {sendMutation.isSuccess && (
        <div className="bg-success/10 text-success p-3 rounded-lg mb-4 flex items-center gap-2 animate-fade-in">
          <span className="material-symbols-outlined text-[18px]">check</span>
          <span className="font-[var(--font-body)] text-[13px]">Summary sent successfully!</span>
        </div>
      )}

      {/* Error */}
      {sendMutation.isError && (
        <div className="bg-error-container text-on-error-container p-3 rounded-lg mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px]">error</span>
          <span className="font-[var(--font-body)] text-[13px]">Failed to send. Make sure the backend is running.</span>
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      )}

      {/* Log Entries */}
      {!isLoading && (
        <div className="flex flex-col gap-3">
          {logs.map(log => {
            const s = statusConfig[log.status] || statusConfig.mock
            return (
              <div
                key={log.id}
                className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 shadow-[var(--shadow-soft)]"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[20px] text-success">chat</span>
                    <span className="font-[var(--font-body)] text-[13px] text-on-surface-variant">
                      To: {log.to_number || 'Owner'} • {new Date(log.created_at).toLocaleString()}
                    </span>
                  </div>
                  <div className={`${s.bg} ${s.text} px-2.5 py-0.5 rounded-full flex items-center gap-1`}>
                    <span className="material-symbols-outlined text-[13px]">{s.icon}</span>
                    <span className="font-[var(--font-label)] text-[11px] font-semibold tracking-wide">{s.label}</span>
                  </div>
                </div>
                <div className="bg-surface-container-low p-3 rounded-lg border border-outline-variant/50 mt-2">
                  <pre className="font-[var(--font-body)] text-[13px] text-on-surface whitespace-pre-wrap leading-relaxed">
                    {log.message}
                  </pre>
                </div>
              </div>
            )
          })}

          {logs.length === 0 && (
            <div className="text-center py-16">
              <span className="material-symbols-outlined text-[48px] text-outline-variant mb-2 block">chat_bubble</span>
              <p className="font-[var(--font-body)] text-[14px] text-on-surface-variant">
                No WhatsApp summaries sent yet. Click "Send Now" to trigger one.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
