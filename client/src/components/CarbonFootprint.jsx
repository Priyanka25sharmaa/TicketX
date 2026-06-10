import React from 'react';
import { Leaf, Bus, Car, Train, MapPin, Navigation } from 'lucide-react';
import { motion } from 'framer-motion';

// Nearby transport data mapped to popular Indian venue cities
const NEARBY_TRANSPORT = {
  'mumbai': {
    metro: [
      { name: 'Andheri Metro Station', distance: '1.2 km', line: 'Line 1 (Blue)' },
      { name: 'D.N. Nagar Metro', distance: '2.0 km', line: 'Line 1 (Blue)' },
    ],
    bus: [
      { name: 'Bandra Bus Depot', distance: '0.8 km', routes: '83, 215, 324' },
      { name: 'Dadar Bus Terminal', distance: '3.5 km', routes: '1, 21, 63' },
    ],
    railway: [
      { name: 'Bandra Railway Station', distance: '1.5 km', line: 'Western Line' },
      { name: 'Dadar Junction', distance: '4.2 km', line: 'Central/Western' },
    ]
  },
  'delhi': {
    metro: [
      { name: 'Rajiv Chowk Metro', distance: '0.5 km', line: 'Yellow/Blue Line' },
      { name: 'Kashmere Gate Metro', distance: '2.8 km', line: 'Red/Yellow/Violet' },
    ],
    bus: [
      { name: 'ISBT Kashmere Gate', distance: '3.0 km', routes: '473, 522, 764' },
      { name: 'Nehru Place Bus Stop', distance: '1.5 km', routes: '402, 517' },
    ],
    railway: [
      { name: 'New Delhi Railway Station', distance: '2.0 km', line: 'All Major Lines' },
      { name: 'Hazrat Nizamuddin', distance: '5.1 km', line: 'Rajdhani/Shatabdi' },
    ]
  },
  'bangalore': {
    metro: [
      { name: 'MG Road Metro', distance: '1.0 km', line: 'Purple Line' },
      { name: 'Indiranagar Metro', distance: '2.5 km', line: 'Purple Line' },
    ],
    bus: [
      { name: 'Majestic Bus Station', distance: '3.0 km', routes: '401, 500D, 365' },
      { name: 'Shivajinagar Bus Stand', distance: '1.8 km', routes: '271E, 300' },
    ],
    railway: [
      { name: 'Bangalore City Junction', distance: '4.0 km', line: 'SWR Main' },
      { name: 'Cantonment Station', distance: '2.2 km', line: 'SWR Main' },
    ]
  },
  'jaipur': {
    metro: [
      { name: 'Chandpole Metro Station', distance: '1.5 km', line: 'Pink Line' },
      { name: 'Sindhi Camp Metro', distance: '2.0 km', line: 'Pink Line' },
    ],
    bus: [
      { name: 'Sindhi Camp Bus Stand', distance: '2.0 km', routes: 'AC-1, 2, 4' },
      { name: 'Narayan Singh Circle Stop', distance: '0.5 km', routes: '5, 9, 12' },
    ],
    railway: [
      { name: 'Jaipur Junction', distance: '3.2 km', line: 'NWR Main' },
      { name: 'Gandhinagar Jaipur', distance: '5.0 km', line: 'NWR Main' },
    ]
  },
  'pune': {
    metro: [
      { name: 'Shivajinagar Metro', distance: '1.8 km', line: 'Purple Line' },
      { name: 'Hinjewadi Metro', distance: '4.5 km', line: 'Line 3' },
    ],
    bus: [
      { name: 'Swargate Bus Depot', distance: '2.5 km', routes: '4, 102, 115' },
      { name: 'Shivajinagar Bus Stand', distance: '1.5 km', routes: '5, 11, 155' },
    ],
    railway: [
      { name: 'Pune Junction', distance: '3.0 km', line: 'CR Main' },
      { name: 'Shivajinagar Station', distance: '1.5 km', line: 'CR Suburban' },
    ]
  },
  'hyderabad': {
    metro: [
      { name: 'Ameerpet Metro', distance: '1.2 km', line: 'Blue/Red Line' },
      { name: 'Hitech City Metro', distance: '3.5 km', line: 'Blue Line' },
    ],
    bus: [
      { name: 'Jubilee Bus Station', distance: '2.0 km', routes: '10H, 216, 290' },
      { name: 'MGBS Bus Station', distance: '4.0 km', routes: '5, 65, 119' },
    ],
    railway: [
      { name: 'Secunderabad Junction', distance: '5.0 km', line: 'SCR Main' },
      { name: 'Nampally Station', distance: '3.2 km', line: 'SCR Main' },
    ]
  },
  'chennai': {
    metro: [
      { name: 'Egmore Metro', distance: '1.0 km', line: 'Blue Line' },
      { name: 'Nungambakkam Metro', distance: '2.5 km', line: 'Blue Line' },
    ],
    bus: [
      { name: 'Broadway Bus Terminus', distance: '2.0 km', routes: '1B, 27C, 29C' },
      { name: 'T. Nagar Bus Depot', distance: '3.0 km', routes: '17E, 18B' },
    ],
    railway: [
      { name: 'Chennai Egmore', distance: '1.2 km', line: 'SR Main' },
      { name: 'Chennai Central', distance: '3.5 km', line: 'SR Main' },
    ]
  },
  'kolkata': {
    metro: [
      { name: 'Park Street Metro', distance: '0.8 km', line: 'Blue Line (NS)' },
      { name: 'Esplanade Metro', distance: '1.5 km', line: 'Blue/Green Line' },
    ],
    bus: [
      { name: 'Esplanade Bus Depot', distance: '1.5 km', routes: '6A, 12B, 230' },
      { name: 'Howrah Bus Stop', distance: '4.0 km', routes: 'S-9, S-12' },
    ],
    railway: [
      { name: 'Howrah Junction', distance: '5.0 km', line: 'ER Main' },
      { name: 'Sealdah Station', distance: '3.0 km', line: 'ER Main' },
    ]
  },
};

