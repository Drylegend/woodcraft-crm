import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
})

// ——— Leads ———
export const getLeads = () => api.get('/leads').then(r => r.data)
export const getLead = (id) => api.get(`/leads/${id}`).then(r => r.data)
export const createLead = (data) => api.post('/leads', data).then(r => r.data)

// ——— Approval Queue ———
export const getApprovalQueue = () => api.get('/leads/approvals/queue').then(r => r.data)
export const actOnApproval = (itemId, data) =>
  api.post(`/leads/approvals/${itemId}/action`, data).then(r => r.data)

// ——— Calls ———
export const getCalls = () => api.get('/calls').then(r => r.data)
export const startCall = (data) => api.post('/calls/start', data).then(r => r.data)
export const completeCall = (callId, data) =>
  api.post(`/calls/${callId}/complete`, data).then(r => r.data)

// ——— Maps ———
export const checkServiceArea = (data) => api.post('/maps/check', data).then(r => r.data)

// ——— WhatsApp ———
export const getWhatsAppLogs = () => api.get('/whatsapp/logs').then(r => r.data)
export const sendDailySummary = () =>
  api.post('/whatsapp/send-daily-summary-now').then(r => r.data)

export default api
