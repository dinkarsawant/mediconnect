import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Link } from 'react-router-dom';
import { Button } from './ui';
import { Navigation } from 'lucide-react';

// आइकॉन फिक्स
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const activeIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});

const defaultIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});

// यूजर की लोकेशन के लिए नीला डॉट
const userIcon = L.divIcon({
  className: 'bg-blue-600 rounded-full border-2 border-white shadow-md animate-pulse',
  iconSize: [20, 20],
  iconAnchor: [10, 10]
});

function MapController({ activeDoc, userLocation }) {
  const map = useMap();
  
  useEffect(() => {
    // अगर यूजर ने लोकेशन दी है, तो मैप वहां ले जाएं
    if (userLocation) {
      map.flyTo([userLocation.lat, userLocation.lng], 13, { duration: 1.5 });
    } 
    // वरना एक्टिव डॉक्टर पर ले जाएं
    else if (activeDoc && activeDoc.lat && activeDoc.lng) {
      map.flyTo([activeDoc.lat, activeDoc.lng], 14, { duration: 1.5 });
    }
  }, [activeDoc, userLocation, map]);
  
  return null;
}

export default function MapPanel({ doctors, activeId, userLocation }) {
  const center = userLocation ? [userLocation.lat, userLocation.lng] : [19.0760, 72.8777];
  const activeDoc = doctors.find(d => d.id === activeId);

  return (
    <div className="h-full w-full rounded-2xl overflow-hidden border border-slate-200 shadow-sm relative z-0">
      <MapContainer center={center} zoom={12} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapController activeDoc={activeDoc} userLocation={userLocation} />

        {/* यूजर की लोकेशन मार्कर */}
        {userLocation && (
          <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
            <Popup>You are here</Popup>
          </Marker>
        )}

        {doctors.map((doc) => (
          <Marker 
            key={doc.id} 
            position={[doc.lat, doc.lng]} 
            icon={activeId === doc.id ? activeIcon : defaultIcon}
          >
            <Popup>
              <div className="text-center p-1 min-w-[150px]">
                <strong className="block text-sm text-slate-800">{doc.name}</strong>
                <span className="text-xs text-emerald-600">{doc.specialization}</span>
                <p className="text-xs text-slate-500 mt-1">{doc.clinic}</p>
                <Link to={`/doctors/${doc.id}`}>
                  <Button className="mt-3 w-full !py-1.5 !text-xs">Book Appointment</Button>
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}