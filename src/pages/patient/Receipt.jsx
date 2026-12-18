import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Printer, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { Badge, Button, Card } from '../../components/ui';
import { inr, prettyDate } from '../../utils/storage';
import { fetchAppointmentById } from '../../services/appointmentService';

export default function Receipt() {
  const { id } = useParams();
  const { appointments = [] } = useAppData();
  const { user } = useAuth();

  const [appt, setAppt] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReceipt = async () => {
      setLoading(true);
      try {
        // 1. Try Supabase by UUID
        const dbAppt = await fetchAppointmentById(id);
        if (dbAppt) {
          setAppt(dbAppt);
          setLoading(false);
          return;
        }
      } catch (err) {
        console.warn('DB receipt lookup failed:', err);
      }

      // 2. Fallback to local AppData (for old IDs like MC-AP-25120)
      const localAppt = appointments.find((a) => String(a.id) === String(id));
      setAppt(localAppt || null);
      setLoading(false);
    };

    loadReceipt();
  }, [id, appointments]);

  if (loading) {
    return <div className="p-10 text-center text-slate-500">Loading receipt...</div>;
  }

  if (!appt) {
    return (
      <div className="p-10 text-center text-slate-500">
        <h2 className="text-xl font-bold mb-2">Receipt Not Found</h2>
        <p className="text-sm mb-4">
          This booking ID does not exist in Supabase or local storage.
        </p>
        <Link to="/patient/appointments" className="text-emerald-600 hover:underline">
          Go back to Appointments
        </Link>
      </div>
    );
  }

  const status = String(appt.status || 'pending').toLowerCase();

  const rows = [
    ['Patient', appt.patientName || user?.name || user?.full_name || 'Patient'],
    ['Patient ID', appt.patientCode || user?.patientCode || 'MC-GUEST'],
    ['Doctor', appt.doctorName || 'Doctor'],
    ['Specialization', appt.specialization || '—'],
    ['Clinic', appt.clinic || '—'],
    ['Appointment date', prettyDate(appt.date)],
    ['Appointment time', appt.time || '—'],
    ['Consultation Fee', inr(appt.fee ?? 500)],
    ['Booking ID', appt.id],
  ];

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div className="flex items-center justify-between">
        <Link
          to="/patient/appointments"
          className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700"
        >
          <ArrowLeft size={16} /> Back to Appointments
        </Link>
        <Button variant="outline" onClick={() => window.print()}>
          <Printer size={16} /> Print
        </Button>
      </div>

      <Card className="p-0 border-slate-200 overflow-hidden">
        <div className="bg-emerald-600 px-6 py-5 text-white">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-100">
            MediConnect
          </p>
          <h1 className="mt-1 text-lg font-bold">Appointment Receipt</h1>
        </div>
        <div className="p-6">
          <div className="mb-6 flex items-center gap-2 text-emerald-600 bg-emerald-50 p-3 rounded-lg">
            <CheckCircle2 size={20} />
            <span className="font-semibold flex-1">Booking {status.toUpperCase()}</span>
            <Badge tone={status === 'pending' ? 'amber' : 'green'}>{status}</Badge>
          </div>
          <dl className="divide-y divide-slate-100">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-3 text-sm">
                <dt className="text-slate-500 font-medium">{k}</dt>
                <dd className="text-right font-bold text-slate-800">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Card>
    </div>
  );
}