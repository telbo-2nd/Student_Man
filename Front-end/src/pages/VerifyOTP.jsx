import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { verifyOTP, clearError } from '../store/slices/authSlice';
import api from '../services/api';
import { ShieldAlert, KeyRound, ArrowRight } from 'lucide-react';

const VerifyOTP = () => {
  const [otp, setOtp] = useState('');
  const [resendStatus, setResendStatus] = useState('');
  const [resendLoading, setResendLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, emailForOTP, token } = useSelector((state) => state.auth);

  useEffect(() => {
    // If no email, redirect back to register
    if (!emailForOTP) {
      navigate('/register');
    }
    dispatch(clearError());
  }, [emailForOTP, navigate, dispatch]);

  useEffect(() => {
    if (token) {
      navigate('/');
    }
  }, [token, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!otp || otp.length < 4) return; // supports variable lengths
    dispatch(verifyOTP({ email: emailForOTP, OTP: otp }));
  };

  const handleResend = async () => {
    setResendLoading(true);
    setResendStatus('');
    try {
      const response = await api.post('/auth/resend-otp', { email: emailForOTP });
      setResendStatus(response.data.message || 'OTP resent successfully!');
    } catch (err) {
      setResendStatus(err.response?.data?.message || 'Failed to resend OTP.');
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div className="glass-card fade-in" style={styles.card}>
        <div style={styles.header}>
          <KeyRound size={44} style={styles.logo} />
          <h2 style={styles.title}>Verify Your Account</h2>
          <p style={styles.subtitle}>Enter the validation code sent to:</p>
          <p style={styles.emailText}>{emailForOTP}</p>
        </div>

        {error && (
          <div style={styles.errorAlert}>
            <span>{error}</span>
          </div>
        )}

        {resendStatus && (
          <div style={styles.infoAlert}>
            <span>{resendStatus}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Verification Code (OTP)</label>
            <div style={styles.inputWrapper}>
              <ShieldAlert size={18} style={styles.inputIcon} />
              <input 
                type="text" 
                maxLength="6"
                placeholder="123456" 
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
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
                <span>Verify Code</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <div style={styles.footer}>
          <span>Didn't receive a code? </span>
          <button 
            onClick={handleResend} 
            disabled={resendLoading} 
            style={styles.resendBtn}
          >
            {resendLoading ? 'Sending...' : 'Resend OTP'}
          </button>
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
    maxWidth: '420px',
    padding: '40px',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    textAlign: 'center',
    marginBottom: '26px',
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
  emailText: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#a855f7',
    marginTop: '4px',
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
    letterSpacing: '4px',
    textAlign: 'center',
    fontWeight: 'bold',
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
    textAlign: 'center',
  },
  infoAlert: {
    background: 'rgba(16, 185, 129, 0.1)',
    border: '1px solid rgba(16, 185, 129, 0.2)',
    color: '#10b981',
    padding: '12px 16px',
    borderRadius: '8px',
    marginBottom: '20px',
    fontSize: '13px',
    textAlign: 'center',
  },
  footer: {
    textAlign: 'center',
    marginTop: '30px',
    fontSize: '13px',
    color: '#9ca3af',
  },
  resendBtn: {
    background: 'none',
    border: 'none',
    color: '#6366f1',
    fontWeight: '600',
    cursor: 'pointer',
    padding: 0,
    textDecoration: 'underline',
  }
};

export default VerifyOTP;
