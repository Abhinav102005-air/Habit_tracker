import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  CheckSquare,
  BarChart3,
  Calendar,
  Settings,
  Zap,
  LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/habits',    icon: CheckSquare,    label: 'My Habits'  },
  { to: '/analytics', icon: BarChart3,      label: 'Analytics'  },
  { to: '/calendar',  icon: Calendar,       label: 'Calendar'   },
  { to: '/settings',  icon: Settings,       label: 'Settings'   },
];

export default function Sidebar({ collapsed, setCollapsed }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
      toast.success('Logged out successfully');
    } catch {
      toast.error('Failed to logout');
    }
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="flex flex-col overflow-hidden relative z-20"
      style={{
        background: '#111111',
        minHeight: '100vh',
        flexShrink: 0,
        boxShadow: '4px 0 24px rgba(0,0,0,0.22)'
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center gap-3 px-4 py-5"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}
      >
        <motion.div
          whileHover={{ rotate: 15, scale: 1.08 }}
          transition={{ type: 'spring', stiffness: 300 }}
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: '#ffffff', boxShadow: '0 2px 8px rgba(0,0,0,0.25)' }}
        >
          <Zap size={18} color="#111111" fill="#111111" />
        </motion.div>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="font-extrabold text-white text-lg tracking-tight"
          >
            HabitFlow
          </motion.span>
        )}
        <button
          id="sidebar-toggle"
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto flex-shrink-0 transition-all duration-200 rounded-lg p-1"
          style={{ color: 'rgba(255,255,255,0.3)' }}
          onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.8)'}
          onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.3)'}
        >
          <motion.div animate={{ rotate: collapsed ? 0 : 180 }} transition={{ duration: 0.3 }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </motion.div>
        </button>
      </div>

      {/* Section label */}
      {!collapsed && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="px-5 pt-5 pb-1 text-xs font-bold uppercase tracking-widest"
          style={{ color: 'rgba(255,255,255,0.2)' }}
        >
          Menu
        </motion.p>
      )}

      {/* Nav Items */}
      <nav className="flex-1 py-2 px-2.5 flex flex-col gap-0.5">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} id={`nav-${label.toLowerCase().replace(' ', '-')}`}>
            {({ isActive }) => (
              <motion.div
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200 relative group"
                style={{
                  background: isActive
                    ? 'rgba(255,255,255,0.10)'
                    : 'transparent',
                  color: isActive ? '#ffffff' : 'rgba(255,255,255,0.45)',
                  borderLeft: isActive ? '3px solid #ffffff' : '3px solid transparent'
                }}
                onMouseEnter={e => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                    e.currentTarget.style.color = 'rgba(255,255,255,0.85)';
                  }
                }}
                onMouseLeave={e => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'rgba(255,255,255,0.45)';
                  }
                }}
              >
                <Icon size={19} className="flex-shrink-0" />
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-sm font-semibold whitespace-nowrap"
                  >
                    {label}
                  </motion.span>
                )}
                {isActive && !collapsed && (
                  <motion.div
                    layoutId="active-pill"
                    className="ml-auto w-1.5 h-1.5 rounded-full flex-shrink-0"
                    style={{ background: '#ffffff' }}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
              </motion.div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User / Logout footer */}
      <div className="px-2.5 py-4" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <motion.button
          id="logout-btn"
          whileHover={{ x: 2 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200"
          style={{ color: 'rgba(255,255,255,0.35)' }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
            e.currentTarget.style.color = 'rgba(255,255,255,0.9)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = 'rgba(255,255,255,0.35)';
          }}
        >
          <LogOut size={19} className="flex-shrink-0" />
          {!collapsed && (
            <span className="text-sm font-semibold">Logout</span>
          )}
        </motion.button>
      </div>
    </motion.aside>
  );
}
