import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { Badge, Button, Card, EmptyState, statusTone } from '../../components/ui';
import { prettyDate, today } from '../../utils/storage';

const NEXT = { Confirmed: 'Waiting', Waiting: 'Completed' };

export default function DoctorAppointments() {
  const { user } = useAuth();
  const { appointments } = useAppData();
  const [filter, setFilter] = useState('today');

  const mine = appointments
    .filter((a) => a.doctorId === user?.doctorId)
    .filter((a) => (filter === 'today' ? a.date === today() : a.date > today()))
    .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-slate-900">Appointments & Queue</h1>

      <div className="flex gap-2">
        {['today', 'upcoming'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold capitalize ${
              filter === f ? 'bg-brand-600 text-white' : 'border border-slate-200 bg-white text-slate-600'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {mine.length === 0 ? (
        <EmptyState title="No appointments in this view" />
      ) : (
        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Date & time</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {mine.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3 font-semibold text-slate-500">{a.queueNo}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-800">{a.patientName}</p>
                    <p className="text-xs text-slate-400">{a.patientCode}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{prettyDate(a.date)}<br /><span className="text-xs text-slate-400">{a.time}</span></td>
                  <td className="px-4 py-3"><Badge tone={statusTone(a.status)}>{a.status}</Badge></td>
                  <td className="px-4 py-3 text-right">
                    {NEXT[a.status] ? (
                      <Button variant="outline" className="!px-3 !py-1.5 !text-xs">
                        Mark {NEXT[a.status]}
                      </Button>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}