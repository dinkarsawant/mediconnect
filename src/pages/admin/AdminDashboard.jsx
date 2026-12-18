import { useState } from 'react';
import { Users, Stethoscope, CalendarCheck, ShieldAlert, BadgeCheck, Ban } from 'lucide-react';
import { DOCTORS } from '../../data/doctors';
import { PATIENTS } from '../../data/seed';
import { useAppData } from '../../context/AppDataContext';
import { Avatar, Badge, Button, Card, StatCard, statusTone } from '../../components/ui';
import { prettyDate } from '../../utils/storage';

export default function AdminDashboard() {
  const { appointments } = useAppData();
  const [pending, setPending] = useState(DOCTORS.filter((d) => d.pending));

  const approve = (id) => setPending((p) => p.filter((d) => d.id !== id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Platform Overview</h1>
        <p className="text-sm text-slate-500">Manage patients, verify doctors and monitor appointments.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} label="Registered patients" value={PATIENTS.length} tone="brand" />
        <StatCard icon={Stethoscope} label="Verified doctors" value={DOCTORS.filter((d) => d.verified).length} tone="blue" />
        <StatCard icon={CalendarCheck} label="Appointments" value={appointments.length} tone="green" />
        <StatCard icon={ShieldAlert} label="Pending verifications" value={pending.length} tone="amber" />
      </div>

      <Card className="p-5">
        <h2 className="font-semibold text-slate-900">Doctor verification requests</h2>
        {pending.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No pending requests 🎉</p>
        ) : (
          <div className="mt-3 space-y-2">
            {pending.map((d) => (
              <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3">
                <div className="flex items-center gap-3">
                  <Avatar name={d.name} size={40} />
                  <div>
                    <p className="font-semibold text-slate-800">{d.name}</p>
                    <p className="text-xs text-slate-500">{d.specialization} · {d.qualification} · {d.area}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button className="!py-1.5 !text-xs" onClick={() => approve(d.id)}><BadgeCheck size={12} /> Approve</Button>
                  <Button variant="danger" className="!py-1.5 !text-xs" onClick={() => approve(d.id)}><Ban size={12} /> Reject</Button>
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="mt-3 text-xs text-slate-400">
          In production, verification must check medical council registration numbers against the official registry.
        </p>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-semibold text-slate-900">Recent appointments</h2>
          <div className="mt-3 space-y-2">
            {appointments.slice(0, 6).map((a) => (
              <div key={a.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm">
                <div>
                  <p className="font-medium text-slate-800">{a.patientName}</p>
                  <p className="text-xs text-slate-500">{a.doctorName} · {prettyDate(a.date)}</p>
                </div>
                <Badge tone={statusTone(a.status)}>{a.status}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="font-semibold text-slate-900">Audit log (sample)</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>🔎 Dr. Ananya Sharma viewed record of MC-10025</li>
            <li>📝 Prescription RX-1001 issued to MC-10025</li>
            <li>🔐 Patient MC-10026 revoked device sharing access</li>
            <li>✅ Doctor d4 verification approved by admin</li>
          </ul>
          <p className="mt-3 text-xs text-slate-400">
            Log every read/write of medical records with actor, patient, purpose and timestamp.
          </p>
        </Card>
      </div>
    </div>
  );
}