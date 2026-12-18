import { useState, useEffect } from 'react';
import { MapPin, Navigation, ExternalLink } from 'lucide-react';
import { AREAS } from '../../data/seedData'; // Using your existing areas list

export default function MapView() {
  // Default center: Mumbai
  const [mapQuery, setMapQuery] = useState('Mumbai');
  const [iframeUrl, setIframeUrl] = useState('https://maps.google.com/maps?q=Mumbai&t=&z=11&ie=UTF8&iwloc=&output=embed');
  const [loadingLocation, setLoadingLocation] = useState(false);

  // Handle Dropdown Selection
  const handleAreaChange = (e) => {
    const area = e.target.value;
    setMapQuery(area);
    // The "output=embed" parameter is the magic trick that lets us embed Google Maps without an API key
    setIframeUrl(`https://maps.google.com/maps?q=${area},Mumbai&t=&z=13&ie=UTF8&iwloc=&output=embed`);
  };

  // Handle Live GPS Location
  const handleLiveLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setMapQuery('Your Live Location');
        setIframeUrl(`https://maps.google.com/maps?q=${latitude},${longitude}&t=&z=15&ie=UTF8&iwloc=&output=embed`);
        setLoadingLocation(false);
      },
      (error) => {
        alert("Unable to retrieve your location. Please allow location access.");
        setLoadingLocation(false);
      }
    );
  };

  // Handle Redirect to Google Maps App
  const openInGoogleMaps = () => {
    const query = mapQuery === 'Your Live Location' 
      ? iframeUrl.split('q=')[1].split('&')[0] 
      : `${mapQuery}, Mumbai`;
    
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Live Location & Maps</h1>
          <p className="text-sm text-slate-500">Select an area to view nearby clinics or use your live location.</p>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={handleLiveLocation}
            disabled={loadingLocation}
            className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-slate-800 transition disabled:opacity-50"
          >
            <Navigation size={16} />
            {loadingLocation ? 'Finding...' : 'Use My Location'}
          </button>
          
          <button
            onClick={openInGoogleMaps}
            className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition"
          >
            <ExternalLink size={16} /> Open in Google Maps
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-4 items-center">
        <label className="text-sm font-bold text-slate-700 whitespace-nowrap flex items-center gap-2">
          <MapPin size={16} className="text-emerald-600" /> Select Mumbai Area:
        </label>
        <select
          onChange={handleAreaChange}
          value={mapQuery === 'Your Live Location' ? '' : mapQuery}
          className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:border-emerald-500 bg-slate-50 font-medium"
        >
          <option value="" disabled>-- Choose an area --</option>
          {AREAS.map((area) => (
            <option key={area} value={area}>{area}</option>
          ))}
        </select>
      </div>

      {/* Embedded Google Map */}
      <div className="w-full h-[65vh] rounded-2xl overflow-hidden border border-slate-300 shadow-sm bg-slate-100 relative">
        <iframe
          title="Google Maps View"
          width="100%"
          height="100%"
          frameBorder="0"
          style={{ border: 0 }}
          src={iframeUrl}
          allowFullScreen
        ></iframe>
      </div>
    </div>
  );
}