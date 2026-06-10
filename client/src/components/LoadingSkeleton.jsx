import React from 'react';

const LoadingSkeleton = ({ type = 'card' }) => {
  const shimmerClass = "animate-[shimmer_1.5s_infinite] bg-[linear-gradient(90deg,#13131C_25%,#1E1E2E_50%,#13131C_75%)] bg-[length:200%_100%]";

  if (type === 'hero') {
    return <div className={`w-full h-[220px] rounded-2xl ${shimmerClass}`} />;
  }
  
  if (type === 'list') {
    return (
      <div className="flex flex-col gap-3">
        {[1,2,3].map(i => (
          <div key={i} className={`w-full h-20 rounded-2xl ${shimmerClass}`} />
        ))}
      </div>
    );
  }

  // Default: Event Card
  return (
    <div className="flex gap-3 overflow-hidden">
      {[1,2,3,4].map(i => (
        <div key={i} className={`min-w-[160px] h-[210px] rounded-2xl ${shimmerClass}`} />
      ))}
    </div>
  );
};

export default LoadingSkeleton;
