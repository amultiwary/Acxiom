import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const styles = {
  heading: { fontSize: '22px', fontWeight: 'bold', marginBottom: '4px', color: '#1a237e' },
  sub: { color: '#666', marginBottom: '24px', fontSize: '14px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '32px' },
  card: {
    background: '#fff', borderRadius: '8px', padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.07)', borderLeft: '4px solid #1a237e',
  },
  cardNum: { fontSize: '32px', fontWeight: 'bold', color: '#1a237e' },
  cardLabel: { fontSize: '13px', color: '#666', marginTop: '4px' },
  section: { background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' },
  sectionTitle: { fontWeight: 'bold', marginBottom: '14px', fontSize: '15px', color: '#333' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '13px' },
  th: { background: '#e8eaf6', padding: '8px 12px', textAlign: 'left', fontWeight: '600' },
  td: { padding: '8px 12px', borderBottom: '1px solid #eee' },
  badge: { padding: '2px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: '600' },
  loading: { color: '#888', fontStyle: 'italic' },
};

const statusColor = (s) => s === 'active' ? { background: '#c8e6c9', color: '#2e7d32' } : { background: '#ffcdd2', color: '#c62828' };

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [memRes, txnRes] = await Promise.all([
          api.get('/reports/memberships'),
          api.get('/reports/transactions'),
        ]);
        setStats({
          memberships: memRes.data.data,
          transactions: txnRes.data.data,
        });
      } catch {
        // Non-admin users still get summary
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div>
      <h2 style={styles.heading}>Dashboard</h2>
      <p style={styles.sub}>Event Management System Overview</p>

      {loading ? (
        <p style={styles.loading}>Loading dashboard...</p>
      ) : stats ? (
        <>
          {/* Summary Cards */}
          <div style={styles.grid}>
            <div style={styles.card}>
              <div style={styles.cardNum}>{stats.memberships.summary.total}</div>
              <div style={styles.cardLabel}>Total Memberships</div>
            </div>
            <div style={{ ...styles.card, borderLeftColor: '#2e7d32' }}>
              <div style={{ ...styles.cardNum, color: '#2e7d32' }}>{stats.memberships.summary.active}</div>
              <div style={styles.cardLabel}>Active Memberships</div>
            </div>
            <div style={{ ...styles.card, borderLeftColor: '#c62828' }}>
              <div style={{ ...styles.cardNum, color: '#c62828' }}>{stats.memberships.summary.cancelled}</div>
              <div style={styles.cardLabel}>Cancelled Memberships</div>
            </div>
            <div style={{ ...styles.card, borderLeftColor: '#f57c00' }}>
              <div style={{ ...styles.cardNum, color: '#f57c00' }}>
                ₹{stats.transactions.summary.totalRevenue?.toLocaleString() || 0}
              </div>
              <div style={styles.cardLabel}>Total Revenue</div>
            </div>
          </div>

          {/* Recent Memberships */}
          <div style={styles.section}>
            <div style={styles.sectionTitle}>Recent Memberships</div>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Membership No.</th>
                  <th style={styles.th}>Name</th>
                  <th style={styles.th}>Duration</th>
                  <th style={styles.th}>End Date</th>
                  <th style={styles.th}>Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.memberships.memberships.slice(0, 5).map((m) => (
                  <tr key={m._id}>
                    <td style={styles.td}>{m.membershipNumber}</td>
                    <td style={styles.td}>{m.name}</td>
                    <td style={styles.td}>{m.duration}</td>
                    <td style={styles.td}>{new Date(m.endDate).toLocaleDateString()}</td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, ...statusColor(m.status) }}>{m.status}</span>
                    </td>
                  </tr>
                ))}
                {stats.memberships.memberships.length === 0 && (
                  <tr><td style={styles.td} colSpan={5}>No memberships yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p>Unable to load dashboard data.</p>
      )}
    </div>
  );
}
