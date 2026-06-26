import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchAllCourses } from '../../store/slices/courseSlice';
import { fetchAllStudents } from '../../store/slices/studentSlice';
import { fetchAllEnrollments } from '../../store/slices/enrollmentSlice';
import { BookOpen, Users, FileSpreadsheet, TrendingUp, ArrowRight, Shield } from 'lucide-react';

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const { total: totalCourses, courses } = useSelector((state) => state.courses);
  const { students } = useSelector((state) => state.students);
  const { enrollments, total: totalEnrollments } = useSelector((state) => state.enrollments);

  useEffect(() => {
    dispatch(fetchAllCourses({ limit: 5 }));
    dispatch(fetchAllStudents());
    dispatch(fetchAllEnrollments({ limit: 5 }));
  }, [dispatch]);

  const activeEnrollments = enrollments.filter(e => e.status === 'active').length;
  const completedEnrollments = enrollments.filter(e => e.status === 'completed').length;
  const publishedCourses = courses.filter(c => c.isPublished).length;
  const activeStudents = students.filter(s => s.status === 'active').length;

  const statCards = [
    { label: 'Total Courses', value: totalCourses, sub: `${publishedCourses} published`, icon: <BookOpen size={22} />, color: '#6366f1', bg: 'rgba(99,102,241,0.12)', to: '/admin/courses' },
    { label: 'Total Students', value: students.length, sub: `${activeStudents} active`, icon: <Users size={22} />, color: '#10b981', bg: 'rgba(16,185,129,0.12)', to: '/admin/students' },
    { label: 'Total Enrollments', value: totalEnrollments, sub: `${activeEnrollments} active`, icon: <FileSpreadsheet size={22} />, color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', to: '/admin/enrollments' },
    { label: 'Completed', value: completedEnrollments, sub: 'enrollments completed', icon: <TrendingUp size={22} />, color: '#06b6d4', bg: 'rgba(6,182,212,0.12)', to: '/admin/enrollments' },
  ];

  const getStatusColor = (status) => ({ active: '#10b981', completed: '#6366f1', cancelled: '#ef4444' }[status] || '#9ca3af');

  return (
    <div className="fade-in" style={styles.container}>
      <div style={styles.welcomeBanner}>
        <div style={styles.welcomeLeft}>
          <div style={styles.adminBadge}><Shield size={16} /> Administrator</div>
          <h1 style={styles.welcomeTitle}>Admin Dashboard</h1>
          <p style={styles.welcomeSub}>Overview of the student management system.</p>
        </div>
      </div>

      <div style={styles.statsGrid}>
        {statCards.map((s, i) => (
          <Link key={i} to={s.to} style={{ textDecoration: 'none' }}>
            <div className="glass-card" style={styles.statCard}>
              <div style={{ ...styles.statIcon, color: s.color, background: s.bg }}>{s.icon}</div>
              <div>
                <div style={styles.statValue}>{s.value}</div>
                <div style={styles.statLabel}>{s.label}</div>
                <div style={styles.statSub}>{s.sub}</div>
              </div>
              <ArrowRight size={16} style={{ color: '#4b5563', marginLeft: 'auto' }} />
            </div>
          </Link>
        ))}
      </div>

      <div style={styles.twoCol}>
        {/* Recent Enrollments */}
        <div className="glass-card" style={styles.panel}>
          <div style={styles.panelHeader}>
            <h3 style={styles.panelTitle}>Recent Enrollments</h3>
            <Link to="/admin/enrollments" style={styles.viewAll}>View all <ArrowRight size={13} /></Link>
          </div>
          <div>
            {enrollments.slice(0, 5).map((enr) => (
              <div key={enr._id} style={styles.tableRow}>
                <div style={styles.rowInfo}>
                  <span style={styles.rowMain}>{enr.student?.firstName} {enr.student?.lastName}</span>
                  <span style={styles.rowSub}>{enr.course?.title}</span>
                </div>
                <span style={{ ...styles.badge, color: getStatusColor(enr.status), background: `${getStatusColor(enr.status)}18` }}>
                  {enr.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Students */}
        <div className="glass-card" style={styles.panel}>
          <div style={styles.panelHeader}>
            <h3 style={styles.panelTitle}>Recent Students</h3>
            <Link to="/admin/students" style={styles.viewAll}>View all <ArrowRight size={13} /></Link>
          </div>
          <div>
            {students.slice(0, 5).map((s) => (
              <div key={s._id} style={styles.tableRow}>
                <div style={styles.studentAvatar}>
                  {s.firstName?.[0]}{s.lastName?.[0]}
                </div>
                <div style={styles.rowInfo}>
                  <span style={styles.rowMain}>{s.firstName} {s.lastName}</span>
                  <span style={styles.rowSub}>{s.email}</span>
                </div>
                <span style={{ ...styles.badge, color: getStatusColor(s.status), background: `${getStatusColor(s.status)}18` }}>
                  {s.status}
                </span>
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
  welcomeBanner: { marginBottom: '32px' },
  welcomeLeft: { display: 'flex', flexDirection: 'column', gap: '8px' },
  adminBadge: { display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 14px', background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '20px', color: '#a5b4fc', fontSize: '12px', fontWeight: '600', width: 'fit-content' },
  welcomeTitle: { fontSize: '28px', fontFamily: 'Outfit, sans-serif', fontWeight: '700', color: '#fff' },
  welcomeSub: { color: '#9ca3af', fontSize: '14px' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: '16px', marginBottom: '28px' },
  statCard: { padding: '22px', display: 'flex', alignItems: 'center', gap: '16px' },
  statIcon: { width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  statValue: { fontSize: '26px', fontWeight: '700', color: '#fff', fontFamily: 'Outfit, sans-serif' },
  statLabel: { fontSize: '13px', color: '#9ca3af' },
  statSub: { fontSize: '11px', color: '#6b7280', marginTop: '2px' },
  twoCol: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '20px' },
  panel: { padding: '24px' },
  panelHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  panelTitle: { fontSize: '16px', fontWeight: '600', color: '#fff' },
  viewAll: { fontSize: '12px', color: '#6366f1', display: 'flex', alignItems: 'center', gap: '4px' },
  tableRow: { display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' },
  rowInfo: { display: 'flex', flexDirection: 'column', flex: 1 },
  rowMain: { fontSize: '13px', fontWeight: '500', color: '#f3f4f6' },
  rowSub: { fontSize: '11px', color: '#9ca3af', marginTop: '2px' },
  badge: { padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600', textTransform: 'capitalize', flexShrink: 0 },
  studentAvatar: { width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg,#6366f1,#a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '700', color: '#fff', flexShrink: 0 },
};

export default AdminDashboard;
