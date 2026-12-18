import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, CalendarDays, FileText, Activity, Bot, Apple, Dumbbell,
  Users, Stethoscope, ShieldCheck, LogOut, HeartPulse, Map, Bell, Search, Siren
} from 'lucide-react';
// ✅ Correct relative path (only one level up)
import { useAuth } from '../context/AuthContext';
import { Avatar } from './ui';

const MENUS = {
  patient: [
    { to: '/patient', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/patient/appointments', label: 'Appointments', icon: CalendarDays },
    { to: '/patient/emergency', label: 'Emergency', icon: Siren },
    { to: '/patient/map', label: 'Live Map', icon: Map },
    { to: '/patient/records', label: 'Medical Records', icon: FileText },
    { to: '/patient/health', label: 'Health Monitoring', icon: Activity },
    { to: '/patient/assistant', label: 'AI Assistant', icon: Bot },
    { to: '/patient/diet', label: 'Diet & Nutrition', icon: Apple },
    { to: '/patient/workout', label: 'Workout Planner', icon: Dumbbell },
    { to: '/patient/profile', label: 'My Profile', icon: Users },
  ],
  doctor: [
    { to: '/doctor', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/doctor/patients', label: 'My Patients', icon: Users },
    { to: '/doctor/appointments', label: 'Appointments & Queue', icon: CalendarDays },
  ],
  admin: [
    { to: '/admin', label: 'Overview', icon: ShieldCheck, end: true },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const menu = MENUS[user?.role] || [];

  return (
    <div className="flex min-h-screen bg-slate-50/50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex shadow-sm z-10">
        <Link to="/" className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-600 text-white shadow-md shadow-emerald-200">
            <HeartPulse size={22} />
          </span>
          <span className="text-xl font-extrabold text-slate-800 tracking-tight">MediConnect</span>
        </Link>

        <nav className="flex-1 space-y-1 p-4 overflow-y-auto">
          <p className="px-3 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 mt-2">Main Menu</p>
          {menu.map(({ to, label, icon: Icon, end }) => {
            const isEmergency = label === 'Emergency';
            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-all duration-200 ${
                    isActive 
                      ? (isEmergency ? 'bg-red-50 text-red-700 border border-red-100 shadow-sm' : 'bg-emerald-50 text-emerald-700 shadow-sm border border-emerald-100')
                      : (isEmergency ? 'text-red-600 hover:bg-red-50' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900')
                  }`
                }
              >
                <Icon size={20} className="shrink-0" /> {label}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <div className="mb-3 flex items-center gap-3 px-2">
            <Avatar name={user?.name || 'User'} size={40} />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-800">{user?.name}</p>
              <p className="truncate text-xs font-medium text-emerald-600 capitalize bg-emerald-50 inline-block px-2 py-0.5 rounded-md mt-0.5">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={() => { logout(); navigate('/'); }}
            className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 bg-white/80 backdrop-blur-md px-4 sm:px-6">
          <div className="flex items-center gap-2 lg:hidden">
            <Link to="/" className="flex items-center gap-2 font-extrabold text-slate-800 text-lg">
              <HeartPulse size={20} className="text-emerald-600" /> MediConnect
            </Link>
          </div>
          
          <div className="hidden lg:flex items-center bg-slate-100 rounded-full px-4 py-2 w-96">
            <Search size={18} className="text-slate-400" />
            <input type="text" placeholder="Search doctors, records..." className="bg-transparent border-none outline-none text-sm ml-2 w-full text-slate-700 placeholder-slate-400" />
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <button className="relative p-2 text-slate-400 hover:bg-slate-100 rounded-full transition">
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 border border-white"></span>
            </button>
            <div className="h-6 w-px bg-slate-200"></div>
            <div className="flex items-center gap-2 cursor-pointer lg:hidden" onClick={() => navigate('/patient/profile')}>
              <Avatar name={user?.name || 'User'} size={32} />
            </div>
          </div>
        </header>

        {/* Mobile Navigation */}
        <div className="flex lg:hidden gap-2 overflow-x-auto border-b border-slate-200 bg-white px-3 py-2 no-scrollbar">
          {menu.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
                  isActive ? 'bg-emerald-600 text-white shadow-md' : 'bg-slate-50 text-slate-600'
                }`
              }
            >
              <Icon size={14} /> {label}
            </NavLink>
          ))}
          <button onClick={() => { logout(); navigate('/'); }} className="flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold bg-rose-50 text-rose-600">
            <LogOut size={14} /> Logout
          </button>
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}