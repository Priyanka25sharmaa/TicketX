import React, { useContext, useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Ticket, Bell, LogOut, User, Globe } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useTranslation } from '../context/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';

const NAV_LINKS = [
  { label: 'Explore', path: '/#events-section', scrollTo: 'events-section' },
  { label: 'Resale', path: '/marketplace' },
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Host', path: '/create-event' },
  { label: 'Validate', path: '/validate' },
];

const notifications = [
  { id: 1, title: '🎟 Your ticket is confirmed!', desc: 'Blockchain verification complete.', time: 'Just now', unread: true },
  { id: 2, title: '📈 Price alert', desc: 'Demand surged on your saved event.', time: '1h ago', unread: true },
  { id: 3, title: '✅ Transfer complete', desc: 'Ticket successfully transferred.', time: '2h ago', unread: false },
];

const Navbar = () => {
  const { user } = useContext(AuthContext);
  const { lang, toggleLang, t } = useTranslation();
  const location = useLocation();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifications(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleNavClick = (link) => {
    if (link.scrollTo) {
      const el = document.getElementById(link.scrollTo);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      else window.location.href = '/#' + link.scrollTo;
    }
  };

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[rgba(10,10,15,0.95)] backdrop-blur-xl border-b border-white/8 shadow-[0_4px_30px_rgba(0,0,0,0.5)]'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center shadow-[0_0_15px_rgba(139,92,246,0.5)] group-hover:shadow-[0_0_25px_rgba(139,92,246,0.7)] transition-shadow">
            <Ticket size={16} className="text-white" />
          </div>
          <span className="font-display text-lg font-bold text-white">TicketX</span>
        </Link>

        {/* Center Nav Links */}
        <div className="hidden md:flex items-center gap-1 bg-white/5 border border-white/10 rounded-full px-2 py-1.5 backdrop-blur-sm">
          {NAV_LINKS.map(link => {
            const isActive = location.pathname === link.path || (link.path === '/marketplace' && location.pathname === '/marketplace');
            return link.scrollTo ? (
              <button
                key={link.label}
                onClick={() => handleNavClick(link)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  isActive ? 'bg-white/15 text-white' : 'text-white/60 hover:text-white hover:bg-white/8'
                }`}
              >
                {link.label}
              </button>
            ) : (
              <Link
                key={link.label}
                to={link.path}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  location.pathname === link.path
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-[0_0_12px_rgba(139,92,246,0.4)]'
                    : 'text-white/60 hover:text-white hover:bg-white/8'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Language Toggle */}
          <button
            onClick={toggleLang}
            className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition text-xs font-bold"
            title={lang === 'en' ? 'Switch to Hindi' : 'Switch to English'}
          >
            {lang === 'en' ? 'हि' : 'EN'}
          </button>
          {user ? (
            <>
              {/* Bell */}
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => { setShowNotifications(s => !s); setShowProfile(false); }}
                  className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition relative"
                >
                  <Bell size={16} />
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-pink-500 rounded-full animate-pulse" />
                </button>
                <AnimatePresence>
                  {showNotifications && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      className="absolute top-full right-0 mt-3 w-80 bg-[rgba(13,13,20,0.98)] border border-white/10 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl"
                    >
                      <div className="p-4 border-b border-white/8 flex justify-between items-center">
                        <h3 className="text-white font-semibold text-sm">Notifications</h3>
                        <span className="text-xs text-purple-400 cursor-pointer hover:underline">Mark all read</span>
                      </div>
                      <div className="divide-y divide-white/5">
                        {notifications.map(n => (
                          <div key={n.id} className={`p-4 hover:bg-white/4 transition cursor-pointer flex gap-3 ${n.unread ? 'bg-purple-500/5' : ''}`}>
                            <div className="flex-1">
                              <p className="text-sm text-white font-medium">{n.title}</p>
                              <p className="text-xs text-white/45 mt-0.5">{n.desc}</p>
                              <p className="text-[10px] text-purple-400 mt-1">{n.time}</p>
                            </div>
                            {n.unread && <div className="w-2 h-2 rounded-full bg-purple-500 mt-1.5 flex-shrink-0" />}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Profile Avatar */}
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => { setShowProfile(s => !s); setShowNotifications(false); }}
                  className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white font-bold text-sm shadow-[0_0_10px_rgba(139,92,246,0.4)] hover:shadow-[0_0_20px_rgba(139,92,246,0.6)] transition-shadow border-2 border-white/10"
                >
                  {user.name?.charAt(0).toUpperCase()}
                </button>
                <AnimatePresence>
                  {showProfile && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      className="absolute top-full right-0 mt-3 w-56 bg-[rgba(13,13,20,0.98)] border border-white/10 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl"
                    >
                      <div className="p-4 border-b border-white/8">
                        <p className="text-white font-semibold text-sm">{user.name}</p>
                        <p className="text-white/40 text-xs mt-0.5">{user.email}</p>
                      </div>
                      <div className="p-2">
                        <Link to="/dashboard" className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition text-white/70 hover:text-white text-sm">
                          <User size={15} /> My Dashboard
                        </Link>
                        <Link to="/create-event" className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition text-white/70 hover:text-white text-sm">
                          <Ticket size={15} /> Host an Event
                        </Link>
                        <button
                          onClick={() => { localStorage.removeItem('txToken'); window.location.href = '/login'; }}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-red-500/10 transition text-red-400 text-sm mt-1"
                        >
                          <LogOut size={15} /> Logout
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="px-4 py-2 rounded-full text-sm text-white/70 hover:text-white transition">Login</Link>
              <Link to="/signup" className="px-5 py-2 rounded-full text-sm font-semibold text-white transition"
                style={{ background: 'linear-gradient(135deg, #7C3AED, #DB2777)', boxShadow: '0 0 15px rgba(139,92,246,0.35)' }}
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;
