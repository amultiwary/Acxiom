import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const styles = {
  wrapper: { display: 'flex', minHeight: '100vh' },
  sidebar: {
    width: '230px', background: '#1a237e', color: '#fff',
    display: 'flex', flexDirection: 'column', padding: '0',
    flexShrink: 0,
  },
  logo: {
    padding: '20px 16px', fontSize: '16px', fontWeight: 'bold',
    borderBottom: '1px solid rgba(255,255,255,0.2)', background: '#0d1757',
  },
  nav: { flex: 1, padding: '12px 0' },
  section: {
    padding: '6px 16px', fontSize: '11px', color: 'rgba(255,255,255,0.5)',
    textTransform: 'uppercase', letterSpacing: '1px', marginTop: '8px',
  },
  link: {
    display: 'block', padding: '10px 20px', color: 'rgba(255,255,255,0.85)',
    textDecoration: 'none', fontSize: '14px', borderLeft: '3px solid transparent',
  },
  activeLink: {
    background: 'rgba(255,255,255,0.1)', borderLeft: '3px solid #90caf9',
    color: '#fff',
  },
  footer: {
    padding: '16px', borderTop: '1px solid rgba(255,255,255,0.2)',
    fontSize: '13px',
  },
  userInfo: { marginBottom: '8px', color: 'rgba(255,255,255,0.7)' },
  logoutBtn: {
    background: '#c62828', color: '#fff', border: 'none',
    padding: '7px 14px', borderRadius: '4px', cursor: 'pointer', width: '100%',
  },
  main: { flex: 1, display: 'flex', flexDirection: 'column' },
  topbar: {
    background: '#fff', padding: '12px 24px', borderBottom: '1px solid #ddd',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    fontSize: '14px', color: '#555',
  },
  content: { flex: 1, padding: '24px' },
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mainOpen, setMainOpen] = useState(false);

  const isActive = (path) => ({
    ...styles.link,
    ...(location.pathname === path ? styles.activeLink : {}),
  });

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div style={styles.wrapper}>
      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <div style={styles.logo}>Event Management System</div>
        <nav style={styles.nav}>
          <Link to="/dashboard" style={isActive('/dashboard')}>Dashboard</Link>

          {user?.role === 'admin' && (
            <>
              <div style={styles.section}>Maintenance</div>
              <Link to="/maintenance/add-membership" style={isActive('/maintenance/add-membership')}>
                Add Membership
              </Link>
              <Link to="/maintenance/update-membership" style={isActive('/maintenance/update-membership')}>
                Update Membership
              </Link>
            </>
          )}

          <div style={styles.section}>Reports</div>
          <Link to="/reports" style={isActive('/reports')}>View Reports</Link>

          <div style={styles.section}>Transactions</div>
          <Link to="/transactions" style={isActive('/transactions')}>View Transactions</Link>
        </nav>

        <div style={styles.footer}>
          <div style={styles.userInfo}>
            <strong>{user?.name}</strong><br />
            <span style={{ fontSize: '11px', textTransform: 'uppercase' }}>{user?.role}</span>
          </div>
          <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </aside>

      {/* Main */}
      <div style={styles.main}>
        <div style={styles.topbar}>
          <span>Welcome, {user?.name}</span>
          {/* Chart link - present on all pages as per requirement */}
          <a
            href="https://drive.google.com/file/d/your-chart-link"
            target="_blank"
            rel="noreferrer"
            style={{ color: '#1a237e', textDecoration: 'underline', fontSize: '13px' }}
          >
            View Flowchart
          </a>
        </div>
        <div style={styles.content}>{children}</div>
      </div>
    </div>
  );
}
