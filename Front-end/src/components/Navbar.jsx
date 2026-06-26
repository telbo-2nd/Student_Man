import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { logout } from '../store/slices/authSlice';
import { LogOut, User, Shield, GraduationCap, Menu } from 'lucide-react';

const Navbar = ({ onToggleSidebar }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAdmin } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <nav className="glass-nav" style={styles.nav}>
      <div style={styles.logoSection}>
        <button className="btn-menu" onClick={onToggleSidebar} style={styles.menuBtn}>
          <Menu size={20} />
        </button>
        <Link to={isAdmin ? "/admin" : "/"} style={styles.brand}>
          <GraduationCap size={28} style={styles.brandIcon} />
          <span>EduManage</span>
        </Link>
      </div>

      <div style={styles.userSection}>
        <div style={styles.userInfo}>
          {isAdmin ? (
            <div style={styles.roleBadge}>
              <Shield size={14} />
              <span>Administrator</span>
            </div>
          ) : (
            <div style={styles.studentInfo}>
              <span style={styles.userName}>{user ? `${user.firstName} ${user.lastName}` : 'Loading...'}</span>
              <span style={styles.userEmail}>{user?.email}</span>
            </div>
          )}
        </div>

        <button onClick={handleLogout} className="btn-logout" style={styles.logoutBtn} title="Logout">
          <LogOut size={18} />
          <span style={styles.logoutText}>Logout</span>
        </button>
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    height: '70px',
    padding: '0 24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: 'rgba(9, 11, 23, 0.8)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
    backdropFilter: 'blur(12px)',
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  logoSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  menuBtn: {
    background: 'none',
    border: 'none',
    color: '#fff',
    cursor: 'pointer',
    padding: '6px',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontSize: '20px',
    fontWeight: '700',
    color: '#fff',
    fontFamily: 'Outfit, sans-serif',
  },
  brandIcon: {
    color: '#6366f1',
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
  },
  userInfo: {
    textAlign: 'right',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  roleBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 12px',
    background: 'rgba(99, 102, 241, 0.15)',
    border: '1px solid rgba(99, 102, 241, 0.3)',
    borderRadius: '20px',
    color: '#a855f7',
    fontSize: '12px',
    fontWeight: '600',
  },
  studentInfo: {
    display: 'flex',
    flexDirection: 'column',
  },
  userName: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#f3f4f6',
  },
  userEmail: {
    fontSize: '11px',
    color: '#9ca3af',
  },
  logoutBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 16px',
    background: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    borderRadius: '8px',
    color: '#ef4444',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '500',
    transition: 'all 0.2s',
  },
  logoutText: {
    '@media (max-width: 576px)': {
      display: 'none',
    }
  }
};

export default Navbar;
