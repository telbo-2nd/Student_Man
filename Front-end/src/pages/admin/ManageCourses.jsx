import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllCourses, createCourse, updateCourse, deleteCourse, clearCourseStatus } from '../../store/slices/courseSlice';
import { Plus, Pencil, Trash2, BookOpen, X, Check, Eye, EyeOff, ChevronLeft, ChevronRight } from 'lucide-react';

const EMPTY_FORM = { title: '', code: '', description: '', durationHour: 3, price: '', isPublished: true };

const ManageCourses = () => {
  const dispatch = useDispatch();
  const { courses, loading, error, successMessage, pages, page, total } = useSelector((state) => state.courses);
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [currentPage, setCurrentPage] = useState(1);
  const [notification, setNotification] = useState(null);

  useEffect(() => { dispatch(fetchAllCourses({ page: currentPage, limit: 10 })); }, [dispatch, currentPage]);

  useEffect(() => {
    if (successMessage) { setNotification({ type: 'success', msg: successMessage }); dispatch(clearCourseStatus()); setShowModal(false); setTimeout(() => setNotification(null), 3500); }
    if (error) { setNotification({ type: 'error', msg: Array.isArray(error) ? error.join(', ') : error }); dispatch(clearCourseStatus()); setTimeout(() => setNotification(null), 3500); }
  }, [successMessage, error, dispatch]);

  const openCreate = () => { setForm(EMPTY_FORM); setEditingCourse(null); setShowModal(true); };
  const openEdit = (c) => { setForm({ title: c.title, code: c.code, description: c.description, durationHour: c.durationHour, price: c.price, isPublished: c.isPublished }); setEditingCourse(c); setShowModal(true); };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = { ...form, price: Number(form.price), durationHour: Number(form.durationHour) };
    if (editingCourse) dispatch(updateCourse({ id: editingCourse._id, courseData: data }));
    else dispatch(createCourse(data));
  };

  const handleDelete = (id) => { if (window.confirm('Delete this course?')) dispatch(deleteCourse(id)); };
  const handleTogglePublish = (c) => dispatch(updateCourse({ id: c._id, courseData: { isPublished: !c.isPublished } }));

  return (
    <div className="fade-in" style={styles.container}>
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.pageTitle}>Manage Courses</h1>
          <p style={styles.pageSubtitle}>{total} total courses</p>
        </div>
        <button onClick={openCreate} className="btn btn-primary" style={styles.addBtn}><Plus size={16} /> Add Course</button>
      </div>

      {notification && (
        <div style={{ ...styles.notification, ...(notification.type === 'success' ? styles.notifSuccess : styles.notifError) }}>
          {notification.type === 'success' ? <Check size={16} /> : <X size={16} />}
          <span>{notification.msg}</span>
          <button onClick={() => setNotification(null)} style={styles.notifClose}><X size={14} /></button>
        </div>
      )}

      {loading && !showModal ? (
        <div style={styles.loadingCenter}><div className="spinner" style={{ width: '40px', height: '40px' }}></div></div>
      ) : (
        <>
          <div className="glass-card" style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.thead}>
                  <th style={styles.th}>Title</th>
                  <th style={styles.th}>Code</th>
                  <th style={styles.th}>Price</th>
                  <th style={styles.th}>Duration</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c._id} style={styles.tr}>
                    <td style={styles.td}>
                      <div style={styles.courseCell}>
                        <div style={styles.courseIcon}><BookOpen size={14} /></div>
                        <span style={styles.courseName}>{c.title}</span>
                      </div>
                    </td>
                    <td style={styles.td}><span style={styles.codeTag}>{c.code}</span></td>
                    <td style={styles.td}><span style={styles.priceTag}>${c.price}</span></td>
                    <td style={styles.td}><span style={styles.muted}>{c.durationHour}h</span></td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, ...(c.isPublished ? styles.publishedBadge : styles.draftBadge) }}>
                        {c.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <div style={styles.actions}>
                        <button onClick={() => handleTogglePublish(c)} style={styles.iconBtn} title={c.isPublished ? 'Unpublish' : 'Publish'}>
                          {c.isPublished ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                        <button onClick={() => openEdit(c)} style={{ ...styles.iconBtn, color: '#6366f1' }} title="Edit"><Pencil size={15} /></button>
                        <button onClick={() => handleDelete(c._id)} style={{ ...styles.iconBtn, color: '#ef4444' }} title="Delete"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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

      {/* Modal */}
      {showModal && (
        <div style={styles.overlay} onClick={() => setShowModal(false)}>
          <div className="glass-card" style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>{editingCourse ? 'Edit Course' : 'Create Course'}</h2>
              <button onClick={() => setShowModal(false)} style={styles.closeBtn}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.row}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Title *</label>
                  <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="input-field" required />
                </div>
                {!editingCourse && (
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Code *</label>
                    <input type="text" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} className="input-field" required />
                  </div>
                )}
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Description *</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="input-field" style={styles.textarea} required />
              </div>
              <div style={styles.row}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Price ($) *</label>
                  <input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} className="input-field" required />
                </div>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Duration</label>
                  <select value={form.durationHour} onChange={e => setForm({ ...form, durationHour: Number(e.target.value) })} className="input-field">
                    <option value={3}>3 hours</option>
                    <option value={4}>4 hours</option>
                    <option value={5}>5 hours</option>
                  </select>
                </div>
              </div>
              <label style={styles.checkLabel}>
                <input type="checkbox" checked={form.isPublished} onChange={e => setForm({ ...form, isPublished: e.target.checked })} style={{ marginRight: '8px' }} />
                Published (visible to students)
              </label>
              <button type="submit" disabled={loading} className="btn btn-primary" style={styles.submitBtn}>
                {loading ? <div className="spinner"></div> : editingCourse ? 'Save Changes' : 'Create Course'}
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
  addBtn: { display: 'flex', alignItems: 'center', gap: '8px' },
  tableWrapper: { overflow: 'auto', padding: '0' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { borderBottom: '1px solid rgba(255,255,255,0.06)' },
  th: { padding: '14px 20px', fontSize: '12px', fontWeight: '600', color: '#6b7280', textAlign: 'left', textTransform: 'uppercase', letterSpacing: '0.05em' },
  tr: { borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.15s' },
  td: { padding: '14px 20px', fontSize: '13px', color: '#e5e7eb', verticalAlign: 'middle' },
  courseCell: { display: 'flex', alignItems: 'center', gap: '10px' },
  courseIcon: { width: '30px', height: '30px', borderRadius: '8px', background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1', flexShrink: 0 },
  courseName: { fontWeight: '500', color: '#f3f4f6' },
  codeTag: { padding: '3px 8px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', fontFamily: 'monospace', fontSize: '12px', color: '#a5b4fc' },
  priceTag: { fontWeight: '600', color: '#10b981' },
  muted: { color: '#9ca3af' },
  badge: { padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600' },
  publishedBadge: { background: 'rgba(16,185,129,0.1)', color: '#10b981' },
  draftBadge: { background: 'rgba(245,158,11,0.1)', color: '#f59e0b' },
  actions: { display: 'flex', gap: '6px' },
  iconBtn: { padding: '6px', background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: '6px', cursor: 'pointer', color: '#9ca3af', display: 'flex', alignItems: 'center', transition: 'all 0.15s' },
  loadingCenter: { display: 'flex', justifyContent: 'center', padding: '80px 0' },
  pagination: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', marginTop: '24px' },
  pageBtn: { padding: '8px 12px' },
  pageInfo: { fontSize: '13px', color: '#9ca3af' },
  notification: { display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 18px', borderRadius: '10px', marginBottom: '20px', fontSize: '13px', fontWeight: '500' },
  notifSuccess: { background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)', color: '#10b981' },
  notifError: { background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#ef4444' },
  notifClose: { marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: '20px' },
  modal: { width: '100%', maxWidth: '580px', padding: '32px', maxHeight: '90vh', overflowY: 'auto' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  modalTitle: { fontSize: '20px', fontFamily: 'Outfit, sans-serif', fontWeight: '700', color: '#fff' },
  closeBtn: { background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', padding: '4px' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  row: { display: 'flex', gap: '16px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 },
  label: { fontSize: '13px', color: '#e5e7eb', fontWeight: '500' },
  textarea: { height: '100px', resize: 'vertical', paddingLeft: '16px' },
  checkLabel: { display: 'flex', alignItems: 'center', fontSize: '13px', color: '#e5e7eb', cursor: 'pointer' },
  submitBtn: { width: '100%', marginTop: '8px' },
};

export default ManageCourses;
