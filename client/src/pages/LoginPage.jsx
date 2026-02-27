import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const styles = {
  page: {
    minHeight: '100vh', display: 'flex',
    alignItems: 'center', justifyContent: 'center',
    background: '#e8eaf6',
  },
  card: {
    background: '#fff', padding: '40px 36px', borderRadius: '8px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.1)', width: '100%', maxWidth: '420px',
  },
  title: {
    textAlign: 'center', marginBottom: '8px',
    fontSize: '22px', color: '#1a237e', fontWeight: 'bold',
  },
  subtitle: {
    textAlign: 'center', color: '#666', fontSize: '13px', marginBottom: '28px',
  },
  label: { display: 'block', marginBottom: '5px', fontWeight: '600', fontSize: '14px' },
  input: {
    width: '100%', padding: '10px 12px', border: '1px solid #ccc',
    borderRadius: '4px', fontSize: '14px', marginBottom: '18px', outline: 'none',
  },
  inputError: { borderColor: '#c62828' },
  error: { color: '#c62828', fontSize: '12px', marginTop: '-14px', marginBottom: '10px' },
  btn: {
    width: '100%', padding: '11px', background: '#1a237e',
    color: '#fff', border: 'none', borderRadius: '4px',
    fontSize: '15px', cursor: 'pointer', fontWeight: '600',
  },
  btnDisabled: { opacity: 0.6, cursor: 'not-allowed' },
  hint: {
    marginTop: '20px', padding: '12px', background: '#f3f4f6',
    borderRadius: '4px', fontSize: '12px', color: '#555',
  },
};

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
    if (!email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Enter a valid email';
    if (!password) errs.password = 'Password is required';
    else if (password.length < 4) errs.password = 'Password is too short';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      const user = await login(email.trim(), password);
      toast.success(`Welcome, ${user.name}!`);
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>Event Management System</h1>
        <p style={styles.subtitle}>Please sign in to continue</p>

        <form onSubmit={handleSubmit} noValidate>
          <label style={styles.label} htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@events.com"
            style={{ ...styles.input, ...(errors.email ? styles.inputError : {}) }}
            autoComplete="email"
          />
          {errors.email && <p style={styles.error}>{errors.email}</p>}

          <label style={styles.label} htmlFor="password">Password</label>
          {/* Password is hidden when typed as per requirement */}
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            style={{ ...styles.input, ...(errors.password ? styles.inputError : {}) }}
            autoComplete="current-password"
          />
          {errors.password && <p style={styles.error}>{errors.password}</p>}

          <button
            type="submit"
            style={{ ...styles.btn, ...(loading ? styles.btnDisabled : {}) }}
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div style={styles.hint}>
          <strong>Demo Credentials:</strong><br />
          Admin: admin@events.com / admin123<br />
          User: user@events.com / user123<br />
          <em>Run <code>POST /api/auth/seed</code> once to create these accounts.</em>
        </div>
      </div>
    </div>
  );
}
