import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Search, Calendar, Ticket, User } from 'lucide-react';
import { motion } from 'framer-motion';

const BottomNav = () => {
  const navItems = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: Search, label: 'Search', path: '/marketplace' }, // Using marketplace as search
    { icon: Calendar, label: 'Events', path: '/create-event' }, // Using create-event as Events
    { icon: Ticket, label: 'Tickets', path: '/dashboard' },
    { icon: User, label: 'Profile', path: '/login' }, // Redirect to login or profile
  ];

  return (
    <motion.div 
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.3, type: "spring", stiffness: 260, damping: 20 }}
      className="fixed bottom-0 left-0 right-0 h-[72px] bg-[rgba(13,13,18,0.95)] backdrop-blur-xl border-t border-white/10 z-40 sm:hidden flex justify-around items-center px-2 pb-safe"
    >
      {navItems.map((item, idx) => (
        <NavLink 
          key={idx} 
          to={item.path}
          className={({ isActive }) => 
            `flex flex-col items-center justify-center w-16 h-full transition-colors ${isActive ? 'text-purple' : 'text-white/35'}`
          }
        >
          {({ isActive }) => (
            <>
              <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] mt-1 font-medium">{item.label}</span>
              {isActive && <div className="w-1 h-1 bg-purple rounded-full mt-1" />}
            </>
          )}
        </NavLink>
      ))}
    </motion.div>
  );
};

export default BottomNav;
