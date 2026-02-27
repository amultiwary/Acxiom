import React, { useState } from 'react';
import api from '../../services/api';
import { toast } from 'react-toastify';

const styles = {
  heading: { fontSize: '20px', fontWeight: 'bold', marginBottom: '4px', color: '#1a237e' },
  sub: { color: '#666', marginBottom: '24px', fontSize: '14px' },
  card: { background: '#fff', borderRadius: '8px', padding: '28px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)', maxWidth: '620px' },
  row: { marginBottom: '18px' },
  label: { display: 'block', marginBottom: '5px', fontWeight: '600', fontSize: '14px' },
  required: { color: '#c62828', marginLeft: '2px' },
  input: {
    width: '100%', padding: '9px 12px', border: '1px solid #ccc',
    borderRadius: '4px', fontSize: '14px', outline: 'none',
  },
  inputError: { borderColor: '#c62828' },
  inputReadonly: { background: '#f5f5f5', color: '#555' },
  error: { color: '#c62828', fontSize: '12px', marginTop: '4px' },
  radioGroup: { display: 'flex', gap: '24px', marginTop: '4px' },
  radioLabel: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', cursor: 'pointer' },
  btnRow: { marginTop: '24px', display: 'flex', gap: '12px' },
  btn: {
    padding: '10px 24px', background: '#1a237e', color: '#fff',
    border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '600', fontSize: '14px',
  },
  btnDanger: {
    padding: '10px 24px', background: '#c62828', color: '#fff',
    border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '600', fontSize: '14px',
  },
  btnSecondary: {
    padding: '10px 24px', background: '#eee', color: '#333',
    border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '600', fontSize: '14px',
  },
  divider: { border: 'none', borderTop: '1px solid #eee', margin: '24px 0' },
  infoGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px', background: '#f9f9f9', padding: '16px', borderRadius: '6px' },
  infoItem: { fontSize: '13px' },
  infoKey: { color: '#888', marginBottom: '2px' },
  infoVal: { fontWeight: '600', color: '#333' },
  badge: { padding: '2px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: '600' },
  successBox: { marginTop: '20px', padding: '16px', background: '#e8f5e9', borderRadius: '6px', borderLeft: '4px solid #2e7d32', fontSize: '14px', color: '#2e7d32' },
  warningBox: { marginTop: '20px', padding: '16px', background: '#fff3e0', borderRadius: '6px', borderLeft: '4px solid #f57c00', fontSize: '14px', color: '#e65100' },
  checkboxLabel: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', cursor: 'pointer' },
};

const DURATIONS = [
  { value: '6months', label: '6 Months' },
  { value: '1year', label: '1 Year' },
  { value: '2years', label: '2 Years' },
];

const statusColor = (s) => s === 'active'
  ? { background: '#c8e6c9', color: '#2e7d32' }
  : { background: '#ffcdd2', color: '#c62828' };

export default function UpdateMembership() {
  const [membershipNumber, setMembershipNumber] = useState('');
  const [searchError, setSearchError] = useState('');
  const [membership, setMembership] = useState(null);
  const [searching, setSearching] = useState(false);

  // Action: 'extend' or 'cancel' — default is 'extend'
  const [action, setAction] = useState('extend');
  // Duration for extension — default 6months
  const [duration, setDuration] = useState('6months');
  // Cancel confirmation checkbox — checked = yes, unchecked = no
  const [cancelConfirmed, setCancelConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!membershipNumber.trim()) {
      setSearchError('Membership Number is required');
      return;
    }
    setSearchError('');
    setMembership(null);
    setResult(null);
    setAction('extend');
    setDuration('6months');
    setCancelConfirmed(false);
    setSearching(true);
    try {
      const { data } = await api.get(`/membership/${membershipNumber.trim()}`);
      setMembership(data.data);
    } catch (err) {
      const msg = err.response?.data?.message || 'Membership not found';
      setSearchError(msg);
    } finally {
      setSearching(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (action === 'cancel' && !cancelConfirmed) {
      toast.error('Please confirm cancellation by checking the checkbox');
      return;
    }
    setLoading(true);
    try {
      const payload = { action };
      if (action === 'extend') payload.duration = duration;

      const { data } = await api.put(`/membership/${membership.membershipNumber}`, payload);
      setResult({ type: action, data: data.data, message: data.message });
      setMembership(data.data);
      toast.success(data.message);
    } catch (err) {
      const msg = err.response?.data?.message || 'Update failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setMembershipNumber('');
    setMembership(null);
    setSearchError('');
    setAction('extend');
    setDuration('6months');
    setCancelConfirmed(false);
    setResult(null);
  };

  return (
    <div>
      <h2 style={styles.heading}>Update Membership</h2>
      <p style={styles.sub}>Enter a membership number to load member details, then extend or cancel.</p>

      <div style={styles.card}>
        {/* Step 1: Search by Membership Number (mandatory) */}
        <form onSubmit={handleSearch}>
          <div style={styles.row}>
            <label style={styles.label}>
              Membership Number <span style={styles.required}>*</span>
            </label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                value={membershipNumber}
                onChange={(e) => { setMembershipNumber(e.target.value); setSearchError(''); }}
                placeholder="e.g. MEM-00001"
                style={{ ...styles.input, ...(searchError ? styles.inputError : {}) }}
              />
              <button type="submit" style={{ ...styles.btn, whiteSpace: 'nowrap' }} disabled={searching}>
                {searching ? 'Searching...' : 'Search'}
              </button>
            </div>
            {searchError && <p style={styles.error}>{searchError}</p>}
          </div>
        </form>

        {/* Step 2: Show member details (auto-populated, read-only) */}
        {membership && (
          <>
            <hr style={styles.divider} />
            <div style={styles.infoGrid}>
              <div style={styles.infoItem}>
                <div style={styles.infoKey}>Membership No.</div>
                <div style={styles.infoVal}>{membership.membershipNumber}</div>
              </div>
              <div style={styles.infoItem}>
                <div style={styles.infoKey}>Name</div>
                <div style={styles.infoVal}>{membership.name}</div>
              </div>
              <div style={styles.infoItem}>
                <div style={styles.infoKey}>Email</div>
                <div style={styles.infoVal}>{membership.email}</div>
              </div>
              <div style={styles.infoItem}>
                <div style={styles.infoKey}>Phone</div>
                <div style={styles.infoVal}>{membership.phone}</div>
              </div>
              <div style={styles.infoItem}>
                <div style={styles.infoKey}>Current Duration</div>
                <div style={styles.infoVal}>{membership.duration}</div>
              </div>
              <div style={styles.infoItem}>
                <div style={styles.infoKey}>Valid Until</div>
                <div style={styles.infoVal}>{new Date(membership.endDate).toLocaleDateString()}</div>
              </div>
              <div style={styles.infoItem}>
                <div style={styles.infoKey}>Status</div>
                <div>
                  <span style={{ ...styles.badge, ...statusColor(membership.status) }}>
                    {membership.status}
                  </span>
                </div>
              </div>
            </div>

            {membership.status === 'cancelled' ? (
              <div style={styles.warningBox}>
                This membership has been cancelled and cannot be updated.
              </div>
            ) : (
              <form onSubmit={handleUpdate}>
                {/* Action Selection - Radio buttons, only one can be selected, default = Extend */}
                <div style={styles.row}>
                  <label style={styles.label}>Action <span style={styles.required}>*</span></label>
                  <div style={styles.radioGroup}>
                    <label style={styles.radioLabel}>
                      <input
                        type="radio" name="action" value="extend"
                        checked={action === 'extend'}
                        onChange={() => { setAction('extend'); setCancelConfirmed(false); }}
                      />
                      Extend Membership
                    </label>
                    <label style={styles.radioLabel}>
                      <input
                        type="radio" name="action" value="cancel"
                        checked={action === 'cancel'}
                        onChange={() => setAction('cancel')}
                      />
                      Cancel Membership
                    </label>
                  </div>
                </div>

                {/* Extend: Show duration options (default 6 months) */}
                {action === 'extend' && (
                  <div style={styles.row}>
                    <label style={styles.label}>Extend By <span style={styles.required}>*</span></label>
                    <div style={styles.radioGroup}>
                      {DURATIONS.map((d) => (
                        <label key={d.value} style={styles.radioLabel}>
                          <input
                            type="radio" name="duration" value={d.value}
                            checked={duration === d.value}
                            onChange={() => setDuration(d.value)}
                          />
                          {d.label}
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Cancel: Confirmation checkbox (checked=yes, unchecked=no) */}
                {action === 'cancel' && (
                  <div style={{ ...styles.row, background: '#fff3e0', padding: '14px', borderRadius: '6px', borderLeft: '4px solid #f57c00' }}>
                    <label style={styles.checkboxLabel}>
                      <input
                        type="checkbox"
                        checked={cancelConfirmed}
                        onChange={(e) => setCancelConfirmed(e.target.checked)}
                      />
                      I confirm I want to cancel this membership
                    </label>
                  </div>
                )}

                <div style={styles.btnRow}>
                  {action === 'extend' ? (
                    <button type="submit" style={styles.btn} disabled={loading}>
                      {loading ? 'Extending...' : 'Extend Membership'}
                    </button>
                  ) : (
                    <button
                      type="submit"
                      style={{ ...styles.btnDanger, opacity: cancelConfirmed ? 1 : 0.5, cursor: cancelConfirmed ? 'pointer' : 'not-allowed' }}
                      disabled={loading || !cancelConfirmed}
                    >
                      {loading ? 'Cancelling...' : 'Cancel Membership'}
                    </button>
                  )}
                  <button type="button" style={styles.btnSecondary} onClick={handleReset}>
                    Search Again
                  </button>
                </div>
              </form>
            )}

            {/* Result message */}
            {result && (
              <div style={styles.successBox}>
                <strong>
                  {result.type === 'extend' ? 'Membership Extended!' : 'Membership Cancelled!'}
                </strong><br />
                {result.type === 'extend' && (
                  <>New Expiry Date: <strong>{new Date(result.data.endDate).toLocaleDateString()}</strong></>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
