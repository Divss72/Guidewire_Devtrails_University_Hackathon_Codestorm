import { useLocation } from 'react-router-dom';

const pageTitles = {
  '/': 'Dashboard',
  '/register': 'Worker Registration',
  '/policies': 'Policy Management',
  '/premium': 'Premium Calculator',
  '/claims': 'Claims Center',
  '/routes': 'Route Optimizer',
  '/disaster': 'Disaster Command',
  '/emergency': 'Emergency QR',
  '/analytics': 'Worker Analytics',
  '/admin': 'Admin Dashboard',
};

export default function Header() {
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'ZipInsure';

  return (
    <header className="header">
      <div className="header-left">
        <h2>{title}</h2>
        <span className="breadcrumb">ZipInsure / {title}</span>
      </div>
      <div className="header-right">
        <button className="header-btn" title="Run automated triggers">
          ⚡ Run Triggers
        </button>
        <button className="header-btn" title="Notifications" style={{ position: 'relative' }}>
          🔔
          <span style={{
            position: 'absolute', top: 4, right: 4, width: 8, height: 8,
            background: 'var(--coral)', borderRadius: '50%',
            border: '2px solid var(--bg-primary)'
          }} />
        </button>
        <div className="header-user">
          <div className="avatar">RK</div>
          <div className="info">
            <div className="name">Rajesh Kumar</div>
            <div className="role">Worker • WRK-001</div>
          </div>
        </div>
      </div>
    </header>
  );
}
