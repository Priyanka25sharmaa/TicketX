import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

// Custom Marker CSS is applied globally in index.css or via Tailwind
const customIcon = L.divIcon({
  className: 'custom-marker',
  html: `<div style="width: 20px; height: 20px; background-color: #8B5CF6; border: 3px solid white; border-radius: 50%; box-shadow: 0 0 10px rgba(139,92,246,0.8); animation: pulse 2s infinite;"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10]
});

// A component to recenter map when lat/lng change
const RecenterMap = ({ lat, lng }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng]);
  }, [lat, lng, map]);
  return null;
};

const MapView = ({ lat, lng, venue }) => {
  const [mapReady, setMapReady] = useState(false);
  
  // Default to center of India if missing
  const validLat = lat || 20.5937;
  const validLng = lng || 78.9629;

  useEffect(() => {
    setMapReady(true);
  }, []);

  if (!mapReady) return null;

  return (
    <MapContainer 
      center={[validLat, validLng]} 
      zoom={14} 
      zoomControl={false}
      style={{ height: '100%', width: '100%', backgroundColor: '#13131C' }}
    >
      <TileLayer
        url="https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://stadiamaps.com/">Stadia Maps</a>'
        fallbackUrl="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[validLat, validLng]} icon={customIcon}>
        <Popup className="dark-popup">
          <div className="bg-[#1E1E2E] text-white p-2 rounded-lg border-purple border font-sans">
            <p className="font-bold text-sm">{venue || 'Event Location'}</p>
          </div>
        </Popup>
      </Marker>
      <RecenterMap lat={validLat} lng={validLng} />
    </MapContainer>
  );
};

export default MapView;
