import React from 'react';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  FileSpreadsheet, 
  Search, 
  GraduationCap, 
  UserCog 
} from 'lucide-react';

const Sidebar = ({ isOpen }) => {
  const { isAdmin } = useSelector((state) => state.auth);

  const adminLinks = [
    { to: '/admin', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { to: '/admin/courses', label: 'Manage Courses', icon: <BookOpen size={18} /> },
    { to: '/admin/students', label: 'Manage Students', icon: <Users size={18} /> },
    { to: '/admin/enrollments', label: 'Manage Enrollments', icon: <FileSpreadsheet size={18} /> },
  ];

  const studentLinks = [
    { to: '/', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { to: '/courses', label: 'Course Catalog', icon: <Search size={18} /> },
    { to: '/my-enrollments', label: 'My Enrollments', icon: <GraduationCap size={18} /> },
    { to: '/profile', label: 'My Profile', icon: <UserCog size={18} /> },
  ];

  const links = isAdmin ? adminLinks : studentLinks;

  return (
    <aside style={{ ...styles.sidebar, width: isOpen ? '260px' : '0', padding: isOpen ? '16px' : '0', opacity: isOpen ? 1 : 0 }}>
      <div style={styles.menuContainer}>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/' || link.to === '/admin'}
            style={({ isActive }) => ({
              ...styles.link,
              backgroundColor: isActive ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
              borderColor: isActive ? '#6366f1' : 'transparent',
              color: isActive ? '#fff' : '#9ca3af',
            })}
          >
            <span style={styles.icon}>{link.icon}</span>
            <span style={styles.label}>{link.label}</span>
          </NavLink>
        ))}
      </div>
    </aside>
  );
};

const styles = {
  sidebar: {
    height: 'calc(100vh - 70px)',
    background: 'rgba(9, 11, 23, 0.75)',
    borderRight: '1px solid rgba(255, 255, 255, 0.08)',
    backdropFilter: 'blur(12px)',
    position: 'fixed',
    top: '70px',
    left: 0,
    bottom: 0,
    zIndex: 90,
    overflowY: 'auto',
    transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1), padding 0.3s, opacity 0.2s',
  },
  menuContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  link: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 16px',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'all 0.2s',
    borderLeft: '3px solid transparent',
  },
  icon: {
    display: 'flex',
    alignItems: 'center',
  },
  label: {
    whiteSpace: 'nowrap',
  }
};

export default Sidebar;
