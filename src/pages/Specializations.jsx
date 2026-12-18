// src/pages/Specializations.jsx
import { Link } from 'react-router-dom';
import { 
  Stethoscope, Heart, Brain, Baby, Eye, Bone, Activity, 
  ShieldPlus, Smile, Ear, Syringe, Microscope 
} from 'lucide-react';

const SPECIALTIES = [
  { name: 'General Physician', icon: Stethoscope, color: 'bg-blue-50 text-blue-600', desc: 'Fever, infections, general checkups' },
  { name: 'Cardiologist', icon: Heart, color: 'bg-rose-50 text-rose-600', desc: 'Heart health, BP, cholesterol' },
  { name: 'Neurologist', icon: Brain, color: 'bg-purple-50 text-purple-600', desc: 'Migraine, seizures, nerve issues' },
  { name: 'Pediatrician', icon: Baby, color: 'bg-amber-50 text-amber-600', desc: 'Child health, vaccinations' },
  { name: 'Ophthalmologist', icon: Eye, color: 'bg-cyan-50 text-cyan-600', desc: 'Eye care, vision, cataract' },
  { name: 'Orthopedic', icon: Bone, color: 'bg-slate-100 text-slate-700', desc: 'Bone, joint, spine issues' },
  { name: 'Dermatologist', icon: ShieldPlus, color: 'bg-emerald-50 text-emerald-600', desc: 'Skin, hair, acne' },
  { name: 'Dentist', icon: Smile, color: 'bg-teal-50 text-teal-600', desc: 'Teeth, gums, oral care' },
  { name: 'ENT Specialist', icon: Ear, color: 'bg-orange-50 text-orange-600', desc: 'Ear, nose, throat issues' },
  { name: 'Gynecologist', icon: Activity, color: 'bg-pink-50 text-pink-600', desc: 'Women\'s health, pregnancy' },
  { name: 'Psychiatrist', icon: Brain, color: 'bg-indigo-50 text-indigo-600', desc: 'Mental health, anxiety, sleep' },
  { name: 'Endocrinologist', icon: Microscope, color: 'bg-lime-50 text-lime-600', desc: 'Diabetes, thyroid, hormones' },
];

export default function Specializations() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-4">Browse by Specialization</h1>
        <p className="text-slate-500 max-w-2xl mx-auto">
          Find the right expert for your health needs. Choose from over 20+ medical specialties.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {SPECIALTIES.map((spec, i) => (
          <Link 
            to={`/find-doctors?spec=${encodeURIComponent(spec.name)}`} 
            key={i}
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all group"
          >
            <div className={`h-14 w-14 rounded-2xl flex items-center justify-center mb-4 ${spec.color} group-hover:scale-110 transition-transform`}>
              <spec.icon size={28} />
            </div>
            <h3 className="font-bold text-slate-800 text-lg mb-1">{spec.name}</h3>
            <p className="text-sm text-slate-500">{spec.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}