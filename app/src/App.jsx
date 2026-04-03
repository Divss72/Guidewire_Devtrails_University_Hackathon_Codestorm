import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Register from './pages/Register';
import PolicyDashboard from './pages/PolicyDashboard';
import PremiumCalculator from './pages/PremiumCalculator';
import ClaimsDashboard from './pages/ClaimsDashboard';
import RouteOptimizer from './pages/RouteOptimizer';
import DisasterCenter from './pages/DisasterCenter';
import EmergencyQR from './pages/EmergencyQR';
import WorkerAnalytics from './pages/WorkerAnalytics';
import AdminDashboard from './pages/AdminDashboard';
import './index.css';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />
        <Header />
        <main className="main-content">
          <div className="page-container">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/register" element={<Register />} />
              <Route path="/policies" element={<PolicyDashboard />} />
              <Route path="/premium" element={<PremiumCalculator />} />
              <Route path="/claims" element={<ClaimsDashboard />} />
              <Route path="/routes" element={<RouteOptimizer />} />
              <Route path="/disaster" element={<DisasterCenter />} />
              <Route path="/emergency" element={<EmergencyQR />} />
              <Route path="/analytics" element={<WorkerAnalytics />} />
              <Route path="/admin" element={<AdminDashboard />} />
            </Routes>
          </div>
        </main>
      </div>
    </BrowserRouter>
  );
}
