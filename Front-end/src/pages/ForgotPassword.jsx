import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { forgotPassword, resetPassword, clearError, clearMessage } from '../store/slices/authSlice';
import { Mail, KeyRound, Lock, ArrowRight, CheckCircle } from 'lucide-react';

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1 = email, 2 = reset
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, message } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearError());
    dispatch(clearMessage());
  }, [dispatch]);

  useEffect(() => {
    if (message && step === 1) {
      setStep(2);
    }
  }, [message, step]);

  const handleSendOTP = (e) => {
    e.preventDefault();
    dispatch(forgotPassword(email));
  };

  const handleReset = (e) => {
    e.preventDefault();
    dispatch(resetPassword({ email, OTP: otp, newPassword })).then((res) => {
      if (!res.error) {
        navigate('/login');
      }
    });
  };

  return (
    <div style={styles.container}>
      <div className="glass-card fade-in" style={styles.card}>
        <div style={styles.header}>
          <KeyRound size={44} style={styles.logo} />
          <h2 style={styles.title}>{step === 1 ? 'Forgot Password' : 'Reset Password'}</h2>
          <p style={styles.subtitle}>
            {step === 1 ? 'Enter your email to receive a reset code' : 'Enter the code sent to your email'}
          </p>
        </div>

        {/* Step indicator */}
        <div style={styles.steps}>
          <div style={{ ...styles.step, backgroundColor: step >= 1 ? '#6366f1' : 'rgba(255,255,255,0.1)' }}>1</div>
          <div style={styles.stepLine}></div>
          <div style={{ ...styles.step, backgroundColor: step >= 2 ? '#6366f1' : 'rgba(255,255,255,0.1)' }}>2</div>
        </div>

        {error && <div style={styles.errorAlert}>{error}</div>}
        {message && step === 2 && <div style={styles.successAlert}>{message}</div>}

        {step === 1 ? (
          <form onSubmit={handleSendOTP} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Email Address</label>
              <div style={styles.inputWrapper}>
                <Mail size={18} style={styles.inputIcon} />
                <input
                  type="email" placeholder="you@example.com" value={email}
                  onChange={(e) => setEmail(e.target.value)} className="input-field"
                  style={styles.input} required
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary" style={styles.submitBtn}>
              {loading ? <div className="spinner"></div> : <><span>Send Reset Code</span><ArrowRight size={16} /></>}
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Reset Code (OTP)</label>
              <div style={styles.inputWrapper}>
                <KeyRound size={18} style={styles.inputIcon} />
                <input
                  type="text" placeholder="Enter OTP" value={otp}
                  onChange={(e) => setOtp(e.target.value)} className="input-field"
                  style={{ ...styles.input, letterSpacing: '4px', textAlign: 'center' }} required
                />
              </div>
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>New Password</label>
              <div style={styles.inputWrapper}>
                <Lock size={18} style={styles.inputIcon} />
                <input
                  type="password" placeholder="At least 6 characters" value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)} className="input-field"
                  style={styles.input} required
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary" style={styles.submitBtn}>
              {loading ? <div className="spinner"></div> : <><CheckCircle size={16} /><span>Reset Password</span></>}
            </button>
          </form>
        )}

        <div style={styles.footer}>
          <Link to="/login" style={styles.backLink}>← Back to Login</Link>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' },
  card: { width: '100%', maxWidth: '420px', padding: '40px', display: 'flex', flexDirection: 'column' },
  header: { textAlign: 'center', marginBottom: '28px' },
  logo: { color: '#6366f1', marginBottom: '16px' },
  title: { fontSize: '24px', color: '#fff', marginBottom: '8px', fontFamily: 'Outfit, sans-serif' },
  subtitle: { fontSize: '13px', color: '#9ca3af' },
  steps: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '28px' },
  step: { width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: '700', color: '#fff', transition: 'background 0.3s' },
  stepLine: { width: '48px', height: '2px', background: 'rgba(255,255,255,0.15)' },
  form: { display: 'flex', flexDirection: 'column', gap: '18px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', color: '#e5e7eb', fontWeight: '500' },
  inputWrapper: { position: 'relative', display: 'flex', alignItems: 'center' },
  inputIcon: { position: 'absolute', left: '16px', color: '#9ca3af' },
  input: { paddingLeft: '48px' },
  submitBtn: { width: '100%', marginTop: '8px' },
  errorAlert: { background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '13px', textAlign: 'center' },
  successAlert: { background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: '#10b981', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '13px', textAlign: 'center' },
  footer: { textAlign: 'center', marginTop: '28px' },
  backLink: { color: '#6366f1', fontSize: '13px', fontWeight: '500' },
};

export default ForgotPassword;