// Default transport for cities not in the map
const DEFAULT_TRANSPORT = {
  metro: [{ name: 'Nearest Metro Station', distance: '~2 km', line: 'Check locally' }],
  bus: [{ name: 'City Bus Stand', distance: '~1.5 km', routes: 'Check locally' }],
  railway: [{ name: 'Main Railway Station', distance: '~4 km', line: 'Check locally' }],
};

const CarbonFootprint = ({ userCity = 'Delhi', eventCity, eventLat, eventLng }) => {
  const cityCoords = {
    'delhi': { lat: 28.61, lng: 77.21 }, 'mumbai': { lat: 19.07, lng: 72.87 },
    'bangalore': { lat: 12.97, lng: 77.59 }, 'chennai': { lat: 13.08, lng: 80.27 },
    'kolkata': { lat: 22.57, lng: 88.36 }, 'hyderabad': { lat: 17.39, lng: 78.49 },
    'pune': { lat: 18.52, lng: 73.86 }, 'jaipur': { lat: 26.91, lng: 75.79 },
    'goa': { lat: 15.30, lng: 74.01 }, 'kochi': { lat: 9.93, lng: 76.27 },
    'ahmedabad': { lat: 23.02, lng: 72.57 }, 'udaipur': { lat: 24.58, lng: 73.68 },
    'bhubaneswar': { lat: 20.27, lng: 85.84 }, 'rishikesh': { lat: 30.10, lng: 78.29 },
  };

  const toRad = (deg) => deg * Math.PI / 180;
  const haversine = (lat1, lng1, lat2, lng2) => {
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const userCoords = cityCoords[userCity?.toLowerCase()] || cityCoords['delhi'];
  const evtLat = eventLat || cityCoords[eventCity?.toLowerCase()]?.lat || 28.61;
  const evtLng = eventLng || cityCoords[eventCity?.toLowerCase()]?.lng || 77.21;
  const distance = haversine(userCoords.lat, userCoords.lng, evtLat, evtLng);

  const carCO2 = (distance * 0.21).toFixed(1);
  const busCO2 = (distance * 0.089).toFixed(1);
  const trainCO2 = (distance * 0.041).toFixed(1);
  const saved = (((carCO2 - busCO2) / carCO2) * 100).toFixed(0);

  // Get nearby transport for the event city
  const cityKey = eventCity?.toLowerCase() || 'delhi';
  const transport = NEARBY_TRANSPORT[cityKey] || DEFAULT_TRANSPORT;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.32 }}
      className="mt-8"
    >
      <h3 className="font-sans font-semibold text-xl text-white mb-4 flex items-center gap-2">
        <Leaf size={20} className="text-emerald-400" />
        Carbon Footprint
      </h3>
      <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-3xl p-5 shadow-lg space-y-5">
        <p className="text-white/50 text-xs">Estimated CO₂ emission for traveling ~{Math.round(distance)} km to this event</p>
        
        {/* Emission Comparison Cards */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white/5 rounded-2xl p-4 text-center border border-white/10">
            <Car size={18} className="text-red-400 mx-auto mb-2" />
            <div className="text-lg font-bold text-white">{carCO2}<span className="text-xs text-white/40"> kg</span></div>
            <div className="text-[10px] text-white/40 uppercase tracking-widest mt-1">By Car</div>
          </div>
          <div className="bg-white/5 rounded-2xl p-4 text-center border border-emerald-500/20">
            <Bus size={18} className="text-emerald-400 mx-auto mb-2" />
            <div className="text-lg font-bold text-emerald-400">{busCO2}<span className="text-xs text-emerald-300/40"> kg</span></div>
            <div className="text-[10px] text-white/40 uppercase tracking-widest mt-1">By Bus</div>
          </div>
          <div className="bg-white/5 rounded-2xl p-4 text-center border border-blue-500/20">
            <Train size={18} className="text-blue-400 mx-auto mb-2" />
            <div className="text-lg font-bold text-blue-400">{trainCO2}<span className="text-xs text-blue-300/40"> kg</span></div>
            <div className="text-[10px] text-white/40 uppercase tracking-widest mt-1">By Train</div>
          </div>
        </div>

        {/* Recommendation */}
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3">
          <span className="text-lg">🌱</span>
          <p className="text-emerald-300 text-sm">
            {distance < 20 
              ? `Venue is just ~${Math.round(distance)} km away! Consider cycling or walking.`
              : distance < 300
                ? `Take a bus/metro to save ${saved}% emissions compared to driving!`
                : `Take a train — it produces ${trainCO2} kg CO₂ vs ${carCO2} kg by car (${(((carCO2 - trainCO2) / carCO2) * 100).toFixed(0)}% less)!`
            }
          </p>
        </div>

        {/* Nearby Public Transport */}
        <div>
          <h4 className="text-white font-semibold text-sm mb-3 flex items-center gap-2">
            <Navigation size={14} className="text-purple-400" />
            Nearby Public Transport — {eventCity || 'Venue'}
          </h4>

          <div className="space-y-3">
            {/* Metro */}
            {transport.metro && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-6 h-6 rounded-lg bg-blue-500/20 flex items-center justify-center text-xs">🚇</span>
                  <span className="text-white font-medium text-sm">Metro Stations</span>
                </div>
                <div className="space-y-2">
                  {transport.metro.map((station, i) => (
                    <div key={i} className="flex justify-between items-center pl-8">
                      <div>
                        <p className="text-white/80 text-sm">{station.name}</p>
                        <p className="text-white/40 text-xs">{station.line}</p>
                      </div>
                      <span className="text-purple-400 text-xs font-semibold bg-purple-500/10 px-2 py-1 rounded-full">{station.distance}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Bus */}
            {transport.bus && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-6 h-6 rounded-lg bg-emerald-500/20 flex items-center justify-center text-xs">🚌</span>
                  <span className="text-white font-medium text-sm">Bus Stops</span>
                </div>
                <div className="space-y-2">
                  {transport.bus.map((stop, i) => (
                    <div key={i} className="flex justify-between items-center pl-8">
                      <div>
                        <p className="text-white/80 text-sm">{stop.name}</p>
                        <p className="text-white/40 text-xs">Routes: {stop.routes}</p>
                      </div>
                      <span className="text-emerald-400 text-xs font-semibold bg-emerald-500/10 px-2 py-1 rounded-full">{stop.distance}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Railway */}
            {transport.railway && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-6 h-6 rounded-lg bg-orange-500/20 flex items-center justify-center text-xs">🚂</span>
                  <span className="text-white font-medium text-sm">Railway Stations</span>
                </div>
                <div className="space-y-2">
                  {transport.railway.map((stn, i) => (
                    <div key={i} className="flex justify-between items-center pl-8">
                      <div>
                        <p className="text-white/80 text-sm">{stn.name}</p>
                        <p className="text-white/40 text-xs">{stn.line}</p>
                      </div>
                      <span className="text-orange-400 text-xs font-semibold bg-orange-500/10 px-2 py-1 rounded-full">{stn.distance}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CarbonFootprint;
