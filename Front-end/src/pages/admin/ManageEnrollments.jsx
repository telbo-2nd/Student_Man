import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllEnrollments, updateEnrollment, cancelEnrollment, clearEnrollmentStatus } from '../../store/slices/enrollmentSlice';
import { Pencil, Trash2, Filter, X, Check, ChevronLeft, ChevronRight } from 'lucide-react';

const STATUS_CFG = {
  active:    { color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
  completed: { color: '#6366f1', bg: 'rgba(99,102,241,0.1)' },
  cancelled: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
};

const ManageEnrollments = () => {
  const dispatch = useDispatch();
  const { enrollments, loading, error, successMessage, pages, page, total } = useSelector((state) => state.enrollments);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [editingEnr, setEditingEnr] = useState(null);
  const [form, setForm] = useState({ status: '', grade: '' });
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    const params = { page: currentPage, limit: 10 };
    if (statusFilter) params.status = statusFilter;
    dispatch(fetchAllEnrollments(params));
  }, [dispatch, currentPage, statusFilter]);

  useEffect(() => {
    if (successMessage) { setNotification({ type: 'success', msg: successMessage }); dispatch(clearEnrollmentStatus()); setEditingEnr(null); setTimeout(() => setNotification(null), 3500); }
    if (error) { setNotification({ type: 'error', msg: Array.isArray(error) ? error.join(', ') : error }); dispatch(clearEnrollmentStatus()); setTimeout(() => setNotification(null), 3500); }
  }, [successMessage, error, dispatch]);

  const openEdit = (e) => { setEditingEnr(e); setForm({ status: e.status, grade: e.grade ?? '' }); };

  const handleUpdate = (ev) => {
    ev.preventDefault();
    const data = { status: form.status };
    if (form.grade !== '') data.grade = Number(form.grade);
    dispatch(updateEnrollment({ id: editingEnr._id, updateData: data }));
  };

  const handleDelete = (id) => { if (window.confirm('Cancel this enrollment?')) dispatch(cancelEnrollment(id)); };

  const getGradeColor = (g) => g == null ? '#9ca3af' : g >= 85 ? '#10b981' : g >= 60 ? '#f59e0b' : '#ef4444';

  return (
    <div className="fade-in" style={styles.container}>
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.pageTitle}>Manage Enrollments</h1>
          <p style={styles.pageSubtitle}>{total} total enrollments</p>
        </div>
        <div style={styles.filterGroup}>
          <Filter size={16} style={{ color: '#9ca3af' }} />
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }} className="input-field" style={styles.selectFilter}>
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {notification && (
        <div style={{ ...styles.notification, ...(notification.type === 'success' ? styles.notifSuccess : styles.notifError) }}>
          {notification.type === 'success' ? <Check size={16} /> : <X size={16} />}
          <span>{notification.msg}</span>
          <button onClick={() => setNotification(null)} style={styles.notifClose}><X size={14} /></button>
        </div>
      )}

      {loading && !editingEnr ? (
        <div style={styles.loadingCenter}><div className="spinner" style={{ width: '40px', height: '40px' }}></div></div>
      ) : (
        <>
          <div className="glass-card" style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Student</th>
                  <th style={styles.th}>Course</th>
                  <th style={styles.th}>Enrolled On</th>
                  <th style={styles.th}>Grade</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {enrollments.map((enr) => {
                  const sc = STATUS_CFG[enr.status] || STATUS_CFG.active;
                  return (
                    <tr key={enr._id} style={styles.tr}>
                      <td style={styles.td}>
                        <div style={styles.studentCell}>
                          <div style={styles.avatar}>{enr.student?.firstName?.[0]}{enr.student?.lastName?.[0]}</div>
                          <div>
                            <div style={styles.studentName}>{enr.student?.firstName} {enr.student?.lastName}</div>
                            <div style={styles.studentEmail}>{enr.student?.email}</div>
                          </div>
                        </div>
                      </td>
                      <td style={styles.td}>
                        <div style={styles.courseName}>{enr.course?.title}</div>
                        <div style={styles.courseCode}>{enr.course?.code}</div>
                      </td>
                      <td style={styles.td}><span style={styles.muted}>{new Date(enr.enrollmentDate || enr.createdAt).toLocaleDateString()}</span></td>
                      <td style={styles.td}>
                        {enr.grade != null
                          ? <span style={{ fontWeight: '700', color: getGradeColor(enr.grade), fontSize: '15px' }}>{enr.grade}%</span>
                          : <span style={styles.muted}>—</span>
                        }
                      </td>
                      <td style={styles.td}>
                        <span style={{ ...styles.badge, color: sc.color, background: sc.bg }}>{enr.status}</span>
                      </td>
                      <td style={styles.td}>
                        <div style={styles.actions}>
                          <button onClick={() => openEdit(enr)} style={{ ...styles.iconBtn, color: '#6366f1' }} title="Edit"><Pencil size={15} /></button>
                          {enr.status !== 'cancelled' && (
                            <button onClick={() => handleDelete(enr._id)} style={{ ...styles.iconBtn, color: '#ef4444' }} title="Cancel"><Trash2 size={15} /></button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {enrollments.length === 0 && (
              <div style={styles.emptyState}><p>No enrollments found.</p></div>
            )}
          </div>

          {pages > 1 && (
            <div style={styles.pagination}>
              <button onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1} className="btn btn-secondary" style={styles.pageBtn}><ChevronLeft size={16} /></button>
              <span style={styles.pageInfo}>Page {currentPage} of {pages}</span>
              <button onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === pages} className="btn btn-secondary" style={styles.pageBtn}><ChevronRight size={16} /></button>
            </div>
          )}
        </>
      )}

      {/* Edit Modal */}
      {editingEnr && (
        <div style={styles.overlay} onClick={() => setEditingEnr(null)}>
          <div className="glass-card" style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>Update Enrollment</h2>
              <button onClick={() => setEditingEnr(null)} style={styles.closeBtn}><X size={20} /></button>
            </div>
            <div style={styles.modalInfo}>
              <p style={styles.muted}>{editingEnr.student?.firstName} {editingEnr.student?.lastName} — {editingEnr.course?.title}</p>
            </div>
            <form onSubmit={handleUpdate} style={styles.form}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Status</label>
                <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="input-field">
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Grade (0–100)</label>
                <input
                  type="number" min="0" max="100"
                  value={form.grade} onChange={e => setForm({ ...form, grade: e.target.value })}
                  className="input-field" placeholder="Leave blank if not graded"
                />
              </div>
              <button type="submit" disabled={loading} className="btn btn-primary" style={styles.submitBtn}>
                {loading ? <div className="spinner"></div> : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: { padding: '28px', maxWidth: '1200px' },
  pageHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' },
  pageTitle: { fontSize: '26px', fontFamily: 'Outfit, sans-serif', fontWeight: '700', color: '#fff' },
  pageSubtitle: { color: '#9ca3af', fontSize: '13px', marginTop: '4px' },
  filterGroup: { display: 'flex', alignItems: 'center', gap: '10px' },
  selectFilter: { width: '160px', padding: '10px 12px', fontSize: '13px' },
  tableWrapper: { overflow: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '14px 20px', fontSize: '12px', fontWeight: '600', color: '#6b7280', textAlign: 'left', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid rgba(255,255,255,0.06)' },
  tr: { borderBottom: '1px solid rgba(255,255,255,0.04)' },
  td: { padding: '14px 20px', fontSize: '13px', color: '#e5e7eb', verticalAlign: 'middle' },
  studentCell: { display: 'flex', alignItems: 'center', gap: '10px' },
  avatar: { width: '34px', height: '34px', borderRadius: '50%', background: 'linear-gradient(135deg,#6366f1,#a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '700', color: '#fff', flexShrink: 0 },
  studentName: { fontSize: '13px', fontWeight: '500', color: '#f3f4f6' },
  studentEmail: { fontSize: '11px', color: '#9ca3af' },
  courseName: { fontSize: '13px', fontWeight: '500', color: '#f3f4f6' },
  courseCode: { fontSize: '11px', color: '#9ca3af', marginTop: '2px' },
  muted: { color: '#9ca3af', fontSize: '13px' },
  badge: { padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600', textTransform: 'capitalize' },
  actions: { display: 'flex', gap: '6px' },
  iconBtn: { padding: '6px', background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'all 0.15s' },
  emptyState: { textAlign: 'center', padding: '40px', color: '#6b7280' },
  loadingCenter: { display: 'flex', justifyContent: 'center', padding: '80px 0' },
  pagination: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', marginTop: '20px' },
  pageBtn: { padding: '8px 12px' },
  pageInfo: { fontSize: '13px', color: '#9ca3af' },
  notification: { display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 18px', borderRadius: '10px', marginBottom: '20px', fontSize: '13px', fontWeight: '500' },
  notifSuccess: { background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)', color: '#10b981' },
  notifError: { background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#ef4444' },
  notifClose: { marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: '20px' },
  modal: { width: '100%', maxWidth: '440px', padding: '32px' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  modalTitle: { fontSize: '20px', fontFamily: 'Outfit, sans-serif', fontWeight: '700', color: '#fff' },
  modalInfo: { marginBottom: '20px' },
  closeBtn: { background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', color: '#e5e7eb', fontWeight: '500' },
  submitBtn: { width: '100%', marginTop: '8px' },
};

export default ManageEnrollments;
