import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getMe } from '../store/slices/authSlice';
import { updateStudentProfile, clearStudentStatus } from '../store/slices/studentSlice';
import { User, Mail, Phone, Lock, Save, CheckCircle, AlertCircle, X } from 'lucide-react';

const Profile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { loading, error, successMessage } = useSelector((state) => state.students);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    dispatch(getMe());
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || '');
      setLastName(user.lastName || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    if (successMessage) {
      setNotification({ type: 'success', msg: successMessage });
      dispatch(clearStudentStatus());
      dispatch(getMe()); // refresh user info in navbar
      setTimeout(() => setNotification(null), 3500);
    }
    if (error) {
      setNotification({ type: 'error', msg: Array.isArray(error) ? error.join(', ') : error });
      dispatch(clearStudentStatus());
      setTimeout(() => setNotification(null), 3500);
    }
  }, [successMessage, error, dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!user?._id) return;
    const updates = {};
    if (firstName !== user.firstName) updates.firstName = firstName;
    if (lastName !== user.lastName) updates.lastName = lastName;
    if (phone !== user.phone) updates.phone = phone;
    if (password) updates.password = password;
    if (Object.keys(updates).length === 0) return;
    dispatch(updateStudentProfile({ id: user._id, studentData: updates }));
    setPassword('');
  };

  return (
    <div className="fade-in" style={styles.container}>
      <div style={styles.pageHeader}>
        <h1 style={styles.pageTitle}>My Profile</h1>
        <p style={styles.pageSubtitle}>Manage your personal information</p>
      </div>

      {notification && (
        <div style={{ ...styles.notification, ...(notification.type === 'success' ? styles.notifSuccess : styles.notifError) }}>
          {notification.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          <span>{notification.msg}</span>
          <button onClick={() => setNotification(null)} style={styles.notifClose}><X size={14} /></button>
        </div>
      )}

      <div style={styles.layout}>
        {/* Avatar card */}
        <div className="glass-card" style={styles.avatarCard}>
          <div style={styles.avatar}>
            <span style={styles.avatarInitials}>
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </span>
          </div>
          <h3 style={styles.avatarName}>{user?.firstName} {user?.lastName}</h3>
          <p style={styles.avatarEmail}>{user?.email}</p>
          <div style={styles.avatarMeta}>
            <div style={styles.metaItem}>
              <span style={styles.metaLabel}>Status</span>
              <span style={{ ...styles.metaValue, color: user?.status === 'active' ? '#10b981' : '#f59e0b', textTransform: 'capitalize' }}>{user?.status}</span>
            </div>
            <div style={styles.metaItem}>
              <span style={styles.metaLabel}>Member Since</span>
              <span style={styles.metaValue}>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}</span>
            </div>
            <div style={styles.metaItem}>
              <span style={styles.metaLabel}>Verified</span>
              <span style={{ ...styles.metaValue, color: user?.isVerified ? '#10b981' : '#ef4444' }}>
                {user?.isVerified ? '✓ Yes' : '✗ No'}
              </span>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="glass-card" style={styles.formCard}>
          <h2 style={styles.formTitle}>Edit Profile</h2>
          <p style={styles.formSubtitle}>Only updated fields will be saved</p>

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.row}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>First Name</label>
                <div style={styles.inputWrapper}>
                  <User size={16} style={styles.inputIcon} />
                  <input
                    type="text" value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="input-field" style={styles.input}
                  />
                </div>
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Last Name</label>
                <div style={styles.inputWrapper}>
                  <User size={16} style={styles.inputIcon} />
                  <input
                    type="text" value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="input-field" style={styles.input}
                  />
                </div>
              </div>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Email Address</label>
              <div style={styles.inputWrapper}>
                <Mail size={16} style={styles.inputIcon} />
                <input
                  type="email" value={user?.email || ''} disabled
                  className="input-field" style={{ ...styles.input, opacity: 0.5, cursor: 'not-allowed' }}
                />
              </div>
              <span style={styles.hint}>Email cannot be changed.</span>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Phone Number</label>
              <div style={styles.inputWrapper}>
                <Phone size={16} style={styles.inputIcon} />
                <input
                  type="tel" value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="input-field" style={styles.input}
                  placeholder="01012345678"
                />
              </div>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>New Password <span style={styles.optionalLabel}>(optional)</span></label>
              <div style={styles.inputWrapper}>
                <Lock size={16} style={styles.inputIcon} />
                <input
                  type="password" value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field" style={styles.input}
                  placeholder="Leave blank to keep current"
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary" style={styles.saveBtn}>
              {loading ? <div className="spinner"></div> : <><Save size={16} /><span>Save Changes</span></>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: { padding: '28px', maxWidth: '900px' },
  pageHeader: { marginBottom: '28px' },
  pageTitle: { fontSize: '26px', fontFamily: 'Outfit, sans-serif', fontWeight: '700', color: '#fff' },
  pageSubtitle: { color: '#9ca3af', fontSize: '13px', marginTop: '4px' },
  layout: { display: 'grid', gridTemplateColumns: '280px 1fr', gap: '24px', alignItems: 'start' },
  avatarCard: { padding: '32px 24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' },
  avatar: { width: '88px', height: '88px', borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '4px' },
  avatarInitials: { fontSize: '28px', fontWeight: '700', color: '#fff', fontFamily: 'Outfit, sans-serif' },
  avatarName: { fontSize: '18px', fontWeight: '600', color: '#fff', fontFamily: 'Outfit, sans-serif' },
  avatarEmail: { fontSize: '12px', color: '#9ca3af' },
  avatarMeta: { width: '100%', display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '8px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.08)' },
  metaItem: { display: 'flex', justifyContent: 'space-between' },
  metaLabel: { fontSize: '12px', color: '#6b7280' },
  metaValue: { fontSize: '12px', color: '#f3f4f6', fontWeight: '600' },
  formCard: { padding: '32px' },
  formTitle: { fontSize: '18px', fontWeight: '600', color: '#fff', marginBottom: '4px', fontFamily: 'Outfit, sans-serif' },
  formSubtitle: { fontSize: '12px', color: '#9ca3af', marginBottom: '24px' },
  form: { display: 'flex', flexDirection: 'column', gap: '18px' },
  row: { display: 'flex', gap: '16px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 },
  label: { fontSize: '13px', color: '#e5e7eb', fontWeight: '500' },
  inputWrapper: { position: 'relative', display: 'flex', alignItems: 'center' },
  inputIcon: { position: 'absolute', left: '14px', color: '#9ca3af' },
  input: { paddingLeft: '44px', width: '100%' },
  hint: { fontSize: '11px', color: '#6b7280' },
  optionalLabel: { fontSize: '11px', color: '#6b7280', fontWeight: '400' },
  saveBtn: { width: '100%', marginTop: '8px', gap: '8px' },
  notification: { display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 18px', borderRadius: '10px', marginBottom: '20px', fontSize: '13px', fontWeight: '500' },
  notifSuccess: { background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)', color: '#10b981' },
  notifError: { background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#ef4444' },
  notifClose: { marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' },
};

export default Profile;
