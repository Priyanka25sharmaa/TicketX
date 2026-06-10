import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Flame, Snowflake, Zap } from 'lucide-react';

const DemandBadge = ({ level }) => {
  if (!level) return null;
  const cfg = {
    High:   { icon: Flame,     color: 'from-orange-500 to-pink-500',  text: 'HIGH DEMAND',   bg: 'rgba(249,115,22,0.15)', border: 'rgba(249,115,22,0.4)' },
    Medium: { icon: Zap,       color: 'from-yellow-400 to-amber-500', text: 'MEDIUM DEMAND', bg: 'rgba(234,179,8,0.15)',  border: 'rgba(234,179,8,0.4)'  },
    Low:    { icon: Snowflake, color: 'from-blue-400 to-cyan-400',    text: 'LOW DEMAND',    bg: 'rgba(96,165,250,0.15)', border: 'rgba(96,165,250,0.4)' },
  };
  const c = cfg[level] || cfg.Low;
  return (
    <div
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold text-white"
      style={{ background: c.bg, border: `1px solid ${c.border}`, backdropFilter: 'blur(8px)' }}
    >
      <c.icon size={10} />
      {c.text}
    </div>
  );
};

const EventCard = ({ event }) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
    setTilt({ x, y });
  };

  return (
    <Link to={`/events/${event._id}`} className="block group" style={{ perspective: '1000px' }}>
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTilt({ x: 0, y: 0 })}
        whileTap={{ scale: 0.98 }}
        style={{
          rotateX: tilt.y,
          rotateY: tilt.x,
          transformStyle: 'preserve-3d',
          boxShadow: tilt.x !== 0
            ? `${tilt.x * 1.5}px ${tilt.y * 1.5}px 30px rgba(0,0,0,0.6), 0 0 40px rgba(139,92,246,0.1)`
            : '0 4px 24px rgba(0,0,0,0.5)',
        }}
        className="relative h-72 rounded-2xl overflow-hidden cursor-pointer"
      >
        {/* Full-bleed background image */}
        <motion.img
          src={event.image || 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800'}
          alt={event.title}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800'; }}
        />

        {/* Dark gradient overlay (bottom heavy like reference) */}
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.5) 45%, rgba(0,0,0,0.1) 100%)' }} />

        {/* Top badges row */}
        <div className="absolute top-3 left-3 right-3 flex justify-between items-start">
          {/* Category pill */}
          <span className="text-[10px] font-bold text-white/80 uppercase tracking-widest"
            style={{ textShadow: '0 1px 4px rgba(0,0,0,0.8)' }}>
            {event.category}
          </span>
          {/* Demand badge */}
          <DemandBadge level={event.demandLevel} />
        </div>

        {/* Bottom content */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          {/* Title */}
          <h3 className="font-display font-bold text-xl text-white leading-tight mb-2 group-hover:text-purple-200 transition-colors"
            style={{ textShadow: '0 2px 8px rgba(0,0,0,0.8)' }}>
            {event.title}
          </h3>

          {/* Date + Location row */}
          <div className="flex items-center gap-3 mb-3">
            <div className="flex items-center gap-1.5 text-white/65 text-xs">
              <Calendar size={11} />
              <span>{event.date ? new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}</span>
            </div>
            <div className="flex items-center gap-1.5 text-white/65 text-xs">
              <MapPin size={11} />
              <span>{event.city || '—'}</span>
            </div>
          </div>

          {/* Price + Seats row */}
          <div className="flex items-end justify-between">
            <div>
              <span className="text-white/45 text-xs">from </span>
              <span className="font-bold text-white text-lg">₹{event.price?.toLocaleString('en-IN')}</span>
            </div>
            <span className="text-white/40 text-xs">
              {event.availableSeats != null ? `${event.availableSeats} left` : ''}
            </span>
          </div>
        </div>

        {/* Hover glow border */}
        <div className="absolute inset-0 rounded-2xl border border-white/0 group-hover:border-purple-500/40 transition-colors duration-300 pointer-events-none" />
      </motion.div>
    </Link>
  );
};

export default EventCard;
