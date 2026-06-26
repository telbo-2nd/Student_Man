import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { getMe } from '../store/slices/authSlice';
import { fetchMyEnrollments } from '../store/slices/enrollmentSlice';
import { fetchAllCourses } from '../store/slices/courseSlice';
import { BookOpen, GraduationCap, CheckCircle, TrendingUp, ArrowRight, Clock } from 'lucide-react';

const Dashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { myEnrollments } = useSelector((state) => state.enrollments);
  const { courses, total: totalCourses } = useSelector((state) => state.courses);

  useEffect(() => {
    dispatch(getMe());
    dispatch(fetchMyEnrollments());
    dispatch(fetchAllCourses({ limit: 4 }));
  }, [dispatch]);

  const activeEnrollments = myEnrollments.filter(e => e.status === 'active').length;
  const completedEnrollments = myEnrollments.filter(e => e.status === 'completed').length;
  const avgGrade = myEnrollments.filter(e => e.grade != null).reduce((acc, e, _, arr) => acc + e.grade / arr.length, 0);

  const statCards = [
    { label: 'Active Enrollments', value: activeEnrollments, icon: <BookOpen size={22} />, color: '#6366f1', bg: 'rgba(99,102,241,0.1)' },
    { label: 'Completed Courses', value: completedEnrollments, icon: <CheckCircle size={22} />, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
    { label: 'Available Courses', value: totalCourses, icon: <GraduationCap size={22} />, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
    { label: 'Average Grade', value: myEnrollments.filter(e => e.grade != null).length ? `${avgGrade.toFixed(1)}%` : '—', icon: <TrendingUp size={22} />, color: '#06b6d4', bg: 'rgba(6,182,212,0.1)' },
  ];

  const getStatusBadge = (status) => {
    const map = { active: { color: '#10b981', bg: 'rgba(16,185,129,0.1)' }, completed: { color: '#6366f1', bg: 'rgba(99,102,241,0.1)' }, cancelled: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)' } };
    return map[status] || map.active;
  };

  return (
    <div className="fade-in" style={styles.container}>
      <div style={styles.welcomeBanner}>
        <div>
          <h1 style={styles.welcomeTitle}>Welcome back, {user?.firstName || 'Student'} 👋</h1>
          <p style={styles.welcomeSub}>Here's what's happening with your learning journey.</p>
        </div>
        <Link to="/courses" className="btn btn-primary" style={styles.exploreBtn}>
          <BookOpen size={16} />
          <span>Explore Courses</span>
        </Link>
      </div>

      {/* Stats */}
      <div style={styles.statsGrid}>
        {statCards.map((s, i) => (
          <div key={i} className="glass-card" style={styles.statCard}>
            <div style={{ ...styles.statIcon, color: s.color, background: s.bg }}>{s.icon}</div>
            <div>
              <div style={styles.statValue}>{s.value}</div>
              <div style={styles.statLabel}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={styles.twoCol}>
        {/* Recent Enrollments */}
        <div className="glass-card" style={styles.panel}>
          <div style={styles.panelHeader}>
            <h3 style={styles.panelTitle}>Recent Enrollments</h3>
            <Link to="/my-enrollments" style={styles.viewAll}>View all <ArrowRight size={14} /></Link>
          </div>
          {myEnrollments.length === 0 ? (
            <div style={styles.emptyState}>
              <GraduationCap size={40} style={{ color: '#374151', marginBottom: '12px' }} />
              <p>No enrollments yet. <Link to="/courses">Browse courses →</Link></p>
            </div>
          ) : (
            <div style={styles.enrollList}>
              {myEnrollments.slice(0, 4).map((enr) => {
                const badge = getStatusBadge(enr.status);
                return (
                  <div key={enr._id} style={styles.enrollItem}>
                    <div style={styles.enrollInfo}>
                      <div style={styles.courseTitle}>{enr.course?.title || 'Course'}</div>
                      <div style={styles.courseCode}>{enr.course?.code}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      {enr.grade != null && <span style={styles.grade}>{enr.grade}%</span>}
                      <span style={{ ...styles.badge, color: badge.color, background: badge.bg }}>{enr.status}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Available Courses */}
        <div className="glass-card" style={styles.panel}>
          <div style={styles.panelHeader}>
            <h3 style={styles.panelTitle}>New Courses</h3>
            <Link to="/courses" style={styles.viewAll}>Browse all <ArrowRight size={14} /></Link>
          </div>
          <div style={styles.courseList}>
            {courses.slice(0, 4).map((c) => (
              <div key={c._id} style={styles.courseItem}>
                <div style={styles.courseItemIcon}><BookOpen size={16} /></div>
                <div style={{ flex: 1 }}>
                  <div style={styles.courseTitle}>{c.title}</div>
                  <div style={styles.courseMeta}>
                    <span style={styles.courseCode}>{c.code}</span>
                    <span style={styles.coursePrice}>${c.price}</span>
                    <span style={styles.courseDuration}><Clock size={11} /> {c.durationHour}h</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: { padding: '28px', maxWidth: '1200px' },
  welcomeBanner: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' },
  welcomeTitle: { fontSize: '28px', fontFamily: 'Outfit, sans-serif', fontWeight: '700', color: '#fff', marginBottom: '6px' },
  welcomeSub: { color: '#9ca3af', fontSize: '14px' },
  exploreBtn: { gap: '8px', display: 'flex', alignItems: 'center', padding: '12px 20px', borderRadius: '10px', textDecoration: 'none', color: '#fff' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px', marginBottom: '28px' },
  statCard: { padding: '22px', display: 'flex', alignItems: 'center', gap: '18px' },
  statIcon: { width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  statValue: { fontSize: '26px', fontWeight: '700', color: '#fff', fontFamily: 'Outfit, sans-serif' },
  statLabel: { fontSize: '12px', color: '#9ca3af', marginTop: '2px' },
  twoCol: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '20px' },
  panel: { padding: '24px' },
  panelHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  panelTitle: { fontSize: '16px', fontWeight: '600', color: '#fff' },
  viewAll: { fontSize: '12px', color: '#6366f1', display: 'flex', alignItems: 'center', gap: '4px' },
  emptyState: { textAlign: 'center', padding: '30px 0', color: '#6b7280' },
  enrollList: { display: 'flex', flexDirection: 'column', gap: '12px' },
  enrollItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' },
  enrollInfo: { display: 'flex', flexDirection: 'column', gap: '3px' },
  courseList: { display: 'flex', flexDirection: 'column', gap: '12px' },
  courseItem: { display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' },
  courseItemIcon: { width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1', flexShrink: 0, marginTop: '2px' },
  courseTitle: { fontSize: '14px', fontWeight: '500', color: '#f3f4f6' },
  courseMeta: { display: 'flex', gap: '12px', marginTop: '4px', alignItems: 'center' },
  courseCode: { fontSize: '11px', color: '#9ca3af' },
  coursePrice: { fontSize: '12px', color: '#10b981', fontWeight: '600' },
  courseDuration: { fontSize: '11px', color: '#9ca3af', display: 'flex', alignItems: 'center', gap: '3px' },
  grade: { fontSize: '13px', fontWeight: '700', color: '#f59e0b' },
  badge: { padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600', textTransform: 'capitalize' },
};

export default Dashboard;
