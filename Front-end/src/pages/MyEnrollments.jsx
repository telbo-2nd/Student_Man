import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyEnrollments, cancelEnrollment, clearEnrollmentStatus } from '../store/slices/enrollmentSlice';
import { BookOpen, Clock, CheckCircle, XCircle, AlertCircle, TrendingUp, Trash2, X } from 'lucide-react';

const STATUS_CONFIG = {
  active:    { label: 'Active',    color: '#10b981', bg: 'rgba(16,185,129,0.12)',  icon: <Clock size={14} /> },
  completed: { label: 'Completed', color: '#6366f1', bg: 'rgba(99,102,241,0.12)', icon: <CheckCircle size={14} /> },
  cancelled: { label: 'Cancelled', color: '#ef4444', bg: 'rgba(239,68,68,0.12)',  icon: <XCircle size={14} /> },
};

const MyEnrollments = () => {
  const dispatch = useDispatch();
  const { myEnrollments, loading, error, successMessage } = useSelector((state) => state.enrollments);
  const [filter, setFilter] = useState('all');
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    dispatch(fetchMyEnrollments());
  }, [dispatch]);

  useEffect(() => {
    if (successMessage) {
      setNotification({ type: 'success', msg: successMessage });
      dispatch(clearEnrollmentStatus());
      setTimeout(() => setNotification(null), 3500);
    }
    if (error) {
      setNotification({ type: 'error', msg: error });
      dispatch(clearEnrollmentStatus());
      setTimeout(() => setNotification(null), 3500);
    }
  }, [successMessage, error, dispatch]);

  const filtered = filter === 'all' ? myEnrollments : myEnrollments.filter(e => e.status === filter);

  const handleCancel = (id) => {
    if (!window.confirm('Cancel this enrollment?')) return;
    dispatch(cancelEnrollment(id));
  };

  const getGradeColor = (grade) => {
    if (grade == null) return '#9ca3af';
    if (grade >= 85) return '#10b981';
    if (grade >= 60) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="fade-in" style={styles.container}>
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.pageTitle}>My Enrollments</h1>
          <p style={styles.pageSubtitle}>{myEnrollments.length} total enrollments</p>
        </div>
      </div>

      {notification && (
        <div style={{ ...styles.notification, ...(notification.type === 'success' ? styles.notifSuccess : styles.notifError) }}>
          {notification.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          <span>{notification.msg}</span>
          <button onClick={() => setNotification(null)} style={styles.notifClose}><X size={14} /></button>
        </div>
      )}

      {/* Filter Tabs */}
      <div style={styles.filterTabs}>
        {['all', 'active', 'completed', 'cancelled'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              ...styles.filterTab,
              color: filter === f ? '#fff' : '#9ca3af',
              background: filter === f ? 'rgba(99,102,241,0.15)' : 'transparent',
              borderBottomColor: filter === f ? '#6366f1' : 'transparent',
            }}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
            <span style={styles.filterCount}>
              {f === 'all' ? myEnrollments.length : myEnrollments.filter(e => e.status === f).length}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div style={styles.loadingCenter}><div className="spinner" style={{ width: '40px', height: '40px' }}></div></div>
      ) : filtered.length === 0 ? (
        <div style={styles.emptyState}>
          <BookOpen size={50} style={{ color: '#374151', marginBottom: '12px' }} />
          <p style={{ color: '#6b7280' }}>No {filter === 'all' ? '' : filter} enrollments found.</p>
        </div>
      ) : (
        <div style={styles.list}>
          {filtered.map((enr) => {
            const cfg = STATUS_CONFIG[enr.status] || STATUS_CONFIG.active;
            return (
              <div key={enr._id} className="glass-card" style={styles.card}>
                <div style={styles.cardLeft}>
                  <div style={styles.cardIconWrapper}>
                    <BookOpen size={20} style={{ color: '#6366f1' }} />
                  </div>
                  <div style={styles.cardInfo}>
                    <h3 style={styles.courseTitle}>{enr.course?.title || 'Course'}</h3>
                    <div style={styles.courseMeta}>
                      <span style={styles.courseCode}>{enr.course?.code}</span>
                      <span style={styles.dot}>•</span>
                      <Clock size={12} style={{ color: '#9ca3af' }} />
                      <span style={styles.courseCode}>{enr.course?.durationHour}h</span>
                      <span style={styles.dot}>•</span>
                      <span style={styles.courseCode}>Enrolled: {new Date(enr.enrollmentDate || enr.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div style={styles.cardRight}>
                  {enr.grade != null && (
                    <div style={styles.gradeChip}>
                      <TrendingUp size={14} />
                      <span style={{ color: getGradeColor(enr.grade), fontWeight: '700', fontSize: '16px' }}>{enr.grade}%</span>
                    </div>
                  )}
                  <span style={{ ...styles.statusBadge, color: cfg.color, background: cfg.bg }}>
                    {cfg.icon} {cfg.label}
                  </span>
                  {enr.status === 'active' && (
                    <button
                      onClick={() => handleCancel(enr._id)}
                      style={styles.cancelBtn}
                      title="Cancel enrollment"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: { padding: '28px', maxWidth: '900px' },
  pageHeader: { marginBottom: '24px' },
  pageTitle: { fontSize: '26px', fontFamily: 'Outfit, sans-serif', fontWeight: '700', color: '#fff' },
  pageSubtitle: { color: '#9ca3af', fontSize: '13px', marginTop: '4px' },
  filterTabs: { display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.08)', marginBottom: '24px', gap: '4px' },
  filterTab: { padding: '10px 18px', border: 'none', borderBottom: '2px solid transparent', cursor: 'pointer', fontSize: '13px', fontWeight: '500', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '8px', borderRadius: '8px 8px 0 0' },
  filterCount: { padding: '2px 6px', background: 'rgba(255,255,255,0.08)', borderRadius: '20px', fontSize: '11px', color: '#9ca3af' },
  list: { display: 'flex', flexDirection: 'column', gap: '14px' },
  card: { padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' },
  cardLeft: { display: 'flex', alignItems: 'center', gap: '16px', flex: 1 },
  cardIconWrapper: { width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(99,102,241,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cardInfo: { display: 'flex', flexDirection: 'column', gap: '5px' },
  courseTitle: { fontSize: '15px', fontWeight: '600', color: '#f3f4f6' },
  courseMeta: { display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' },
  courseCode: { fontSize: '12px', color: '#9ca3af' },
  dot: { color: '#4b5563' },
  cardRight: { display: 'flex', alignItems: 'center', gap: '12px' },
  gradeChip: { display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', background: 'rgba(245,158,11,0.1)', borderRadius: '8px', color: '#f59e0b' },
  statusBadge: { display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
  cancelBtn: { background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', padding: '8px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'all 0.2s' },
  loadingCenter: { display: 'flex', justifyContent: 'center', padding: '80px 0' },
  emptyState: { textAlign: 'center', padding: '60px 0' },
  notification: { display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 18px', borderRadius: '10px', marginBottom: '20px', fontSize: '13px', fontWeight: '500' },
  notifSuccess: { background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)', color: '#10b981' },
  notifError: { background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#ef4444' },
  notifClose: { marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' },
};

export default MyEnrollments;
