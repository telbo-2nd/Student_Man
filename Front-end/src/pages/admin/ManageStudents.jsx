import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllStudents, updateStudentProfile, clearStudentStatus } from '../../store/slices/studentSlice';
import { Search, Pencil, Users, X, Check, ChevronLeft, ChevronRight } from 'lucide-react';

const STATUS_COLORS = { active: { color: '#10b981', bg: 'rgba(16,185,129,0.1)' }, suspended: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' }, graduated: { color: '#6366f1', bg: 'rgba(99,102,241,0.1)' } };
const PAGE_SIZE = 10;

const ManageStudents = () => {
  const dispatch = useDispatch();
  const { students, loading, error, successMessage } = useSelector((state) => state.students);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [editingStudent, setEditingStudent] = useState(null);
  const [form, setForm] = useState({});
  const [notification, setNotification] = useState(null);

  useEffect(() => { dispatch(fetchAllStudents()); }, [dispatch]);

  useEffect(() => {
    if (successMessage) { setNotification({ type: 'success', msg: successMessage }); dispatch(clearStudentStatus()); setEditingStudent(null); setTimeout(() => setNotification(null), 3500); }
    if (error) { setNotification({ type: 'error', msg: error }); dispatch(clearStudentStatus()); setTimeout(() => setNotification(null), 3500); }
  }, [successMessage, error, dispatch]);

  const filtered = students.filter(s =>
    (s.email?.toLowerCase().includes(search.toLowerCase())) ||
    (s.firstName?.toLowerCase().includes(search.toLowerCase())) ||
    (s.lastName?.toLowerCase().includes(search.toLowerCase()))
  );
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const openEdit = (s) => { setEditingStudent(s); setForm({ firstName: s.firstName, lastName: s.lastName, phone: s.phone, status: s.status }); };
  const handleUpdate = (e) => { e.preventDefault(); dispatch(updateStudentProfile({ id: editingStudent._id, studentData: form })); };

  return (
    <div className="fade-in" style={styles.container}>
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.pageTitle}>Manage Students</h1>
          <p style={styles.pageSubtitle}>{students.length} registered students</p>
        </div>
      </div>

      {notification && (
        <div style={{ ...styles.notification, ...(notification.type === 'success' ? styles.notifSuccess : styles.notifError) }}>
          {notification.type === 'success' ? <Check size={16} /> : <X size={16} />}
          <span>{notification.msg}</span>
          <button onClick={() => setNotification(null)} style={styles.notifClose}><X size={14} /></button>
        </div>
      )}

      {/* Search */}
      <div style={styles.searchWrapper}>
        <Search size={18} style={styles.searchIcon} />
        <input type="text" placeholder="Search by name or email..." value={search}
          onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
          className="input-field" style={styles.searchInput}
        />
      </div>

      {loading ? (
        <div style={styles.loadingCenter}><div className="spinner" style={{ width: '40px', height: '40px' }}></div></div>
      ) : (
        <>
          <div className="glass-card" style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Student</th>
                  <th style={styles.th}>Phone</th>
                  <th style={styles.th}>Verified</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Joined</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((s) => {
                  const sc = STATUS_COLORS[s.status] || STATUS_COLORS.active;
                  return (
                    <tr key={s._id} style={styles.tr}>
                      <td style={styles.td}>
                        <div style={styles.studentCell}>
                          <div style={styles.avatar}>{s.firstName?.[0]}{s.lastName?.[0]}</div>
                          <div>
                            <div style={styles.studentName}>{s.firstName} {s.lastName}</div>
                            <div style={styles.studentEmail}>{s.email}</div>
                          </div>
                        </div>
                      </td>
                      <td style={styles.td}><span style={styles.muted}>{s.phone}</span></td>
                      <td style={styles.td}>
                        <span style={{ color: s.isVerified ? '#10b981' : '#ef4444', fontWeight: '600', fontSize: '12px' }}>
                          {s.isVerified ? '✓ Yes' : '✗ No'}
                        </span>
                      </td>
                      <td style={styles.td}>
                        <span style={{ ...styles.badge, color: sc.color, background: sc.bg }}>{s.status}</span>
                      </td>
                      <td style={styles.td}><span style={styles.muted}>{new Date(s.createdAt).toLocaleDateString()}</span></td>
                      <td style={styles.td}>
                        <button onClick={() => openEdit(s)} style={{ ...styles.iconBtn, color: '#6366f1' }} title="Edit"><Pencil size={15} /></button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {paginated.length === 0 && (
              <div style={styles.emptyState}><Users size={40} style={{ color: '#374151', marginBottom: '10px' }} /><p>No students found.</p></div>
            )}
          </div>
          {totalPages > 1 && (
            <div style={styles.pagination}>
              <button onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1} className="btn btn-secondary" style={styles.pageBtn}><ChevronLeft size={16} /></button>
              <span style={styles.pageInfo}>Page {currentPage} of {totalPages}</span>
              <button onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === totalPages} className="btn btn-secondary" style={styles.pageBtn}><ChevronRight size={16} /></button>
            </div>
          )}
        </>
      )}

      {/* Edit Modal */}
      {editingStudent && (
        <div style={styles.overlay} onClick={() => setEditingStudent(null)}>
          <div className="glass-card" style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>Edit Student</h2>
              <button onClick={() => setEditingStudent(null)} style={styles.closeBtn}><X size={20} /></button>
            </div>
            <form onSubmit={handleUpdate} style={styles.form}>
              <div style={styles.row}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>First Name</label>
                  <input type="text" value={form.firstName || ''} onChange={e => setForm({ ...form, firstName: e.target.value })} className="input-field" />
                </div>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Last Name</label>
                  <input type="text" value={form.lastName || ''} onChange={e => setForm({ ...form, lastName: e.target.value })} className="input-field" />
                </div>
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Phone</label>
                <input type="tel" value={form.phone || ''} onChange={e => setForm({ ...form, phone: e.target.value })} className="input-field" />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Status</label>
                <select value={form.status || 'active'} onChange={e => setForm({ ...form, status: e.target.value })} className="input-field">
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                  <option value="graduated">Graduated</option>
                </select>
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>New Password (optional)</label>
                <input type="password" placeholder="Leave blank to keep current" onChange={e => setForm({ ...form, password: e.target.value })} className="input-field" />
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
  pageHeader: { marginBottom: '24px' },
  pageTitle: { fontSize: '26px', fontFamily: 'Outfit, sans-serif', fontWeight: '700', color: '#fff' },
  pageSubtitle: { color: '#9ca3af', fontSize: '13px', marginTop: '4px' },
  searchWrapper: { position: 'relative', display: 'flex', alignItems: 'center', maxWidth: '400px', marginBottom: '20px' },
  searchIcon: { position: 'absolute', left: '14px', color: '#9ca3af' },
  searchInput: { paddingLeft: '42px', width: '100%' },
  tableWrapper: { overflow: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '14px 20px', fontSize: '12px', fontWeight: '600', color: '#6b7280', textAlign: 'left', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid rgba(255,255,255,0.06)' },
  tr: { borderBottom: '1px solid rgba(255,255,255,0.04)' },
  td: { padding: '14px 20px', fontSize: '13px', color: '#e5e7eb', verticalAlign: 'middle' },
  studentCell: { display: 'flex', alignItems: 'center', gap: '12px' },
  avatar: { width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg,#6366f1,#a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: '700', color: '#fff', flexShrink: 0 },
  studentName: { fontSize: '13px', fontWeight: '500', color: '#f3f4f6' },
  studentEmail: { fontSize: '11px', color: '#9ca3af', marginTop: '2px' },
  muted: { color: '#9ca3af', fontSize: '13px' },
  badge: { padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600', textTransform: 'capitalize' },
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
  modal: { width: '100%', maxWidth: '500px', padding: '32px', maxHeight: '90vh', overflowY: 'auto' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  modalTitle: { fontSize: '20px', fontFamily: 'Outfit, sans-serif', fontWeight: '700', color: '#fff' },
  closeBtn: { background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  row: { display: 'flex', gap: '16px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 },
  label: { fontSize: '13px', color: '#e5e7eb', fontWeight: '500' },
  submitBtn: { width: '100%', marginTop: '8px' },
};

export default ManageStudents;
