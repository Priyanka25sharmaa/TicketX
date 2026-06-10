import React, { useState, useEffect } from 'react';

const SEAT_TIERS = [
  { id: 'diamond', name: 'Diamond', priceAdd: 2000, color: 'bg-red-300', selectedColor: 'bg-red-100', hex: '#fca5a5' },
  { id: 'platinum', name: 'Platinum', priceAdd: 1000, color: 'bg-blue-300', selectedColor: 'bg-blue-100', hex: '#93c5fd' },
  { id: 'vip', name: 'VIP', priceAdd: 500, color: 'bg-purple-300', selectedColor: 'bg-purple-100', hex: '#d8b4fe' },
  { id: 'silver', name: 'Silver', priceAdd: 0, color: 'bg-emerald-300', selectedColor: 'bg-emerald-100', hex: '#6ee7b7' }
];

// Helper for SVG Arc Paths
function polarToCartesian(centerX, centerY, radius, angleInDegrees) {
  const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
  return {
    x: centerX + (radius * Math.cos(angleInRadians)),
    y: centerY + (radius * Math.sin(angleInRadians))
  };
}

function describeArc(x, y, innerRadius, outerRadius, startAngle, endAngle) {
  const start = polarToCartesian(x, y, outerRadius, endAngle);
  const end = polarToCartesian(x, y, outerRadius, startAngle);
  const startInner = polarToCartesian(x, y, innerRadius, endAngle);
  const endInner = polarToCartesian(x, y, innerRadius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return [
    "M", start.x, start.y,
    "A", outerRadius, outerRadius, 0, largeArcFlag, 0, end.x, end.y,
    "L", endInner.x, endInner.y,
    "A", innerRadius, innerRadius, 0, largeArcFlag, 1, startInner.x, startInner.y,
    "Z"
  ].join(" ");
}

const STADIUM_SECTIONS = [
  // Inner Ring
  { id: 'north-1', name: 'JIO NORTH 1 LEVEL 1', ring: 1, start: -40, end: 40, tier: SEAT_TIERS[0] },
  { id: 'east-1', name: 'NIPPON PAINT EAST STAND 1', ring: 1, start: 50, end: 130, tier: SEAT_TIERS[1] },
  { id: 'south-1', name: 'CP PLUS PAVILION TERRACE', ring: 1, start: 140, end: 220, tier: SEAT_TIERS[0] },
  { id: 'west-1', name: 'KENT WEST STAND 1', ring: 1, start: 230, end: 310, tier: SEAT_TIERS[1] },
  
  // Middle Ring
  { id: 'north-2-L', name: 'NORTH PAVILION STAND', ring: 2, start: -42, end: -2, tier: SEAT_TIERS[1] },
  { id: 'north-2-R', name: 'ALL SEASONS NORTH 2 STAND', ring: 2, start: 2, end: 42, tier: SEAT_TIERS[1] },
  { id: 'east-2-T', name: 'BKT TYRES EAST STAND 2', ring: 2, start: 48, end: 88, tier: SEAT_TIERS[2] },
  { id: 'east-2-B', name: 'BKT TYRES EAST STAND 3', ring: 2, start: 92, end: 132, tier: SEAT_TIERS[2] },
  { id: 'south-2-L', name: 'CORPORATE BOXES EAST', ring: 2, start: 138, end: 178, tier: SEAT_TIERS[0] },
  { id: 'south-2-R', name: 'CORPORATE BOXES WEST', ring: 2, start: 182, end: 222, tier: SEAT_TIERS[0] },
  { id: 'west-2-B', name: 'KENT WEST STAND 2', ring: 2, start: 228, end: 268, tier: SEAT_TIERS[2] },
  { id: 'west-2-T', name: 'KENT WEST STAND 3', ring: 2, start: 272, end: 312, tier: SEAT_TIERS[2] },

  // Outer Ring
  { id: 'north-3', name: 'ALL SEASONS NORTH 2 LEVEL 1', ring: 3, start: -25, end: 25, tier: SEAT_TIERS[3] },
  { id: 'south-3', name: 'CP PLUS VVIP LOUNGE', ring: 3, start: 155, end: 205, tier: SEAT_TIERS[1] },
  { id: 'west-3', name: 'FREEMANS WEST STAND (UPPER TIER)', ring: 3, start: 245, end: 295, tier: SEAT_TIERS[3] },
];

const STANDARD_SECTIONS = [
  { id: 'sec-diamond', name: 'Diamond', tier: SEAT_TIERS[0] },
  { id: 'sec-platinum', name: 'Platinum', tier: SEAT_TIERS[1] },
  { id: 'sec-vip', name: 'VIP', tier: SEAT_TIERS[2] },
  { id: 'sec-silver', name: 'Silver', tier: SEAT_TIERS[3] },
];

const SeatMap = ({ totalSeats, availableSeats, basePrice, onSelectionChange, maxSelection = 10, layoutMode = 'standard', showHeatmap = false }) => {
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [seatMap, setSeatMap] = useState([]); // for room layout
  const [heatmapMode, setHeatmapMode] = useState(false);
  
  // For stadium & standard layout
  const [activeSection, setActiveSection] = useState(null);
  const [hoverSection, setHoverSection] = useState(null);
  const [sectionSeats, setSectionSeats] = useState([]);

  // Generate seats for 'room' mode upfront
  useEffect(() => {
    const bookedCount = totalSeats - availableSeats;
    
    if (layoutMode === 'room') {
      const cols = 12;
      const rows = Math.ceil(totalSeats / cols);
      let seats = [];
      let seatCount = 0;
      
      for (let r = 0; r < rows; r++) {
        const rowLetter = String.fromCharCode(65 + (r % 26)); 
        let tier = SEAT_TIERS[3]; // Default to Silver
        if (r < Math.ceil(rows * 0.2)) tier = SEAT_TIERS[0];
        else if (r < Math.ceil(rows * 0.5)) tier = SEAT_TIERS[1]; 
        else if (r < Math.ceil(rows * 0.8)) tier = SEAT_TIERS[2]; 
        
        let rowSeats = [];
        for (let c = 1; c <= cols; c++) {
          if (seatCount >= totalSeats) break;
          const isBooked = (seatCount * 7) % totalSeats < bookedCount; 
          rowSeats.push({
            id: `${rowLetter}-${c}`,
            row: rowLetter,
            num: c,
            tier,
            isBooked,
            price: basePrice + tier.priceAdd
          });
          seatCount++;
        }
        seats.push({ row: rowLetter, seats: rowSeats });
      }
      setSeatMap(seats);
    }
  }, [totalSeats, availableSeats, basePrice, layoutMode]);

  // Generate section seats dynamically when clicked (Stadium & Standard)
  useEffect(() => {
    if (!activeSection) return;

    if (layoutMode === 'stadium') {
      const section = STADIUM_SECTIONS.find(s => s.id === activeSection);
      const cols = 8;
      const rows = section.ring === 1 ? 4 : section.ring === 2 ? 6 : 8; 
      let seats = [];
      for (let r = 0; r < rows; r++) {
        const rowLetter = String.fromCharCode(65 + r); 
        let rowSeats = [];
        for (let c = 1; c <= cols; c++) {
          const isBooked = (activeSection.length + r + c) % 3 === 0;
          rowSeats.push({
            id: `${section.id}-${rowLetter}-${c}`,
            row: rowLetter,
            num: c,
            tier: section.tier,
            isBooked,
            price: basePrice + section.tier.priceAdd
          });
        }
        seats.push({ row: rowLetter, seats: rowSeats });
      }
      setSectionSeats(seats);
    } else if (layoutMode === 'standard') {
      const section = STANDARD_SECTIONS.find(s => s.id === activeSection);
      const cols = 12;
      const rows = 4; // Generate 4 rows per tier block
      let seats = [];
      for (let r = 0; r < rows; r++) {
        const rowLetter = String.fromCharCode(65 + r); 
        let rowSeats = [];
        for (let c = 1; c <= cols; c++) {
          const isBooked = (activeSection.length + r + c) % 4 === 0; 
          rowSeats.push({
            id: `${section.id}-${rowLetter}-${c}`,
            row: rowLetter,
            num: c,
            tier: section.tier,
            isBooked,
            price: basePrice + section.tier.priceAdd
          });
        }
        seats.push({ row: rowLetter, seats: rowSeats });
      }
      setSectionSeats(seats);
    }
  }, [activeSection, layoutMode, basePrice]);
  
  const handleSeatClick = (seat) => {
    if (seat.isBooked) return;
    let newSelection = [...selectedSeats];
    const index = newSelection.findIndex(s => s.id === seat.id);
    if (index > -1) newSelection.splice(index, 1);
    else {
      if (newSelection.length >= maxSelection) return alert(`You can only select up to ${maxSelection} seats.`);
      newSelection.push(seat);
    }
    setSelectedSeats(newSelection);
    onSelectionChange(newSelection);
  };

  const getRingRadii = (ring) => {
    if (ring === 1) return [90, 140];
    if (ring === 2) return [145, 195];
    if (ring === 3) return [200, 240];
    return [0, 0];
  };

  const getTextPosition = (ring, start, end) => {
    const [inner, outer] = getRingRadii(ring);
    const midRadius = (inner + outer) / 2;
    const midAngle = (start + end) / 2;
    return polarToCartesian(300, 300, midRadius, midAngle);
  };

  const renderGrid = (mapData) => (
    <div className="overflow-x-auto pb-6 custom-scrollbar relative z-10 w-full mt-4">
      <div className="min-w-max mx-auto flex flex-col gap-3 items-center bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-md">
        {mapData.map((rowObj, i) => (
          <div key={i} className="flex items-center gap-4">
            <div className="w-6 text-center text-white/40 text-xs font-bold">{rowObj.row}</div>
            <div className="flex gap-2">
              {rowObj.seats.map(seat => {
                const isSelected = selectedSeats.some(s => s.id === seat.id);
                let seatClass = seat.isBooked 
                  ? 'bg-white/5 text-transparent cursor-not-allowed border-white/5' 
                  : `${isSelected ? seat.tier.selectedColor : seat.tier.color} text-black cursor-pointer hover:-translate-y-1 hover:shadow-[0_4px_12px_rgba(255,255,255,0.2)]`;
                  
                return (
                  <div 
                    key={seat.id}
                    onClick={() => handleSeatClick(seat)}
                    className={`w-8 h-8 rounded-t-xl rounded-b-sm flex items-center justify-center text-[10px] font-bold transition-all border border-black/20 shadow-md ${seatClass}`}
                    title={seat.isBooked ? 'Booked' : `${seat.id} - ${seat.tier.name} - ₹${seat.price}`}
                  >
                    {isSelected ? '✓' : seat.num}
                  </div>
                );
              })}
            </div>
            <div className="w-6 text-center text-white/40 text-xs font-bold">{rowObj.row}</div>
          </div>
        ))}
      </div>
    </div>
  );
  
  return (
    <div className="bg-[#12121A] border border-white/10 rounded-3xl p-6 overflow-hidden shadow-2xl relative">
      <h3 className="font-sans font-semibold text-xl text-white mb-6 text-center">
        {layoutMode === 'stadium' && activeSection ? STADIUM_SECTIONS.find(s => s.id === activeSection)?.name : 
         layoutMode === 'standard' && activeSection ? STANDARD_SECTIONS.find(s => s.id === activeSection)?.name + ' Section' : 
         'Select your seats'}
      </h3>
      
      {/* Legend */}
      <div className="flex flex-wrap gap-4 mb-8 justify-center z-10 relative">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-white/10 border border-white/20"></div>
          <span className="text-xs text-white/60">Booked</span>
        </div>
        {SEAT_TIERS.map(tier => (
          <div key={tier.id} className="flex items-center gap-2">
            <div className={`w-4 h-4 rounded-full ${tier.color}`}></div>
            <span className="text-xs text-white/60">{tier.name} (₹{basePrice === 0 ? tier.priceAdd : basePrice + tier.priceAdd})</span>
          </div>
        ))}
      </div>
      
      {layoutMode === 'stadium' && (
        <div className="flex flex-col items-center">
          {/* Heatmap Toggle */}
          {showHeatmap && (
            <div className="w-full flex justify-between items-center mb-4">
              <button
                onClick={() => setHeatmapMode(!heatmapMode)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all border ${
                  heatmapMode 
                    ? 'bg-orange-500/20 border-orange-500/40 text-orange-300' 
                    : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
                }`}
              >
                {heatmapMode ? '🔥 Heatmap ON' : '🗺️ Show Crowd Density'}
              </button>
              {heatmapMode && (
                <div className="flex items-center gap-3 text-[10px]">
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-green-500 inline-block"></span> Empty</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-yellow-400 inline-block"></span> Moderate</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-orange-400 inline-block"></span> Filling</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-red-500 inline-block"></span> Crowded</span>
                </div>
              )}
            </div>
          )}
          {/* Radial SVG Stadium Map */}
          <div className="w-full max-w-[600px] aspect-square relative">
            <svg viewBox="0 0 600 600" className="w-full h-full drop-shadow-2xl">
              <defs>
                <pattern id="pitchPattern" width="20" height="20" patternUnits="userSpaceOnUse">
                  <rect width="20" height="20" fill="#14532d" />
                  <rect width="10" height="20" fill="#166534" />
                </pattern>
              </defs>
              
              <circle cx="300" cy="300" r="280" fill="#1A1A24" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
              
              <g transform="translate(300, 300)">
                <ellipse rx="50" ry="70" fill="url(#pitchPattern)" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
                <rect x="-15" y="-35" width="30" height="70" fill="none" stroke="rgba(255,255,255,0.2)" />
                <line x1="-15" y1="0" x2="15" y2="0" stroke="rgba(255,255,255,0.2)" />
              </g>

              {STADIUM_SECTIONS.map((section) => {
                const [innerR, outerR] = getRingRadii(section.ring);
                const isActive = activeSection === section.id;
                const isHovered = hoverSection === section.id;
                
                let fill = 'rgba(255,255,255,0.05)';
                if (heatmapMode) {
                  // Crowd density heatmap coloring: simulate occupancy per section
                  const sectionOccupancy = ((section.id.length * 17 + section.ring * 31) % 100);
                  if (sectionOccupancy > 75) fill = 'rgba(239,68,68,0.7)';       // Red = crowded
                  else if (sectionOccupancy > 50) fill = 'rgba(251,146,60,0.6)';  // Orange = filling
                  else if (sectionOccupancy > 25) fill = 'rgba(250,204,21,0.5)';  // Yellow = moderate
                  else fill = 'rgba(34,197,94,0.5)';                              // Green = empty
                } else if (isActive) fill = section.tier.hex;
                else if (isHovered) fill = 'rgba(255,255,255,0.15)';

                const textPos = getTextPosition(section.ring, section.start, section.end);
                
                return (
                  <g 
                    key={section.id} 
                    onClick={() => setActiveSection(section.id)}
                    onMouseEnter={() => setHoverSection(section.id)}
                    onMouseLeave={() => setHoverSection(null)}
                    className="cursor-pointer transition-all duration-300"
                  >
                    <path 
                      d={describeArc(300, 300, innerR, outerR, section.start, section.end)}
                      fill={fill}
                      stroke={isActive ? '#fff' : 'rgba(255,255,255,0.1)'}
                      strokeWidth={isActive ? '2' : '1'}
                      className="transition-colors duration-300"
                    />
                    <text 
                      x={textPos.x} 
                      y={textPos.y} 
                      textAnchor="middle" 
                      dominantBaseline="middle"
                      fill={isActive ? '#000' : 'rgba(255,255,255,0.5)'}
                      fontSize={section.ring === 1 ? "10" : "8"}
                      fontWeight="bold"
                      className="pointer-events-none"
                    >
                      {section.name.split(' ').map((word, i) => (
                        <tspan x={textPos.x} dy={i === 0 ? 0 : 12} key={i}>{word}</tspan>
                      ))}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {activeSection && (
            <div className="w-full mt-4 flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-500">
              <button 
                onClick={() => setActiveSection(null)}
                className="text-white/50 hover:text-white text-sm mb-2 flex items-center gap-1"
              >
                ← Back to Stadium Map
              </button>
              {renderGrid(sectionSeats)}
            </div>
          )}
        </div>
      )}

      {layoutMode === 'room' && (
        <div className="relative w-full max-w-2xl mx-auto p-8 rounded-3xl bg-black/60 border-2 border-white/10 shadow-[inset_0_0_80px_rgba(0,0,0,1)] overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[200%] h-full bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.15),transparent_60%)] pointer-events-none"></div>
          <div className="w-full mb-16 text-center relative z-10">
            <div className="absolute -top-8 -left-8 w-16 h-32 bg-red-900/40 rounded-br-full blur-sm"></div>
            <div className="absolute -top-8 -right-8 w-16 h-32 bg-red-900/40 rounded-bl-full blur-sm"></div>
            <div className="h-2 w-3/4 mx-auto bg-gradient-to-r from-transparent via-purple-400 to-transparent rounded-full shadow-[0_0_20px_rgba(192,132,252,0.8)]"></div>
            <div className="mt-4 inline-block px-8 py-2 bg-white/5 border border-white/10 rounded-full backdrop-blur-md">
              <span className="text-[10px] uppercase tracking-[0.4em] text-purple-200 font-bold">Stage</span>
            </div>
          </div>
          {renderGrid(seatMap)}
        </div>
      )}

      {layoutMode === 'standard' && (
        <div className="flex flex-col items-center w-full max-w-2xl mx-auto">
          {/* Zomato-Style Stage Stacked Blocks */}
          <div className="w-full flex flex-col gap-3 items-center relative z-10">
            {/* Stage */}
            <div className="w-2/3 md:w-1/2 py-4 bg-white/5 border border-white/10 text-center font-display font-bold tracking-[0.3em] text-white/40 mb-4 rounded-md shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
              STAGE
            </div>
            
            {/* Section Blocks */}
            {STANDARD_SECTIONS.map((sec) => {
              const isActive = activeSection === sec.id;
              return (
                <div 
                  key={sec.id}
                  onClick={() => setActiveSection(sec.id)}
                  className={`w-full py-5 text-center cursor-pointer font-bold text-black transition-all duration-300 rounded border border-white/20 shadow-lg
                    ${sec.tier.color} 
                    ${isActive ? 'ring-4 ring-white/50 scale-[1.02]' : 'opacity-90 hover:opacity-100 hover:scale-[1.01]'}
                  `}
                >
                  {sec.name}
                </div>
              );
            })}
            <p className="text-white/30 text-xs mt-4">This is a seated event</p>
          </div>

          {/* Render selected section seats below */}
          {activeSection && (
            <div className="w-full mt-8 flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-500">
              <button 
                onClick={() => setActiveSection(null)}
                className="text-white/50 hover:text-white text-sm mb-2 flex items-center gap-1"
              >
                ← Back to Layout Overview
              </button>
              {renderGrid(sectionSeats)}
            </div>
          )}
        </div>
      )}
      
      {/* Footer Totals */}
      {selectedSeats.length > 0 && (
        <div className="mt-8 p-4 bg-purple-500/10 border border-purple-500/20 rounded-xl flex justify-between items-center flex-wrap gap-4 relative z-10">
          <div>
            <div className="text-sm text-white/80 mb-2 font-medium">Selected Seats ({selectedSeats.length}):</div>
            <div className="flex flex-wrap gap-2">
              {selectedSeats.map(s => (
                <span key={s.id} className="px-2 py-1 bg-white/10 rounded text-xs text-white border border-white/10">
                  {s.id} ({s.tier.name})
                </span>
              ))}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-white/50 uppercase tracking-widest">Total Price</div>
            <div className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
              ₹{selectedSeats.reduce((sum, s) => sum + s.price, 0)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SeatMap;
