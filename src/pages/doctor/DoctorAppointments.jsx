// src/pages/doctor/DoctorAppointments.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, CheckCircle2, Clock, Video } from 'lucide-react';
import { supabase } from '../../services/supabaseClient';
import { Badge, Button, Card } from '../../components/ui';
import { prettyDate } from '../../utils/storage';

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAppointments = async () => {
    setLoading(true);
    setError('');
    try {
      const { data, error: err } = await supabase
        .from('appointments')
        .select('*')
        .order('created_at', { ascending: false });

      if (err) throw err;
      setAppointments(data || []);
    } catch (e) {
      console.error(e);
      setError(e.message || 'Could not load appointments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const approveAppointment = async (id) => {
    try {
      const { error: err } = await supabase
        .from('appointments')
        .update({ status: 'approved' })
        .eq('id', id);

      if (err) throw err;
      await loadAppointments();
    } catch (e) {
      alert('Failed to approve: ' + (e.message || 'Unknown error'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Doctor Appointments</h1>
        <p className="text-sm text-slate-500">
          Approve patient bookings and launch secure video consultations.
        </p>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-slate-500">Loading appointments...</p>
      ) : appointments.length === 0 ? (
        <p className="text-slate-500">No appointments found.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {appointments.map((a) => {
            const status = String(a.status || 'pending').toLowerCase();
            return (
              <Card key={a.id} className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-bold text-slate-900">
                      {a.patient_name || 'Patient'}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {a.specialization} · {a.clinic || 'MediConnect Clinic'}
                    </p>
                  </div>
                  <Badge
                    tone={status === 'approved' ? 'green' : status === 'pending' ? 'amber' : 'red'}
                  >
                    {status.toUpperCase()}
                  </Badge>
                </div>

                <div className="space-y-1 text-xs text-slate-600">
                  <p className="flex items-center gap-1.5">
                    <CalendarDays size={14} /> {prettyDate(a.appointment_date)}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Clock size={14} /> {a.appointment_time || '—'}
                  </p>
                  <p className="text-slate-400">ID: {a.id}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  {status === 'pending' && (
                    <Button
                      variant="soft"
                      onClick={() => approveAppointment(a.id)}
                      className="!py-1.5 !text-xs flex items-center gap-1"
                    >
                      <CheckCircle2 size={14} /> Approve
                    </Button>
                  )}

                  <Link to={`/doctor/consultation/${a.id}`}>
                    <Button className="!py-1.5 !text-xs flex items-center gap-1">
                      <Video size={14} /> Start Video Consultation
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}