import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const FeaturedHeroCard = ({ event }) => {
  if (!event) return null;

  return (
    <Link to={`/events/${event._id}`}>
      <motion.div
        whileHover={{ scale: 1.01 }}
        className="w-full h-[220px] rounded-2xl relative overflow-hidden shadow-lg mb-6 group cursor-pointer hover:shadow-[0_0_28px_rgba(139,92,246,0.3)] transition-all"
      >
        <img 
          src={event.image || 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800'} 
          alt={event.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800' }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[rgba(0,0,0,0.9)] via-[rgba(0,0,0,0.4)] to-transparent" />
        
        <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
          <div className="flex gap-3 items-center">
            {event.artistImage && (
              <img src={event.artistImage} alt={event.artistName} className="w-9 h-9 rounded-full border border-white/20 object-cover" />
            )}
            <div>
              <h2 className="font-display text-2xl font-bold text-white">{event.title}</h2>
              <p className="text-white/80 text-sm mt-0.5">{event.artistName || event.category} • {event.city}</p>
            </div>
          </div>
          <div className="bg-btn-gradient px-4 py-1.5 rounded-full text-white font-medium text-sm shadow-lg">
            ₹{event.price}
          </div>
        </div>
      </motion.div>
    </Link>
  );
};

export default FeaturedHeroCard;
