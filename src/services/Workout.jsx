// src/pages/Workout.jsx
import { useState } from 'react';
import {
  Activity,
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Dumbbell,
  HeartPulse,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Badge, Card } from '../components/ui';

const DEFAULT_PLAN = {
  weekly: [
    { day: 'Mon', type: 'Cardio + Core' },
    { day: 'Tue', type: 'Strength (Upper Body)' },
    { day: 'Wed', type: 'Yoga / Mobility' },
    { day: 'Thu', type: 'Strength (Lower Body)' },
    { day: 'Fri', type: 'Brisk Walk / Cardio' },
    { day: 'Sat', type: 'Full Body Light Workout' },
    { day: 'Sun', type: 'Rest & Recovery' },
  ],
  tips: [
    'Warm up for 5–10 minutes before every session.',
    'Drink water before, during, and after your workout.',
    'Stop immediately if you feel chest pain or dizziness.',
  ],
};

export default function Workout() {
  const { user } = useAuth();
  const [activeSection, setActiveSection] = useState('week');

  const profile = {
    name: user?.name || user?.full_name || 'Patient',
    condition: user?.condition || 'General Fitness',
    role: user?.role || 'patient',
  };

  const plan = DEFAULT_PLAN;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Workout Planner</h1>
          <p className="text-sm text-slate-500">
            Weekly activity plan tailored to your general condition.
          </p>
        </div>
        <Badge tone="green">{profile.condition}</Badge>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'overview', label: 'Overview', icon: Activity },
          { id: 'week', label: 'Weekly Plan', icon: CalendarDays },
          { id: 'tips', label: 'Safety Tips', icon: HeartPulse },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveSection(id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeSection === id
                ? 'bg-emerald-600 text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-1">
          <div className="flex items-center gap-2">
            <Dumbbell className="text-emerald-600" size={18} />
            <h2 className="font-bold text-slate-900">Your Profile</h2>
          </div>
          <ul className="mt-4 space-y-2 text-sm text-slate-600">
            <li>
              <span className="font-semibold text-slate-800">Name:</span>{' '}
              {profile.name}
            </li>
            <li>
              <span className="font-semibold text-slate-800">Role:</span>{' '}
              {profile.role}
            </li>
            <li>
              <span className="font-semibold text-slate-800">Condition:</span>{' '}
              {profile.condition}
            </li>
          </ul>
          {profile.condition && (
            <p className="mt-3 border-t border-rose-200 pt-3 text-xs text-rose-800">
              Profile condition: {profile.condition}. Follow your doctor’s advice before starting any new exercise.
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          {activeSection === 'overview' && (
            <div className="space-y-3">
              <h2 className="font-bold text-slate-900">Overview</h2>
              <p className="text-sm text-slate-600">
                Aim for at least 30 minutes of moderate activity most days of the week.
                Combine cardio, strength, and mobility work, and include one full rest day.
              </p>
            </div>
          )}

          {activeSection === 'week' && (
            <div>
              <div className="mb-4 flex items-center gap-2">
                <CalendarDays className="text-emerald-600" size={20} />
                <h2 className="font-bold text-slate-900">Weekly Plan</h2>
              </div>
              <p className="mb-4 text-sm text-slate-500">
                A sample week. Move sessions around to fit your routine and keep recovery days.
              </p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {plan.weekly.map((day) => (
                  <div
                    key={day.day}
                    className={`rounded-xl border p-4 ${
                      day.type.includes('Rest')
                        ? 'border-slate-200 bg-slate-50'
                        : 'border-emerald-200 bg-emerald-50/40'
                    }`}
                  >
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      {day.day}
                    </p>
                    <p className="mt-2 font-bold text-slate-800">{day.type}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {day.type.includes('Rest')
                        ? 'Recovery matters too'
                        : 'Keep the effort moderate and stay hydrated'}
                    </p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs text-slate-500">
                This is a suggested template, not a fixed prescription. Adjust it to your body and medical advice.
              </p>
            </div>
          )}

          {activeSection === 'tips' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="text-amber-600" size={18} />
                <h2 className="font-bold text-slate-900">Safety Tips</h2>
              </div>
              <ul className="space-y-2 text-sm text-slate-600">
                {plan.tips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 text-emerald-600" size={16} />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}