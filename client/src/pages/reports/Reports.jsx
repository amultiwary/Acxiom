import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const styles = {
  heading: { fontSize: '20px', fontWeight: 'bold', marginBottom: '4px', color: '#1a237e' },
  sub: { color: '#666', marginBottom: '24px', fontSize: '14px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '28px' },
  card: { background: '#fff', borderRadius: '8px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)', borderLeft: '4px solid #1a237e' },
  cardNum: { fontSize: '28px', fontWeight: 'bold', color: '#1a237e' },
  cardLabel: { fontSize: '13px', color: '#666', marginTop: '4px' },
  section: { background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)', marginBottom: '24px' },
  sectionTitle: { fontWeight: 'bold', marginBottom: '14px', fontSize: '15px', color: '#333' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '13px' },
  th: { background: '#e8eaf6', padding: '9px 12px', textAlign: 'left', fontWeight: '600' },
  td: { padding: '9px 12px', borderBottom: '1px solid #eee', verticalAlign: 'middle' },
  badge: { padding: '2px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: '600' },
  loading: { color: '#888', fontStyle: 'italic' },
};

const statusColor = (s) => s === 'active'
  ? { background: '#c8e6c9', color: '#2e7d32' }
  : { background: '#ffcdd2', color: '#c62828' };

const durationLabel = { '6months': '6 Months', '1year': '1 Year', '2years': '2 Years' };

export default function Reports() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('memberships');

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const [memRes, txnRes] = await Promise.all([
          api.get('/reports/memberships'),
          api.get('/reports/transactions'),
        ]);
        setData({ memberships: memRes.data.data, transactions: txnRes.data.data });
      } catch {
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const tabStyle = (t) => ({
    padding: '8px 20px', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '14px',
    background: tab === t ? '#1a237e' : '#eee', color: tab === t ? '#fff' : '#333',
    borderRadius: '4px 4px 0 0',
  });

  return (
    <div>
      <h2 style={styles.heading}>Reports</h2>
      <p style={styles.sub}>Summary and detailed reports for memberships and transactions.</p>

      {loading ? (
        <p style={styles.loading}>Loading reports...</p>
      ) : !data ? (
        <p>Unable to load reports.</p>
      ) : (
        <>
          {/* Summary Cards */}
          <div style={styles.grid}>
            <div style={styles.card}>
              <div style={styles.cardNum}>{data.memberships.summary.total}</div>
              <div style={styles.cardLabel}>Total Memberships</div>
            </div>
            <div style={{ ...styles.card, borderLeftColor: '#2e7d32' }}>
              <div style={{ ...styles.cardNum, color: '#2e7d32' }}>{data.memberships.summary.active}</div>
              <div style={styles.cardLabel}>Active</div>
            </div>
            <div style={{ ...styles.card, borderLeftColor: '#c62828' }}>
              <div style={{ ...styles.cardNum, color: '#c62828' }}>{data.memberships.summary.cancelled}</div>
              <div style={styles.cardLabel}>Cancelled</div>
            </div>
            <div style={{ ...styles.card, borderLeftColor: '#f57c00' }}>
              <div style={{ ...styles.cardNum, color: '#f57c00' }}>
                ₹{data.transactions.summary.totalRevenue?.toLocaleString() || 0}
              </div>
              <div style={styles.cardLabel}>Total Revenue</div>
            </div>
          </div>

          {/* Tabs */}
          <div style={{ marginBottom: '-1px' }}>
            <button style={tabStyle('memberships')} onClick={() => setTab('memberships')}>Membership Report</button>
            <button style={tabStyle('transactions')} onClick={() => setTab('transactions')}>Transaction Report</button>
          </div>

          {/* Membership Report Tab */}
          {tab === 'memberships' && (
            <div style={styles.section}>
              <div style={styles.sectionTitle}>All Memberships</div>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Membership No.</th>
                    <th style={styles.th}>Name</th>
                    <th style={styles.th}>Email</th>
                    <th style={styles.th}>Phone</th>
                    <th style={styles.th}>Duration</th>
                    <th style={styles.th}>Start Date</th>
                    <th style={styles.th}>End Date</th>
                    <th style={styles.th}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.memberships.memberships.map((m) => (
                    <tr key={m._id}>
                      <td style={styles.td}>{m.membershipNumber}</td>
                      <td style={styles.td}>{m.name}</td>
                      <td style={styles.td}>{m.email}</td>
                      <td style={styles.td}>{m.phone}</td>
                      <td style={styles.td}>{durationLabel[m.duration] || m.duration}</td>
                      <td style={styles.td}>{new Date(m.startDate).toLocaleDateString()}</td>
                      <td style={styles.td}>{new Date(m.endDate).toLocaleDateString()}</td>
                      <td style={styles.td}>
                        <span style={{ ...styles.badge, ...statusColor(m.status) }}>{m.status}</span>
                      </td>
                    </tr>
                  ))}
                  {data.memberships.memberships.length === 0 && (
                    <tr><td style={styles.td} colSpan={8}>No membership data available.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Transaction Report Tab */}
          {tab === 'transactions' && (
            <div style={styles.section}>
              <div style={styles.sectionTitle}>All Transactions</div>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Transaction No.</th>
                    <th style={styles.th}>Membership No.</th>
                    <th style={styles.th}>Member Name</th>
                    <th style={styles.th}>Type</th>
                    <th style={styles.th}>Amount</th>
                    <th style={styles.th}>Notes</th>
                    <th style={styles.th}>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {data.transactions.transactions.map((t) => (
                    <tr key={t._id}>
                      <td style={styles.td}>{t.transactionNumber}</td>
                      <td style={styles.td}>{t.membershipNumber}</td>
                      <td style={styles.td}>{t.memberName}</td>
                      <td style={styles.td}>
                        <span style={{
                          ...styles.badge,
                          background: t.type === 'new' ? '#e3f2fd' : t.type === 'extension' ? '#e8f5e9' : '#ffcdd2',
                          color: t.type === 'new' ? '#1565c0' : t.type === 'extension' ? '#2e7d32' : '#c62828',
                        }}>
                          {t.type}
                        </span>
                      </td>
                      <td style={styles.td}>₹{t.amount}</td>
                      <td style={styles.td}>{t.notes || '-'}</td>
                      <td style={styles.td}>{new Date(t.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {data.transactions.transactions.length === 0 && (
                    <tr><td style={styles.td} colSpan={7}>No transaction data available.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
