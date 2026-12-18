import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Search, MapPin, CalendarCheck, FileHeart, Activity, Bot, Apple, ShieldCheck, ArrowRight,
} from 'lucide-react';
import { Button, Card, Select } from '../components/ui';
import { AREAS, SPECIALIZATIONS } from '../data/doctors';

const FEATURES = [
  { icon: MapPin, title: 'Nearby Doctor Discovery', text: 'Find verified doctors by area, specialization and distance.' },
  { icon: CalendarCheck, title: 'Appointments & Queue', text: 'Book slots, get a receipt and track your live queue position.' },
  { icon: FileHeart, title: 'Smart Medical Records', text: 'Prescriptions, lab reports and history in one secure place.' },
  { icon: Activity, title: 'Health Monitoring', text: 'Heart rate, steps, sleep and activity trends over time.' },
  { icon: Bot, title: 'AI Health Assistant', text: 'General guidance and first aid info — with safety escalation.' },
  { icon: Apple, title: 'Diet & Workout', text: 'Daily meal plans, nutrition tracking and exercise routines.' },
];

export default function Home() {
  const navigate = useNavigate();
  const [area, setArea] = useState('Bhandup');
  const [spec, setSpec] = useState('All specialists');

  const search = () => {
    const params = new URLSearchParams({ area });
    if (spec !== 'All specialists') params.set('spec', spec);
    navigate(`/find-doctors?${params.toString()}`);
  };

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-teal-500">
        <div className="mx-auto max-w-7xl px-4 py-20 text-white">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            <ShieldCheck size={14} /> Your Health, Connected, Monitored and Managed
          </span>
          <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
            One platform for doctors, clinics and your complete health record.
          </h1>
          <p className="mt-4 max-w-2xl text-brand-50">
            Discover nearby specialists, book appointments, manage prescriptions,
            monitor your health and get safe AI-guided first-aid information.
          </p>

          <Card className="mt-8 max-w-3xl p-4">
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-500">Your area</label>
                <Select value={area} onChange={(e) => setArea(e.target.value)}>
                  {AREAS.map((a) => <option key={a}>{a}</option>)}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-500">Specialization</label>
                <Select value={spec} onChange={(e) => setSpec(e.target.value)}>
                  <option>All specialists</option>
                  {SPECIALIZATIONS.map((s) => <option key={s}>{s}</option>)}
                </Select>
              </div>
              <div className="flex items-end">
                <Button onClick={search} className="w-full">
                  <Search size={16} /> Search
                </Button>
              </div>
            </div>
          </Card>

          <div className="mt-6 flex flex-wrap gap-6 text-sm text-brand-50">
            <span>✓ Verified doctor profiles</span>
            <span>✓ Printable booking receipt</span>
            <span>✓ Consent-based health data</span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="text-center text-2xl font-bold text-slate-900">Everything in one healthcare platform</h2>
        <p className="mx-auto mt-2 max-w-2xl text-center text-slate-500">
          Ten integrated modules covering patients, doctors and administrators.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <Card key={title} className="p-5">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <Icon size={20} />
              </span>
              <h3 className="mt-3 font-semibold text-slate-900">{title}</h3>
              <p className="mt-1 text-sm text-slate-500">{text}</p>
            </Card>
          ))}
        </div>
      </section>

      <section id="specializations" className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-2xl font-bold text-slate-900">Browse by specialization</h2>
          <div className="mt-6 flex flex-wrap gap-2">
            {SPECIALIZATIONS.map((s) => (
              <Link
                key={s}
                to={`/find-doctors?spec=${encodeURIComponent(s)}`}
                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:border-brand-400 hover:text-brand-700"
              >
                {s}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="mx-auto max-w-7xl px-4 py-16">
        <Card className="grid gap-6 p-8 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Built for safe, consent-based care</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li>🔒 Explicit consent before health data is collected or shared.</li>
              <li>🩺 AI gives general information and first aid — never a diagnosis or prescription.</li>
              <li>🚨 Emergency symptoms are escalated to emergency services immediately.</li>
              <li>📋 Doctors only see records they are authorised to view, with audit logging.</li>
              <li>⚖️ Designed with India's DPDP Act and telemedicine guidance in mind.</li>
            </ul>
          </div>
          <div className="rounded-2xl bg-slate-50 p-6">
            <p className="text-sm font-semibold text-slate-800">Try the demo</p>
            <p className="mt-1 text-sm text-slate-500">
              Use the demo accounts on the login page to explore the patient, doctor and admin portals.
            </p>
            <Link to="/login"><Button className="mt-4">Open demo login <ArrowRight size={16} /></Button></Link>
          </div>
        </Card>
      </section>
    </div>
  );
}