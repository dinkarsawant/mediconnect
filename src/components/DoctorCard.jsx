import { Link } from 'react-router-dom';
import { MapPin, Star, BadgeCheck, Clock } from 'lucide-react';
import { Avatar, Badge, Button, Card } from './ui';
import { inr } from '../utils/storage';

export default function DoctorCard({ doctor, selected = false, onHover }) {
  return (
    <Card
      onMouseEnter={() => onHover?.(doctor)}
      className={`p-4 transition hover:shadow-md ${selected ? 'ring-2 ring-emerald-400' : ''}`}
    >
      <div className="flex gap-4">
        <Avatar name={doctor.name} size={56} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-bold text-slate-900 text-lg">{doctor.name}</h3>
              <p className="text-sm font-medium text-emerald-700">{doctor.specialization}</p>
            </div>
            {doctor.verified && (
              <Badge tone="green"><BadgeCheck size={12} /> Verified</Badge>
            )}
          </div>

          <p className="mt-1 text-xs text-slate-500">{doctor.qualification}</p>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1"><Clock size={12} /> {doctor.experience} yrs exp</span>
            <span className="inline-flex items-center gap-1"><MapPin size={12} /> {doctor.area} · {doctor.distanceKm} km</span>
            {doctor.rating > 0 && (
              <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                <Star size={12} fill="currentColor" /> {doctor.rating} ({doctor.reviews})
              </span>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <p className="text-lg font-bold text-slate-800">
              {inr(doctor.fee)} <span className="text-xs font-normal text-slate-400">/ consult</span>
            </p>
            
            {/* यहाँ लिंक बिल्कुल सही है */}
            <Link to={`/doctors/${doctor.id}`}>
              <Button className="!px-4 !py-2 !text-sm">Book Now</Button>
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );
}