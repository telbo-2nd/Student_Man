import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser, clearError } from '../store/slices/authSlice';
import { Shield, GraduationCap, Lock, Mail, ArrowRight } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAdminTab, setIsAdminTab] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, token, isAdmin } = useSelector((state) => state.auth);

  useEffect(() => {
    // Clear errors on page load
    dispatch(clearError());
  }, [dispatch, isAdminTab]);

  useEffect(() => {
    if (token) {
      if (isAdmin) {
        navigate('/admin');
      } else {
        navigate('/');
      }
    }
  }, [token, isAdmin, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) return;
    dispatch(loginUser({ email, password, isAdmin: isAdminTab }));
  };

  return (
    <div style={styles.container}>
      <div className="glass-card fade-in" style={styles.card}>
        <div style={styles.header}>
          <GraduationCap size={44} style={styles.logo} />
          <h2 style={styles.title}>Welcome to EduManage</h2>
          <p style={styles.subtitle}>Enter your credentials to access the portal</p>
        </div>

        {/* Tab switcher */}
        <div style={styles.tabContainer}>
          <button 
            style={{ 
              ...styles.tab, 
              color: !isAdminTab ? '#fff' : '#9ca3af',
              borderBottomColor: !isAdminTab ? '#6366f1' : 'transparent',
              backgroundColor: !isAdminTab ? 'rgba(99, 102, 241, 0.08)' : 'transparent'
            }}
            onClick={() => setIsAdminTab(false)}
          >
            <GraduationCap size={16} />
            <span>Student</span>
          </button>
          <button 
            style={{ 
              ...styles.tab, 
              color: isAdminTab ? '#fff' : '#9ca3af',
              borderBottomColor: isAdminTab ? '#6366f1' : 'transparent',
              backgroundColor: isAdminTab ? 'rgba(99, 102, 241, 0.08)' : 'transparent'
            }}
            onClick={() => setIsAdminTab(true)}
          >
            <Shield size={16} />
            <span>Administrator</span>
          </button>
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
          <div style={styles.inputGroup}>
            <label style={styles.label}>Email Address</label>
            <div style={styles.inputWrapper}>
              <Mail size={18} style={styles.inputIcon} />
              <input 
                type="email" 
                placeholder="you@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field" 
                style={styles.input}
                required
              />
            </div>
          </div>

          <div style={styles.inputGroup}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={styles.label}>Password</label>
              {!isAdminTab && (
                <Link to="/forgot-password" style={styles.forgotLink}>Forgot password?</Link>
              )}
            </div>
            <div style={styles.inputWrapper}>
              <Lock size={18} style={styles.inputIcon} />
              <input 
                type="password" 
                placeholder="••••••••" 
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
                <span>Sign In</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {!isAdminTab && (
          <div style={styles.footer}>
            <span>Don't have an account? </span>
            <Link to="/register" style={styles.registerLink}>Register here</Link>
          </div>
        )}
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
    maxWidth: '440px',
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
  tabContainer: {
    display: 'flex',
    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
    marginBottom: '24px',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  tab: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '12px',
    border: 'none',
    borderBottom: '2px solid transparent',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'all 0.2s',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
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
  forgotLink: {
    fontSize: '12px',
    color: '#6366f1',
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
  registerLink: {
    color: '#6366f1',
    fontWeight: '500',
  }
};

export default Login;
