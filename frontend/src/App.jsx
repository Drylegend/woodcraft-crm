import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import ApprovalQueue from './pages/ApprovalQueue'
import Dashboard from './pages/Dashboard'
import Leads from './pages/Leads'
import RequestQuote from './pages/RequestQuote'
import MapView from './pages/MapView'
import CallLog from './pages/CallLog'
import WhatsAppLog from './pages/WhatsAppLog'
import LandingPage from './pages/LandingPage'
import TrackRequest from './pages/TrackRequest'
import Login from './pages/Login'

export default function App() {
  return (
    <Routes>
      {/* Public customer routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/quote" element={<RequestQuote />} />
      <Route path="/track" element={<TrackRequest />} />
      <Route path="/login" element={<Login />} />

      {/* Admin routes — with sidebar layout */}
      <Route element={<Layout />}>
        <Route path="/admin" element={<Dashboard />} />
        <Route path="/admin/approvals" element={<ApprovalQueue />} />
        <Route path="/admin/leads" element={<Leads />} />
        <Route path="/admin/map" element={<MapView />} />
        <Route path="/admin/calls" element={<CallLog />} />
        <Route path="/admin/whatsapp" element={<WhatsAppLog />} />
      </Route>
    </Routes>
  )
}

