import React from 'react';
import { motion } from 'framer-motion';
import { Flame, TrendingUp, Check } from 'lucide-react';

const DemandBadge = ({ level, seatsLeft }) => {
  let config = { icon: Check, color: 'text-green-500', bg: 'bg-green-500/20', text: 'Available', border: 'border-green-500/30' };
  
  if (level === 'High') {
    config = { icon: Flame, color: 'text-red-500', bg: 'bg-red-500/20', text: 'High Demand', border: 'border-red-500/30' };
  } else if (level === 'Medium') {
    config = { icon: TrendingUp, color: 'text-amber-500', bg: 'bg-amber-500/20', text: 'Selling Fast', border: 'border-amber-500/30' };
  }

  const Icon = config.icon;

  return (
    <motion.div 
      initial={{ scale: 0.7, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", bounce: 0.5 }}
      className="flex items-center gap-3 mt-4"
    >
      <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border ${config.bg} ${config.border} ${config.color}`}>
        <Icon size={14} />
        <span className="text-xs font-semibold">{config.text}</span>
      </div>
      {seatsLeft !== undefined && (
        <span className="text-sm text-white/50 font-medium">Only {seatsLeft} seats left</span>
      )}
    </motion.div>
  );
};

export default DemandBadge;
