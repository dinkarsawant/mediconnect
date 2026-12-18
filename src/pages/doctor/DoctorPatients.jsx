import { useState } from 'react';
import { Search, FilePlus2 } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { Avatar, Badge, Button, Card, Field, Input, Modal, Textarea } from '../../components/ui';
import { prettyDate } from '../../utils/storage';

export default function DoctorPatients() {
  const { appointments, prescriptions, addPrescription, getPatient } = useAppData();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(null);
  const [form, setForm] = useState({ diagnosis: '', medicines: '', advice: '' });
  const [saved, setSaved] = useState(null);

  const patientIds = [...new Set(appointments.map((a) => a.patientId))];
  const patients = patientIds
    .map((id) => {
      const p = getPatient(id) || { id, name: appointments.find((a) => a.patientId === id)?.patientName, code: '' };
      const visits = appointments.filter((a) => a.patientId === id);
      return { ...p, visits: visits.length, lastVisit: visits.map((v) => v.date).sort().pop() };
    })
    .filter((p) => p.name?.toLowerCase().includes(q.toLowerCase()));

  const save = (e) => {
    e.preventDefault();
    if (!form.diagnosis) return;
    const rx = addPrescription({ ...form, patientId: active.id, patientName: active.name, doctorId: 'd1', doctorName: 'Dr. Ananya Sharma' });
    setSaved(rx);
    setForm({ diagnosis: '', medicines: '', advice: '' });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Patients</h1>
          <p className="text-sm text-slate-500">Only patients with an appointment history with you are listed.</p>
        </div>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-3 text-slate-400" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search patient…" className="!pl-9 w-64" />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {patients.map((p) => (
          <Card key={p.id} className="p-4">
            <div className="flex items-center gap-3">
              <Avatar name={p.name} size={42} />
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-800">{p.name}</p>
                <p className="text-xs text-slate-500">{p.code || p.id} · {p.age || '—'} yrs</p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
              <span>{p.visits} visit{p.visits > 1 ? 's' : ''}</span>
              <span>Last: {p.lastVisit ? prettyDate(p.lastVisit) : '—'}</span>
            </div>
            <Button variant="outline" className="mt-3 w-full !py-1.5 !text-xs" onClick={() => { setActive(p); setSaved(null); }}>
              View record
            </Button>
          </Card>
        ))}
      </div>

      <Modal open={!!active} onClose={() => setActive(null)} title={active ? `${active.name} — medical record` : ''} wide>
        {active && (
          <div className="space-y-4">
            <div className="grid gap-2 sm:grid-cols-2 text-sm">
              <p><span className="text-slate-500">Patient ID:</span> <b>{active.code || active.id}</b></p>
              <p><span className="text-slate-500">Blood group:</span> <b>{active.bloodGroup || '—'}</b></p>
              <p><span className="text-slate-500">Allergies:</span> <b>{active.allergies?.join(', ') || 'None recorded'}</b></p>
              <p><span className="text-slate-500">Conditions:</span> <b>{active.conditions?.join(', ') || 'None recorded'}</b></p>
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-800">Previous prescriptions</p>
              <div className="mt-2 space-y-2">
                {prescriptions.filter((r) => r.patientId === active.id).length === 0 && (
                  <p className="text-sm text-slate-400">No prescriptions recorded.</p>
                )}
                {prescriptions.filter((r) => r.patientId === active.id).map((r) => (
                  <div key={r.id} className="rounded-xl bg-slate-50 p-3 text-sm">
                    <p className="font-semibold text-slate-800">{r.diagnosis} <span className="text-xs font-normal text-slate-400">· {prettyDate(r.date)}</span></p>
                    <pre className="mt-1 whitespace-pre-wrap font-sans text-slate-600">{r.medicines}</pre>
                  </div>
                ))}
              </div>
            </div>

            <hr className="border-slate-200" />

            <form onSubmit={save} className="space-y-3">
              <p className="text-sm font-semibold text-slate-800">Write a new prescription</p>
              <Field label="Diagnosis"><Input value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} placeholder="e.g. Allergic dermatitis" /></Field>
              <Field label="Medicines & dosage" hint="One per line">
                <Textarea rows={4} value={form.medicines} onChange={(e) => setForm({ ...form, medicines: e.target.value })} placeholder="Cetirizine 10mg — 1 at night for 5 days" />
              </Field>
              <Field label="Advice"><Textarea rows={2} value={form.advice} onChange={(e) => setForm({ ...form, advice: e.target.value })} /></Field>
              <Button type="submit"><FilePlus2 size={16} /> Issue prescription</Button>
              {saved && (
                <p className="text-sm font-medium text-emerald-600">
                  Prescription {saved.id} saved. The patient can now see it in their records.
                </p>
              )}
            </form>

            <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-700">
              Access to this record is logged. Only view records for patients you are treating.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}