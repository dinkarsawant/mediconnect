// src/components/Layout.jsx
import { Link, NavLink, Outlet } from 'react-router-dom';
import { HeartPulse, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui';

// ✅ नेविगेशन लिंक्स को अपडेट कर दिया गया है
const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/find-doctors', label: 'Find Doctors' },
  { to: '/specializations', label: 'Specializations' },
  { to: '/about', label: 'About Us' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-600 text-white">
            <HeartPulse size={18} />
          </span>
          <span className="text-lg font-bold text-slate-900">
            Medi<span className="text-emerald-600">Connect</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'text-emerald-700' : 'text-slate-600 hover:bg-slate-100'}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Link to={`/${user.role}`}>
                <Button variant="soft">Dashboard</Button>
              </Link>
              <Button variant="outline" onClick={logout}>Logout</Button>
            </>
          ) : (
            <>
              <Link to="/login"><Button variant="ghost">Login</Button></Link>
              <Link to="/register"><Button>Get Started</Button></Link>
            </>
          )}
        </div>

        <button className="rounded-lg p-2 md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          {navLinks.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700">
              {l.label}
            </Link>
          ))}
          <div className="mt-2 flex gap-2">
            <Link to="/login" className="flex-1"><Button variant="outline" className="w-full">Login</Button></Link>
            <Link to="/register" className="flex-1"><Button className="w-full">Register</Button></Link>
          </div>
        </div>
      )}
    </header>
  );
}

export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1"><Outlet /></main>
    </div>
  );
}