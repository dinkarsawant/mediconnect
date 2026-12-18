import { Link } from 'react-router-dom';
import { CalendarDays, HeartPulse, Footprints, Moon, ArrowRight, Bot, Apple, FileText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { Badge, Button, Card, EmptyState, StatCard, statusTone } from '../../components/ui';
import { today, prettyDate } from '../../utils/storage';

const QUICK = [
  { to: '/patient/assistant', icon: Bot, label: 'Ask AI Assistant', tone: 'bg-violet-50 text-violet-700' },
  { to: '/find-doctors', icon: CalendarDays, label: 'Book Appointment', tone: 'bg-brand-50 text-brand-700' },
  { to: '/patient/diet', icon: Apple, label: 'Today\'s Diet', tone: 'bg-amber-50 text-amber-700' },
  { to: '/patient/records', icon: FileText, label: 'My Records', tone: 'bg-sky-50 text-sky-700' },
];

export default function PatientDashboard() {
  const { user } = useAuth();
  const { appointments, readings } = useAppData();
  const latest = readings[readings.length - 1];

  const mine = appointments.filter((a) => a.patientId === user?.id && a.status !== 'Cancelled');
  const upcoming = mine.filter((a) => a.date >= today()).sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Hello, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="text-sm text-slate-500">
          Patient ID: {user?.patientCode} · Here's your health overview for today.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={HeartPulse} label="Heart rate" value={latest.heartRate} unit="BPM" tone="red" hint="Latest reading" />
        <StatCard icon={Footprints} label="Steps today" value={latest.steps.toLocaleString('en-IN')} tone="green" hint={`${latest.distance} km walked`} />
        <StatCard icon={Moon} label="Sleep last night" value={latest.sleep} unit="hrs" tone="blue" />
        <StatCard icon={CalendarDays} label="Upcoming visits" value={upcoming.length} tone="brand" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK.map(({ to, icon: Icon, label, tone }) => (
          <Link key={to} to={to}>
            <Card className="flex items-center gap-3 p-4 hover:shadow-md">
              <span className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}><Icon size={18} /></span>
              <span className="text-sm font-semibold text-slate-800">{label}</span>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-slate-900">Upcoming appointments</h2>
          <Link to="/patient/appointments" className="text-sm font-semibold text-brand-700">View all</Link>
        </div>

        <div className="mt-3 space-y-2">
          {upcoming.length === 0 ? (
            <EmptyState
              title="No upcoming appointments"
              description="Find a specialist near you and book a slot."
              action={<Link to="/find-doctors"><Button>Find doctors</Button></Link>}
            />
          ) : (
            upcoming.slice(0, 3).map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-slate-800">{a.doctorName || 'Doctor'} · {a.specialization}</p>
                  <p className="text-xs text-slate-500">{prettyDate(a.date)} at {a.time} · {a.clinic}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone="amber">Queue #{a.queueNo}</Badge>
                  <Badge tone={statusTone(a.status)}>{a.status}</Badge>
                  <Link to={`/patient/receipt/${a.id}`}>
                    <Button variant="outline" className="!px-3 !py-1.5 !text-xs">
                      Receipt <ArrowRight size={12} />
                    </Button>
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}