import { NavLink, useLocation } from 'react-router-dom';

const navItems = [
  { section: 'Core', items: [
    { path: '/', icon: '📊', label: 'Dashboard' },
    { path: '/register', icon: '✍️', label: 'Register' },
    { path: '/policies', icon: '🛡️', label: 'Policy Management' },
    { path: '/premium', icon: '💎', label: 'Premium Calculator' },
    { path: '/claims', icon: '⚡', label: 'Claims Center' },
  ]},
  { section: 'Innovation', items: [
    { path: '/routes', icon: '🗺️', label: 'Route Optimizer' },
    { path: '/disaster', icon: '🌪️', label: 'Disaster Command' },
    { path: '/emergency', icon: '🆘', label: 'Emergency QR' },
    { path: '/analytics', icon: '📈', label: 'Worker Analytics' },
    { path: '/admin', icon: '🏢', label: 'Admin Dashboard' },
  ]},
];

export default function Sidebar() {
  const location = useLocation();

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="logo">Z</div>
        <div>
          <h1>ZipInsure</h1>
          <span className="badge">BETA</span>
        </div>
      </div>
      <nav className="sidebar-nav">
        {navItems.map(section => (
          <div className="sidebar-section" key={section.section}>
            <div className="sidebar-section-title">{section.section}</div>
            {section.items.map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                end={item.path === '/'}
              >
                <span className="icon">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border-glass)', fontSize: '10px', color: 'var(--text-muted)' }}>
        <div style={{ fontWeight: 700, color: 'var(--teal)', marginBottom: 4 }}>Guidewire DEVTrails 2026</div>
        Team Codestorm — Phase 2
      </div>
    </aside>
  );
}
