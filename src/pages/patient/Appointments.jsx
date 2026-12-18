// src/pages/patient/Appointments.jsx
import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { Link } from 'react-router-dom';
import { FileText, Video } from 'lucide-react';
import { Card, Badge, Button } from '../../components/ui';
import { prettyDate } from '../../utils/storage';
import { fetchPatientAppointments } from '../../services/appointmentService';

export default function Appointments() {
  const { user } = useAuth();
  const { appointments: localAppointments = [] } = useAppData();

  const [myApps, setMyApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const patientId = user?.uid || user?.id;

  const loadAppointments = async () => {
    setLoading(true);
    setError('');

    try {
      let dbApps = [];
      if (patientId) {
        dbApps = await fetchPatientAppointments(patientId);
      }

      // Fallback to local demo appointments only if DB has none
      const localForUser = localAppointments.filter(
        (a) => !patientId || a.patientId === patientId
      );

      setMyApps(dbApps.length > 0 ? dbApps : localForUser);
    } catch (err) {
      console.error('Appointments fetch error:', err);
      setError(err.message || 'Failed to load appointments');
      setMyApps(localAppointments.filter((a) => a.patientId === patientId));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, [patientId]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">My Appointments</h1>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-slate-500">Loading appointments...</p>
      ) : myApps.length === 0 ? (
        <p className="text-slate-500">No appointments booked yet.</p>
      ) : (
        <div className="space-y-3">
          {myApps.map((a) => (
            <Card
              key={a.id}
              className="p-5 flex flex-col sm:flex-row justify-between sm:items-center gap-4"
            >
              <div>
                <p className="font-bold text-lg text-slate-800">{a.doctorName}</p>
                <p className="text-sm text-slate-500">
                  {a.specialization} · {a.clinic}
                </p>
                <p className="text-sm text-slate-700 font-medium mt-1">
                  {a.date ? prettyDate(a.date) : 'Date TBD'} at {a.time || 'TBD'}
                </p>
                <p className="text-xs text-slate-400 mt-1">ID: {a.id}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  tone={
                    a.status === 'approved'
                      ? 'green'
                      : a.status === 'pending'
                      ? 'amber'
                      : 'red'
                  }
                >
                  {String(a.status || 'pending').toUpperCase()}
                </Badge>

                <Link to={`/patient/consultation/${a.id}`}>
                  <Button className="!py-1.5 !text-xs flex items-center">
                    <Video size={14} className="mr-1" /> Video Consultation
                  </Button>
                </Link>

                <Link to={`/patient/receipt/${a.id}`}>
                  <Button variant="outline" className="!py-1.5 !text-xs">
                    <FileText size={14} className="mr-1" /> Receipt
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}