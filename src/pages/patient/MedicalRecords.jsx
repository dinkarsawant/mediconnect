import { useState } from 'react';
import { Download, FileText, FlaskConical, Plus, Upload } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { Badge, Button, Card, EmptyState, Field, Input, Modal, Select } from '../../components/ui';
import { prettyDate } from '../../utils/storage';

export default function MedicalRecords() {
  const { user } = useAuth();
  const { records = [], prescriptions = [], addRecord } = useAppData();
  const [tab, setTab] = useState('reports');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: '', category: 'Lab Report', lab: '' });

  // अगर डेटा undefined है तो खाली एरे लें
  const safeRecords = Array.isArray(records) ? records : [];
  const safePrescriptions = Array.isArray(prescriptions) ? prescriptions : [];

  const myRecords = safeRecords.filter((r) => r.patientId === (user?.uid || user?.id));
  const myRx = safePrescriptions.filter((p) => p.patientId === (user?.uid || user?.id));

  const upload = (e) => {
    e.preventDefault();
    if (!form.title) return;
    addRecord({ ...form, patientId: user?.uid || user?.id });
    setForm({ title: '', category: 'Lab Report', lab: '' });
    setOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Medical Records</h1>
          <p className="text-sm text-slate-500">Prescriptions, lab reports and documents in one place.</p>
        </div>
        <Button onClick={() => setOpen(true)}><Upload size={16} /> Upload record</Button>
      </div>

      <div className="flex gap-2">
        {[['reports', 'Lab Reports'], ['prescriptions', 'Prescriptions']].map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === k ? 'bg-emerald-600 text-white' : 'border border-slate-200 bg-white text-slate-600'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'prescriptions' ? (
        myRx.length === 0 ? (
          <EmptyState title="No prescriptions yet" description="Prescriptions issued by your doctor will appear here." />
        ) : (
          <div className="space-y-3">
            {myRx.map((rx) => (
              <Card key={rx.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900">{rx.diagnosis || 'General Consultation'}</p>
                    <p className="text-sm text-slate-500">{rx.doctorName || 'Doctor'} · {prettyDate(rx.date)}</p>
                  </div>
                  <Badge tone="blue">{rx.id}</Badge>
                </div>
                <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 font-sans text-sm text-slate-700">{rx.medicines || 'No medicines prescribed'}</pre>
              </Card>
            ))}
          </div>
        )
      ) : myRecords.length === 0 ? (
        <EmptyState title="No records found" description="Upload a record to get started." />
      ) : (
        <div className="space-y-3">
          {myRecords.map((r) => (
            <Card key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-50 text-sky-600">
                  <FlaskConical size={18} />
                </span>
                <div>
                  <p className="font-semibold text-slate-800">{r.title}</p>
                  <p className="text-xs text-slate-500">{r.lab || 'Clinic'} · {prettyDate(r.date)}</p>
                </div>
              </div>
              <Button variant="outline" className="!py-1.5 !text-xs"><Download size={12} /> Download</Button>
            </Card>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Upload a record">
        <form onSubmit={upload} className="space-y-3">
          <Field label="Record title"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Thyroid Profile" /></Field>
          <Field label="Category">
            <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option>Lab Report</option><option>Document</option>
            </Select>
          </Field>
          <Field label="Lab / facility"><Input value={form.lab} onChange={(e) => setForm({ ...form, lab: e.target.value })} /></Field>
          <Button type="submit" className="w-full"><Plus size={16} /> Save record</Button>
        </form>
      </Modal>
    </div>
  );
}