import React from 'react';

const categories = ['All', 'Music', 'Sports', 'Comedy', 'Tech', 'Food', 'Art', 'Movies', 'Dance', 'Drama', 'Live', 'Local', 'NGO', 'Government'];

const CategoryPills = ({ active, onChange }) => {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar">
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onChange(cat)}
          className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
            active === cat
              ? 'bg-purple text-white shadow-lg'
              : 'bg-transparent border border-white/20 text-white/70 hover:bg-white/5'
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
};

export default CategoryPills;
