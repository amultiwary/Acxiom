import React, { useState } from 'react';
import api from '../../services/api';
import { toast } from 'react-toastify';

const styles = {
  heading: { fontSize: '20px', fontWeight: 'bold', marginBottom: '4px', color: '#1a237e' },
  sub: { color: '#666', marginBottom: '24px', fontSize: '14px' },
  card: { background: '#fff', borderRadius: '8px', padding: '28px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)', maxWidth: '580px' },
  row: { marginBottom: '18px' },
  label: { display: 'block', marginBottom: '5px', fontWeight: '600', fontSize: '14px' },
  required: { color: '#c62828', marginLeft: '2px' },
  input: {
    width: '100%', padding: '9px 12px', border: '1px solid #ccc',
    borderRadius: '4px', fontSize: '14px', outline: 'none',
  },
  inputError: { borderColor: '#c62828' },
  error: { color: '#c62828', fontSize: '12px', marginTop: '4px' },
  radioGroup: { display: 'flex', gap: '24px', marginTop: '4px' },
  radioLabel: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', cursor: 'pointer' },
  btnRow: { marginTop: '24px', display: 'flex', gap: '12px' },
  btn: {
    padding: '10px 24px', background: '#1a237e', color: '#fff',
    border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '600', fontSize: '14px',
  },
  btnSecondary: {
    padding: '10px 24px', background: '#eee', color: '#333',
    border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '600', fontSize: '14px',
  },
  successBox: {
    marginTop: '20px', padding: '16px', background: '#e8f5e9',
    borderRadius: '6px', borderLeft: '4px solid #2e7d32', fontSize: '14px', color: '#2e7d32',
  },
};

const DURATIONS = [
  { value: '6months', label: '6 Months' },
  { value: '1year', label: '1 Year' },
  { value: '2years', label: '2 Years' },
];

export default function AddMembership() {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', address: '',
    duration: '6months', // default: 6 months
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    else if (form.name.trim().length < 2) errs.name = 'Name must be at least 2 characters';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Enter a valid email';
    if (!form.phone.trim()) errs.phone = 'Phone is required';
    else if (!/^[0-9]{10}$/.test(form.phone)) errs.phone = 'Phone must be exactly 10 digits';
    if (!form.address.trim()) errs.address = 'Address is required';
    if (!form.duration) errs.duration = 'Please select a duration';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/membership/add', form);
      setCreated(data.data);
      setForm({ name: '', email: '', phone: '', address: '', duration: '6months' });
      setErrors({});
      toast.success('Membership added successfully!');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to add membership';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm({ name: '', email: '', phone: '', address: '', duration: '6months' });
    setErrors({});
    setCreated(null);
  };

  return (
    <div>
      <h2 style={styles.heading}>Add Membership</h2>
      <p style={styles.sub}>All fields are mandatory. Select a membership duration below.</p>

      <div style={styles.card}>
        <form onSubmit={handleSubmit} noValidate>

          {/* Name */}
          <div style={styles.row}>
            <label style={styles.label}>Full Name <span style={styles.required}>*</span></label>
            <input
              name="name" value={form.name} onChange={handleChange}
              placeholder="Enter full name"
              style={{ ...styles.input, ...(errors.name ? styles.inputError : {}) }}
            />
            {errors.name && <p style={styles.error}>{errors.name}</p>}
          </div>

          {/* Email */}
          <div style={styles.row}>
            <label style={styles.label}>Email Address <span style={styles.required}>*</span></label>
            <input
              name="email" type="email" value={form.email} onChange={handleChange}
              placeholder="Enter email address"
              style={{ ...styles.input, ...(errors.email ? styles.inputError : {}) }}
            />
            {errors.email && <p style={styles.error}>{errors.email}</p>}
          </div>

          {/* Phone */}
          <div style={styles.row}>
            <label style={styles.label}>Phone Number <span style={styles.required}>*</span></label>
            <input
              name="phone" value={form.phone} onChange={handleChange}
              placeholder="10-digit phone number"
              style={{ ...styles.input, ...(errors.phone ? styles.inputError : {}) }}
              maxLength={10}
            />
            {errors.phone && <p style={styles.error}>{errors.phone}</p>}
          </div>

          {/* Address */}
          <div style={styles.row}>
            <label style={styles.label}>Address <span style={styles.required}>*</span></label>
            <input
              name="address" value={form.address} onChange={handleChange}
              placeholder="Enter address"
              style={{ ...styles.input, ...(errors.address ? styles.inputError : {}) }}
            />
            {errors.address && <p style={styles.error}>{errors.address}</p>}
          </div>

          {/* Duration - Radio buttons, only one can be selected, default 6 months */}
          <div style={styles.row}>
            <label style={styles.label}>Membership Duration <span style={styles.required}>*</span></label>
            <div style={styles.radioGroup}>
              {DURATIONS.map((d) => (
                <label key={d.value} style={styles.radioLabel}>
                  <input
                    type="radio"
                    name="duration"
                    value={d.value}
                    checked={form.duration === d.value}
                    onChange={handleChange}
                  />
                  {d.label}
                </label>
              ))}
            </div>
            {errors.duration && <p style={styles.error}>{errors.duration}</p>}
          </div>

          <div style={styles.btnRow}>
            <button type="submit" style={styles.btn} disabled={loading}>
              {loading ? 'Submitting...' : 'Add Membership'}
            </button>
            <button type="button" style={styles.btnSecondary} onClick={handleReset}>
              Reset
            </button>
          </div>
        </form>

        {/* Success message with membership number */}
        {created && (
          <div style={styles.successBox}>
            <strong>Membership Created Successfully!</strong><br />
            Membership Number: <strong>{created.membershipNumber}</strong><br />
            Member: {created.name}<br />
            Valid Until: {new Date(created.endDate).toLocaleDateString()}
          </div>
        )}
      </div>
    </div>
  );
}
