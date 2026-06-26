import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllCourses } from '../store/slices/courseSlice';
import { enrollInCourse, clearEnrollmentStatus } from '../store/slices/enrollmentSlice';
import { fetchMyEnrollments } from '../store/slices/enrollmentSlice';
import { Search, Filter, BookOpen, Clock, DollarSign, CheckCircle, X, ChevronLeft, ChevronRight } from 'lucide-react';
import confetti from 'canvas-confetti';

const CourseCatalog = () => {
  const dispatch = useDispatch();
  const { courses, loading, pages, page, total } = useSelector((state) => state.courses);
  const { myEnrollments, loading: enrollLoading, error: enrollError, successMessage } = useSelector((state) => state.enrollments);
  const [search, setSearch] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [durationHour, setDurationHour] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [enrollingId, setEnrollingId] = useState(null);
  const [notification, setNotification] = useState(null);

  const enrolledCourseIds = new Set(myEnrollments.map(e => e.course?._id));

  useEffect(() => {
    dispatch(fetchMyEnrollments());
  }, [dispatch]);

  useEffect(() => {
    const params = { page: currentPage, limit: 9 };
    if (search) params.code = search;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;
    if (durationHour) params.durationHour = durationHour;
    dispatch(fetchAllCourses(params));
  }, [dispatch, currentPage, search, minPrice, maxPrice, durationHour]);

  useEffect(() => {
    if (successMessage) {
      setNotification({ type: 'success', msg: successMessage });
      confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });
      dispatch(clearEnrollmentStatus());
      setTimeout(() => setNotification(null), 4000);
    }
    if (enrollError) {
      setNotification({ type: 'error', msg: enrollError });
      dispatch(clearEnrollmentStatus());
      setTimeout(() => setNotification(null), 4000);
    }
  }, [successMessage, enrollError, dispatch]);

  const handleEnroll = (courseId) => {
    setEnrollingId(courseId);
    dispatch(enrollInCourse({ course: courseId })).then(() => {
      setEnrollingId(null);
      dispatch(fetchMyEnrollments());
    });
  };

  const handleSearch = (e) => { setSearch(e.target.value); setCurrentPage(1); };

  return (
    <div className="fade-in" style={styles.container}>
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.pageTitle}>Course Catalog</h1>
          <p style={styles.pageSubtitle}>{total} courses available</p>
        </div>
      </div>

      {/* Notification */}
      {notification && (
        <div style={{ ...styles.notification, ...(notification.type === 'success' ? styles.notifSuccess : styles.notifError) }}>
          {notification.type === 'success' ? <CheckCircle size={18} /> : <X size={18} />}
          <span>{notification.msg}</span>
          <button onClick={() => setNotification(null)} style={styles.notifClose}><X size={14} /></button>
        </div>
      )}

      {/* Filters */}
      <div className="glass-card" style={styles.filterBar}>
        <div style={styles.searchWrapper}>
          <Search size={18} style={styles.searchIcon} />
          <input
            type="text" placeholder="Search by course code..." value={search}
            onChange={handleSearch} className="input-field" style={styles.searchInput}
          />
        </div>
        <div style={styles.filterGroup}>
          <Filter size={16} style={{ color: '#9ca3af' }} />
          <input
            type="number" placeholder="Min $" value={minPrice}
            onChange={(e) => { setMinPrice(e.target.value); setCurrentPage(1); }}
            className="input-field" style={styles.smallInput}
          />
          <input
            type="number" placeholder="Max $" value={maxPrice}
            onChange={(e) => { setMaxPrice(e.target.value); setCurrentPage(1); }}
            className="input-field" style={styles.smallInput}
          />
          <select
            value={durationHour}
            onChange={(e) => { setDurationHour(e.target.value); setCurrentPage(1); }}
            className="input-field" style={styles.smallInput}
          >
            <option value="">All Hours</option>
            <option value="3">3 hrs</option>
            <option value="4">4 hrs</option>
            <option value="5">5 hrs</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div style={styles.loadingCenter}><div className="spinner" style={{ width: '40px', height: '40px' }}></div></div>
      ) : (
        <>
          <div style={styles.grid}>
            {courses.map((course) => {
              const enrolled = enrolledCourseIds.has(course._id);
              return (
                <div key={course._id} className="glass-card" style={styles.courseCard}>
                  <div style={styles.cardHeader}>
                    <div style={styles.cardIconWrapper}>
                      <BookOpen size={22} style={{ color: '#6366f1' }} />
                    </div>
                    {!course.isPublished && <span style={styles.draftBadge}>Draft</span>}
                  </div>
                  <h3 style={styles.cardTitle}>{course.title}</h3>
                  <p style={styles.cardDesc}>{course.description?.substring(0, 100)}...</p>
                  <div style={styles.cardMeta}>
                    <span style={styles.metaTag}><span style={styles.codeLabel}>{course.code}</span></span>
                    <span style={styles.metaTag}><Clock size={13} /> {course.durationHour}h</span>
                    <span style={{ ...styles.metaTag, color: '#10b981', fontWeight: '700' }}><DollarSign size={13} />{course.price}</span>
                  </div>
                  {enrolled ? (
                    <button disabled style={styles.enrolledBtn}>
                      <CheckCircle size={16} /> Enrolled
                    </button>
                  ) : (
                    <button
                      onClick={() => handleEnroll(course._id)}
                      disabled={enrollLoading && enrollingId === course._id}
                      className="btn btn-primary"
                      style={styles.enrollBtn}
                    >
                      {enrollLoading && enrollingId === course._id
                        ? <div className="spinner" style={{ width: '18px', height: '18px', borderWidth: '2px' }}></div>
                        : 'Enroll Now'
                      }
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {courses.length === 0 && (
            <div style={styles.emptyState}>
              <BookOpen size={50} style={{ color: '#374151', marginBottom: '12px' }} />
              <p style={{ color: '#6b7280' }}>No courses found matching your filters.</p>
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div style={styles.pagination}>
              <button onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1} className="btn btn-secondary" style={styles.pageBtn}>
                <ChevronLeft size={16} />
              </button>
              <span style={styles.pageInfo}>Page {currentPage} of {pages}</span>
              <button onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === pages} className="btn btn-secondary" style={styles.pageBtn}>
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

const styles = {
  container: { padding: '28px', maxWidth: '1200px' },
  pageHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' },
  pageTitle: { fontSize: '26px', fontFamily: 'Outfit, sans-serif', fontWeight: '700', color: '#fff' },
  pageSubtitle: { color: '#9ca3af', fontSize: '13px', marginTop: '4px' },
  filterBar: { padding: '18px 22px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '24px' },
  searchWrapper: { position: 'relative', display: 'flex', alignItems: 'center', flex: 1, minWidth: '220px' },
  searchIcon: { position: 'absolute', left: '14px', color: '#9ca3af' },
  searchInput: { paddingLeft: '42px', width: '100%' },
  filterGroup: { display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' },
  smallInput: { width: '110px', padding: '10px 12px', fontSize: '13px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' },
  courseCard: { padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px', cursor: 'default' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  cardIconWrapper: { width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(99,102,241,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  draftBadge: { padding: '4px 10px', background: 'rgba(245,158,11,0.1)', color: '#f59e0b', borderRadius: '20px', fontSize: '11px', fontWeight: '600' },
  cardTitle: { fontSize: '16px', fontWeight: '600', color: '#fff', lineHeight: 1.3 },
  cardDesc: { fontSize: '13px', color: '#9ca3af', lineHeight: 1.6, flex: 1 },
  cardMeta: { display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' },
  metaTag: { display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#9ca3af', background: 'rgba(255,255,255,0.05)', padding: '4px 8px', borderRadius: '6px' },
  codeLabel: { fontWeight: '600', color: '#a5b4fc' },
  enrolledBtn: { padding: '10px', borderRadius: '8px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', color: '#10b981', fontSize: '13px', fontWeight: '600', cursor: 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' },
  enrollBtn: { padding: '10px', borderRadius: '8px', fontSize: '13px', width: '100%', marginTop: 'auto' },
  loadingCenter: { display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '80px 0' },
  emptyState: { textAlign: 'center', padding: '60px 0' },
  pagination: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', marginTop: '32px' },
  pageBtn: { padding: '8px 12px' },
  pageInfo: { fontSize: '13px', color: '#9ca3af' },
  notification: { display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 18px', borderRadius: '10px', marginBottom: '20px', fontSize: '13px', fontWeight: '500' },
  notifSuccess: { background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)', color: '#10b981' },
  notifError: { background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#ef4444' },
  notifClose: { marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' },
};

export default CourseCatalog;
