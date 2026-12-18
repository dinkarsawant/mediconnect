import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Map as MapIcon, List, Navigation, X, Video, MapPin } from 'lucide-react';
import { AREAS, DOCTORS, SPECIALIZATIONS } from '../data/doctors';
import DoctorCard from '../components/DoctorCard';
import MapPanel from '../components/MapPanel';
import { Button, Card, EmptyState, Input, Select } from '../components/ui';

export default function FindDoctors() {
  const [params, setParams] = useSearchParams();
  
  const [area, setArea] = useState(params.get('area') || '');
  const [spec, setSpec] = useState(params.get('spec') || '');
  const [q, setQ] = useState('');
  const [maxFee, setMaxFee] = useState('');
  const [maxDist, setMaxDist] = useState(15);
  const [minRating, setMinRating] = useState(0);
  const [hasVideo, setHasVideo] = useState(false);
  
  const [sort, setSort] = useState('recommended');
  const [active, setActive] = useState(null);
  const [view, setView] = useState('list');
  
  // नई स्टेट्स लोकेशन के लिए
  const [isLocating, setIsLocating] = useState(false);
  const [userLocation, setUserLocation] = useState(null);

  const handleUseLocation = () => {
    setIsLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const userLat = pos.coords.latitude;
          const userLng = pos.coords.longitude;
          
          // लोकेशन सेव करें (मैप पर दिखाने के लिए)
          setUserLocation({ lat: userLat, lng: userLng });
          
          // सारे फिल्टर्स हटा दें ताकि रिजल्ट जरूर दिखे
          setArea('');
          setSpec('');
          setMaxFee('');
          setQ('');
          setMinRating(0);
          setHasVideo(false);
          setMaxDist(50); // दूरी बढ़ाकर 50km कर दें
          setSort('distance'); // नज़दीकी डॉक्टर्स पहले दिखाएं
          setIsLocating(false);
        },
        (err) => {
          // अगर यूजर लोकेशन की परमिशन नहीं देता है
          alert('Location access denied. Showing all doctors instead.');
          setUserLocation(null);
          setArea('');
          setMaxDist(50);
          setIsLocating(false);
        }
      );
    } else {
      alert("Geolocation is not supported by this browser.");
      setIsLocating(false);
    }
  };

  const results = useMemo(() => {
    let list = DOCTORS.filter((d) => d.verified);
    
    if (area) list = list.filter((d) => d.area === area);
    if (spec) list = list.filter((d) => d.specialization === spec);
    if (q) list = list.filter((d) => d.name.toLowerCase().includes(q.toLowerCase()));
    if (maxFee) list = list.filter((d) => d.fee <= Number(maxFee));
    if (maxDist) list = list.filter((d) => d.distanceKm <= maxDist);
    if (minRating) list = list.filter((d) => (d.rating || 0) >= minRating);
    if (hasVideo) list = list.filter((d) => d.isVideoConsultAvailable);

    const sorters = {
      recommended: (a, b) => (b.rating || 0) - (a.rating || 0) || a.distanceKm - b.distanceKm,
      distance: (a, b) => a.distanceKm - b.distanceKm,
      fee: (a, b) => a.fee - b.fee,
      rating: (a, b) => (b.rating || 0) - (a.rating || 0),
      experience: (a, b) => b.experience - a.experience,
    };
    return [...list].sort(sorters[sort]);
  }, [area, spec, q, maxFee, maxDist, minRating, hasVideo, sort]);

  const reset = () => { 
    setArea(''); setSpec(''); setMaxFee(''); setQ(''); setMaxDist(15);
    setMinRating(0); setHasVideo(false); setParams({}); setUserLocation(null); 
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Find Doctors</h1>
          <p className="mt-1 text-sm text-slate-500">
            {userLocation ? "Showing doctors nearest to your live location" : `${results.length} doctors found`}
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          {userLocation && (
             <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full">
               <MapPin size={14} /> Location Active
             </span>
          )}
          <div className="flex bg-white border border-slate-200 p-1 rounded-xl shadow-sm">
            <Button 
              variant={view === 'list' ? 'primary' : 'ghost'} 
              className={`!py-1.5 !px-4 ${view === 'list' ? '' : 'text-slate-500'}`}
              onClick={() => setView('list')}
            >
              <List size={16} className="mr-1"/> List
            </Button>
            <Button 
              variant={view === 'map' ? 'primary' : 'ghost'} 
              className={`!py-1.5 !px-4 ${view === 'map' ? '' : 'text-slate-500'}`}
              onClick={() => setView('map')}
            >
              <MapIcon size={16} className="mr-1"/> Map
            </Button>
          </div>
        </div>
      </div>

      {(area || spec || hasVideo || minRating > 0) && (
        <div className="flex flex-wrap gap-2 mb-6">
          {area && <FilterChip label={`Area: ${area}`} onRemove={() => setArea('')} />}
          {spec && <FilterChip label={`Spec: ${spec}`} onRemove={() => setSpec('')} />}
          {minRating > 0 && <FilterChip label={`${minRating}★ & above`} onRemove={() => setMinRating(0)} />}
          {hasVideo && <FilterChip label="Video Consult" onRemove={() => setHasVideo(false)} />}
          <button onClick={reset} className="text-xs font-semibold text-rose-500 hover:underline px-2">Clear All</button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        
        <Card className="h-fit p-5 sticky top-24 shadow-sm">
          <div className="mb-4 flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
              <SlidersHorizontal size={18} /> Filters
            </div>
            <button onClick={reset} className="text-xs font-semibold text-slate-400 hover:text-rose-500">Reset</button>
          </div>

          <div className="space-y-5">
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">Location</label>
                <button onClick={handleUseLocation} className="text-xs font-bold text-blue-600 flex items-center gap-1 hover:underline">
                  <Navigation size={12} className={isLocating ? 'animate-spin' : ''} /> 
                  {isLocating ? 'Locating...' : 'Use my location'}
                </button>
              </div>
              <Select value={area} onChange={(e) => setArea(e.target.value)}>
                <option value="">All areas</option>
                {AREAS.map((a) => <option key={a}>{a}</option>)}
              </Select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">Specialization</label>
              <Select value={spec} onChange={(e) => setSpec(e.target.value)}>
                <option value="">All specialists</option>
                {SPECIALIZATIONS.map((s) => <option key={s}>{s}</option>)}
              </Select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">Doctor name</label>
              <Input placeholder="Search by name..." value={q} onChange={(e) => setQ(e.target.value)} />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">Max Distance</label>
                <span className="text-xs font-bold text-emerald-600">{maxDist} km</span>
              </div>
              <input 
                type="range" min="1" max="50" value={maxDist} 
                onChange={(e) => setMaxDist(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">Max Fee (₹)</label>
              <Input type="number" placeholder="e.g. 1000" value={maxFee} onChange={(e) => setMaxFee(e.target.value)} />
            </div>

            <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-slate-50 border border-slate-100">
              <input 
                type="checkbox" 
                checked={hasVideo} 
                onChange={(e) => setHasVideo(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500" 
              />
              <span className="text-sm font-medium text-slate-700 flex items-center gap-1">
                <Video size={14} className="text-blue-500"/> Video Consult
              </span>
            </label>
          </div>
        </Card>

        <div>
          {results.length === 0 ? (
            <EmptyState
              title="No doctors match your filters"
              description="Try adjusting your filters or location."
              action={<Button variant="outline" onClick={reset}>Clear filters</Button>}
            />
          ) : view === 'map' ? (
            <div className="grid gap-4 lg:grid-cols-2 h-[calc(100vh-200px)]">
              <div className="h-full rounded-2xl overflow-hidden sticky top-24">
                 <MapPanel doctors={results} activeId={active?.id} userLocation={userLocation} />
              </div>
              <div className="space-y-3 overflow-y-auto pr-2 pb-4">
                {results.map((d) => (
                  <div 
                    key={d.id} 
                    onMouseEnter={() => setActive(d)}
                    onMouseLeave={() => setActive(null)}
                  >
                    <DoctorCard doctor={d} selected={active?.id === d.id} />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {results.map((d) => (
                <DoctorCard key={d.id} doctor={d} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterChip({ label, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-semibold">
      {label}
      <button onClick={onRemove} className="hover:bg-emerald-200 rounded-full p-0.5 ml-1">
        <X size={12} />
      </button>
    </span>
  );
}