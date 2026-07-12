import { useQuery } from '@tanstack/react-query'
import { getLeads, getApprovalQueue, getCalls } from '../lib/api'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Link } from 'react-router-dom'

function StatCard({ icon, label, value, color = 'bg-surface-container-lowest', linkTo }) {
  const content = (
    <div className={`${color} rounded-xl p-5 border border-outline-variant shadow-[var(--shadow-soft)] transition-transform hover:scale-[1.02]`}>
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-lg bg-primary-container/20 flex items-center justify-center">
          <span className="material-symbols-outlined text-[20px] text-primary">{icon}</span>
        </div>
        <span className="font-[var(--font-label)] text-[12px] font-semibold tracking-[0.1em] text-on-surface-variant uppercase">
          {label}
        </span>
      </div>
      <p className="font-[var(--font-headline)] text-[32px] font-bold text-primary">{value}</p>
    </div>
  )

  return linkTo ? <Link to={linkTo} className="block">{content}</Link> : content
}

export default function Dashboard() {
  const { data: leads = [] } = useQuery({ queryKey: ['leads'], queryFn: getLeads })
  const { data: queue = [] } = useQuery({ queryKey: ['approvalQueue'], queryFn: getApprovalQueue })
  const { data: calls = [] } = useQuery({ queryKey: ['calls'], queryFn: getCalls })

  // Build chart data — leads per day over the last 7 days
  const chartData = (() => {
    const days = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const key = d.toISOString().slice(0, 10)
      const label = d.toLocaleDateString('en-US', { weekday: 'short' })
      const count = leads.filter(l => l.created_at?.startsWith(key)).length
      days.push({ name: label, leads: count })
    }
    return days
  })()

  const totalLeads = leads.length
  const pendingApprovals = queue.length
  const acceptedLeads = leads.filter(l => l.status === 'accepted').length
  const totalCalls = calls.length

  return (
    <div>
      <header className="mb-8">
        <h2 className="font-[var(--font-headline)] text-[28px] md:text-[32px] font-semibold text-primary mb-1 tracking-tight">
          Dashboard
        </h2>
        <p className="font-[var(--font-body)] text-[16px] text-on-surface-variant tracking-wide">
          Overview of your WoodCraft business pipeline.
        </p>
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard icon="group" label="Total Leads" value={totalLeads} linkTo="/admin/leads" />
        <StatCard
          icon="pending_actions"
          label="Pending"
          value={pendingApprovals}
          color={pendingApprovals > 0 ? 'bg-tertiary-fixed/30' : 'bg-surface-container-lowest'}
          linkTo="/admin/approvals"
        />
        <StatCard icon="check_circle" label="Accepted" value={acceptedLeads} />
        <StatCard icon="call" label="Calls Made" value={totalCalls} linkTo="/admin/calls" />
      </div>

      {/* Chart */}
      <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 shadow-[var(--shadow-soft)]">
        <h3 className="font-[var(--font-headline)] text-[16px] font-semibold text-primary mb-4">
          Leads This Week
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="leadGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3e2723" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#3e2723" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#d3c3c0" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: '#504442', fontFamily: 'Plus Jakarta Sans' }}
                axisLine={{ stroke: '#d3c3c0' }}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12, fill: '#504442', fontFamily: 'Plus Jakarta Sans' }}
                axisLine={{ stroke: '#d3c3c0' }}
              />
              <Tooltip
                contentStyle={{
                  background: '#fff8f6',
                  border: '1px solid #d3c3c0',
                  borderRadius: '12px',
                  fontFamily: 'Plus Jakarta Sans',
                  fontSize: '13px',
                }}
              />
              <Area
                type="monotone"
                dataKey="leads"
                stroke="#3e2723"
                strokeWidth={2}
                fill="url(#leadGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Access */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        <Link
          to="/admin/approvals"
          className="bg-primary-container text-on-primary-container p-5 rounded-xl flex items-center gap-4 transition-transform hover:scale-[1.01] active:scale-[0.99]"
        >
          <span className="material-symbols-outlined text-[32px]">fact_check</span>
          <div>
            <h4 className="font-[var(--font-body)] text-[15px] font-semibold">Approval Queue</h4>
            <p className="font-[var(--font-body)] text-[12px] opacity-80">
              {pendingApprovals > 0 ? `${pendingApprovals} leads awaiting review` : 'All caught up!'}
            </p>
          </div>
        </Link>
        <Link
          to="/quote"
          className="bg-secondary-fixed text-on-secondary-fixed p-5 rounded-xl flex items-center gap-4 border border-outline-variant transition-transform hover:scale-[1.01] active:scale-[0.99]"
        >
          <span className="material-symbols-outlined text-[32px]">add_circle</span>
          <div>
            <h4 className="font-[var(--font-body)] text-[15px] font-semibold">New Quote Request</h4>
            <p className="font-[var(--font-body)] text-[12px] opacity-80">Submit a new customer lead</p>
          </div>
        </Link>
      </div>
    </div>
  )
}
