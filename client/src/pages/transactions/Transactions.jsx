import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const styles = {
  heading: { fontSize: '20px', fontWeight: 'bold', marginBottom: '4px', color: '#1a237e' },
  sub: { color: '#666', marginBottom: '24px', fontSize: '14px' },
  section: { background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' },
  sectionTitle: { fontWeight: 'bold', marginBottom: '14px', fontSize: '15px', color: '#333' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '13px' },
  th: { background: '#e8eaf6', padding: '9px 12px', textAlign: 'left', fontWeight: '600' },
  td: { padding: '9px 12px', borderBottom: '1px solid #eee', verticalAlign: 'middle' },
  badge: { padding: '2px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: '600' },
  loading: { color: '#888', fontStyle: 'italic' },
  summaryRow: { display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' },
  card: { background: '#fff', borderRadius: '8px', padding: '16px 20px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)', borderLeft: '4px solid #1a237e', minWidth: '160px' },
  cardNum: { fontSize: '26px', fontWeight: 'bold', color: '#1a237e' },
  cardLabel: { fontSize: '12px', color: '#666', marginTop: '4px' },
};

const typeStyle = (type) => {
  if (type === 'new') return { background: '#e3f2fd', color: '#1565c0' };
  if (type === 'extension') return { background: '#e8f5e9', color: '#2e7d32' };
  return { background: '#ffcdd2', color: '#c62828' };
};

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/transactions')
      .then(({ data }) => setTransactions(data.data))
      .catch(() => setTransactions([]))
      .finally(() => setLoading(false));
  }, []);

  const totalRevenue = transactions.reduce((sum, t) => sum + (t.amount || 0), 0);
  const newCount = transactions.filter((t) => t.type === 'new').length;
  const extCount = transactions.filter((t) => t.type === 'extension').length;
  const cancelCount = transactions.filter((t) => t.type === 'cancellation').length;

  return (
    <div>
      <h2 style={styles.heading}>Transactions</h2>
      <p style={styles.sub}>All membership transactions recorded in the system.</p>

      {loading ? (
        <p style={styles.loading}>Loading transactions...</p>
      ) : (
        <>
          <div style={styles.summaryRow}>
            <div style={styles.card}>
              <div style={styles.cardNum}>{transactions.length}</div>
              <div style={styles.cardLabel}>Total Transactions</div>
            </div>
            <div style={{ ...styles.card, borderLeftColor: '#1565c0' }}>
              <div style={{ ...styles.cardNum, color: '#1565c0' }}>{newCount}</div>
              <div style={styles.cardLabel}>New Memberships</div>
            </div>
            <div style={{ ...styles.card, borderLeftColor: '#2e7d32' }}>
              <div style={{ ...styles.cardNum, color: '#2e7d32' }}>{extCount}</div>
              <div style={styles.cardLabel}>Extensions</div>
            </div>
            <div style={{ ...styles.card, borderLeftColor: '#c62828' }}>
              <div style={{ ...styles.cardNum, color: '#c62828' }}>{cancelCount}</div>
              <div style={styles.cardLabel}>Cancellations</div>
            </div>
            <div style={{ ...styles.card, borderLeftColor: '#f57c00' }}>
              <div style={{ ...styles.cardNum, color: '#f57c00' }}>₹{totalRevenue.toLocaleString()}</div>
              <div style={styles.cardLabel}>Total Revenue</div>
            </div>
          </div>

          <div style={styles.section}>
            <div style={styles.sectionTitle}>Transaction History</div>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Transaction No.</th>
                  <th style={styles.th}>Membership No.</th>
                  <th style={styles.th}>Member Name</th>
                  <th style={styles.th}>Type</th>
                  <th style={styles.th}>Amount</th>
                  <th style={styles.th}>Notes</th>
                  <th style={styles.th}>Created By</th>
                  <th style={styles.th}>Date</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t._id}>
                    <td style={styles.td}>{t.transactionNumber}</td>
                    <td style={styles.td}>{t.membershipNumber}</td>
                    <td style={styles.td}>{t.memberName}</td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, ...typeStyle(t.type) }}>{t.type}</span>
                    </td>
                    <td style={styles.td}>₹{t.amount}</td>
                    <td style={styles.td}>{t.notes || '-'}</td>
                    <td style={styles.td}>{t.createdBy?.name || '-'}</td>
                    <td style={styles.td}>{new Date(t.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
                {transactions.length === 0 && (
                  <tr>
                    <td style={styles.td} colSpan={8}>No transactions found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
