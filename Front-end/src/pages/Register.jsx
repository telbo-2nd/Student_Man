import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser, clearError, setOTPState } from '../store/slices/authSlice';
import { User, Mail, Lock, Phone, ArrowRight, GraduationCap } from 'lucide-react';

const Register = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isOTPRequired } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (isOTPRequired) {
      dispatch(setOTPState({ required: true, email }));
      navigate('/verify-otp');
    }
  }, [isOTPRequired, email, navigate, dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!firstName || !lastName || !email || !password || !phone) return;
    dispatch(registerUser({ firstName, lastName, email, password, phone }));
  };

  return (
    <div style={styles.container}>
      <div className="glass-card fade-in" style={styles.card}>
        <div style={styles.header}>
          <GraduationCap size={44} style={styles.logo} />
          <h2 style={styles.title}>Create Student Account</h2>
          <p style={styles.subtitle}>Sign up to join the portal</p>
        </div>

        {error && (
          <div style={styles.errorAlert}>
            {Array.isArray(error) ? (
              <ul style={styles.errorList}>
                {error.map((msg, i) => <li key={i}>{msg}</li>)}
              </ul>
            ) : (
              <span>{error}</span>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.row}>
            <div style={{ ...styles.inputGroup, flex: 1 }}>
              <label style={styles.label}>First Name</label>
              <div style={styles.inputWrapper}>
                <User size={16} style={styles.inputIcon} />
                <input 
                  type="text" 
                  placeholder="John" 
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="input-field" 
                  style={styles.input}
                  required
                />
              </div>
            </div>

            <div style={{ ...styles.inputGroup, flex: 1 }}>
              <label style={styles.label}>Last Name</label>
              <div style={styles.inputWrapper}>
                <User size={16} style={styles.inputIcon} />
                <input 
                  type="text" 
                  placeholder="Doe" 
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="input-field" 
                  style={styles.input}
                  required
                />
              </div>
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Email Address</label>
            <div style={styles.inputWrapper}>
              <Mail size={16} style={styles.inputIcon} />
              <input 
                type="email" 
                placeholder="john.doe@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field" 
                style={styles.input}
                required
              />
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Phone Number (Egyptian)</label>
            <div style={styles.inputWrapper}>
              <Phone size={16} style={styles.inputIcon} />
              <input 
                type="tel" 
                placeholder="01012345678" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input-field" 
                style={styles.input}
                required
              />
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Password</label>
            <div style={styles.inputWrapper}>
              <Lock size={16} style={styles.inputIcon} />
              <input 
                type="password" 
                placeholder="At least 6 characters" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field" 
                style={styles.input}
                required
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary" style={styles.submitBtn}>
            {loading ? (
              <div className="spinner"></div>
            ) : (
              <>
                <span>Sign Up</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <div style={styles.footer}>
          <span>Already have an account? </span>
          <Link to="/login" style={styles.loginLink}>Sign In here</Link>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
  },
  card: {
    width: '100%',
    maxWidth: '480px',
    padding: '40px',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    textAlign: 'center',
    marginBottom: '30px',
  },
  logo: {
    color: '#6366f1',
    marginBottom: '16px',
  },
  title: {
    fontSize: '24px',
    color: '#fff',
    marginBottom: '8px',
    fontFamily: 'Outfit, sans-serif',
  },
  subtitle: {
    fontSize: '13px',
    color: '#9ca3af',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  },
  row: {
    display: 'flex',
    gap: '16px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '13px',
    color: '#e5e7eb',
    fontWeight: '500',
  },
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  inputIcon: {
    position: 'absolute',
    left: '16px',
    color: '#9ca3af',
  },
  input: {
    paddingLeft: '48px',
  },
  submitBtn: {
    width: '100%',
    marginTop: '10px',
  },
  errorAlert: {
    background: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    color: '#ef4444',
    padding: '12px 16px',
    borderRadius: '8px',
    marginBottom: '20px',
    fontSize: '13px',
  },
  errorList: {
    paddingLeft: '16px',
    margin: 0,
  },
  footer: {
    textAlign: 'center',
    marginTop: '30px',
    fontSize: '13px',
    color: '#9ca3af',
  },
  loginLink: {
    color: '#6366f1',
    fontWeight: '500',
  }
};

export default Register;
