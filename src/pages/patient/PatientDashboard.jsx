import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { Calendar, Activity, FileText, Bot, Apple, Dumbbell, ChevronRight, HeartPulse, Footprints, Moon, Droplets } from 'lucide-react';

export default function PatientDashboard() {
  const { user } = useAuth();
  const { appointments = [] } = useAppData(); // डिफ़ॉल्ट खाली एरे ताकि क्रैश न हो

  // अपॉइंटमेंट्स को सेफ तरीके से फिल्टर करें
  const myApps = appointments.filter(a => a.patientId === (user?.uid || user?.id)) || [];

  return (
    <div className="space-y-6">
      {/* वेलकम बैनर */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-10">
          <HeartPulse size={200} />
        </div>
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">Good to see you, {user?.name?.split(' ')[0] || 'Patient'}!</h1>
          <p className="text-emerald-100 mb-6 max-w-md">
            Your health is looking good today. You have {myApps.filter(a => a.status === 'pending').length} pending appointments.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/find-doctors" className="bg-white text-emerald-700 px-5 py-2.5 rounded-xl font-bold text-sm shadow-sm hover:bg-emerald-50 transition">
              Book Appointment
            </Link>
            <Link to="/patient/assistant" className="bg-emerald-700/50 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-emerald-700/70 transition backdrop-blur-sm">
              Ask AI Assistant
            </Link>
          </div>
        </div>
      </div>

      {/* हेल्थ स्टैट्स */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-rose-50 text-rose-600 rounded-xl"><HeartPulse size={20} /></div>
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase">Heart Rate</p>
            <p className="text-lg font-bold text-slate-800">78 <span className="text-xs text-slate-400 font-normal">BPM</span></p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl"><Footprints size={20} /></div>
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase">Steps Today</p>
            <p className="text-lg font-bold text-slate-800">6,240</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl"><Moon size={20} /></div>
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase">Sleep</p>
            <p className="text-lg font-bold text-slate-800">7.5 <span className="text-xs text-slate-400 font-normal">hrs</span></p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-cyan-50 text-cyan-600 rounded-xl"><Droplets size={20} /></div>
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase">Water</p>
            <p className="text-lg font-bold text-slate-800">1.2 <span className="text-xs text-slate-400 font-normal">Liters</span></p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* हाल की अपॉइंटमेंट्स */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Calendar size={20} className="text-emerald-600" /> Recent Appointments
            </h2>
            <Link to="/patient/appointments" className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 flex items-center">
              View All <ChevronRight size={16} />
            </Link>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {myApps.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                <p>No appointments found.</p>
                <Link to="/find-doctors" className="text-emerald-600 font-bold text-sm mt-2 inline-block hover:underline">Find a Doctor</Link>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {myApps.slice(0, 3).map((appt) => (
                  <div key={appt.id} className="p-4 flex justify-between items-center hover:bg-slate-50 transition">
                    <div>
                      <p className="font-bold text-slate-800">{appt.doctorName}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{appt.date} at {appt.time}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                      appt.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 
                      appt.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'
                    }`}>
                      {appt.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* क्विक लिंक्स */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-800">Health Tools</h2>
          <div className="grid grid-cols-2 gap-3">
            <Link to="/patient/records" className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-emerald-300 text-center transition group">
              <FileText size={24} className="mx-auto text-blue-500 mb-2 group-hover:scale-110 transition-transform" />
              <p className="text-xs font-bold text-slate-700">Records</p>
            </Link>
            <Link to="/patient/diet" className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-emerald-300 text-center transition group">
              <Apple size={24} className="mx-auto text-rose-500 mb-2 group-hover:scale-110 transition-transform" />
              <p className="text-xs font-bold text-slate-700">Diet Plan</p>
            </Link>
            <Link to="/patient/workout" className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-emerald-300 text-center transition group">
              <Dumbbell size={24} className="mx-auto text-orange-500 mb-2 group-hover:scale-110 transition-transform" />
              <p className="text-xs font-bold text-slate-700">Workout</p>
            </Link>
            <Link to="/patient/health" className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-emerald-300 text-center transition group">
              <Activity size={24} className="mx-auto text-emerald-500 mb-2 group-hover:scale-110 transition-transform" />
              <p className="text-xs font-bold text-slate-700">Monitor</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}