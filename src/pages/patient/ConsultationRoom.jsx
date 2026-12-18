// src/pages/patient/ConsultationRoom.jsx
import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { JitsiMeeting } from '@jitsi/react-sdk';
import { ArrowLeft, CheckCircle2, FileText, PhoneOff, Video } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../services/supabaseClient';
import {
  getOrCreateConsultation,
  markConsultationActive,
} from '../../services/consultationService';
import { Badge, Button, Card } from '../../components/ui';
import { prettyDate } from '../../utils/storage';

export default function ConsultationRoom() {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [appointment, setAppointment] = useState(null);
  const [consultation, setConsultation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [inCall, setInCall] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { data: appt, error: apptErr } = await supabase
          .from('appointments')
          .select('*')
          .eq('id', appointmentId)
          .maybeSingle();

        if (apptErr || !appt) {
          throw new Error('Appointment not found.');
        }

        setAppointment(appt);
        const cons = await getOrCreateConsultation(appt);
        setConsultation(cons);
      } catch (err) {
        console.error(err);
        setError(err.message || 'Could not load consultation room.');
      } finally {
        setLoading(false);
      }
    };

    if (appointmentId) load();
  }, [appointmentId]);

  const handleJoinCall = async () => {
    if (!consultation) return;
    try {
      const updated = await markConsultationActive(consultation.id);
      setConsultation(updated);
      setInCall(true);
    } catch (err) {
      console.warn('Status update warning:', err);
      setInCall(true);
    }
  };

  if (loading) {
    return <div className="p-10 text-center text-slate-500">Loading consultation room...</div>;
  }

  if (error || !appointment || !consultation) {
    return (
      <div className="p-10 text-center space-y-3">
        <h2 className="text-xl font-bold text-slate-800">Consultation Unavailable</h2>
        <p className="text-sm text-rose-600">{error || 'Missing appointment data.'}</p>
        <Link to="/patient/appointments" className="text-emerald-600 font-semibold hover:underline">
          Back to My Appointments
        </Link>
      </div>
    );
  }

  const displayName = user?.name || user?.full_name || 'Patient';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/patient/appointments"
          className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline"
        >
          <ArrowLeft size={16} /> Back to Appointments
        </Link>

        <Badge tone={consultation.status === 'completed' ? 'green' : 'blue'}>
          {consultation.status?.toUpperCase() || 'WAITING'}
        </Badge>
      </div>

      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Virtual Consultation with {appointment.doctor_name}
            </h1>
            <p className="text-sm text-slate-500">
              {appointment.specialization} · {appointment.clinic || 'MediConnect Clinic'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Scheduled: {appointment.appointment_date ? prettyDate(appointment.appointment_date) : 'Today'}{' '}
              at {appointment.appointment_time || 'Scheduled time'}
            </p>
          </div>

          {!inCall && consultation.status !== 'completed' && (
            <Button onClick={handleJoinCall} className="flex items-center gap-2 !py-2.5">
              <Video size={18} /> Join Video Call
            </Button>
          )}

          {consultation.status === 'completed' && (
            <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
              <CheckCircle2 size={18} /> Consultation Completed
            </div>
          )}
        </div>
      </Card>

      {consultation.status === 'completed' ? (
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 text-emerald-700 font-bold">
            <FileText size={18} /> Consultation Summary & Prescription
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase text-slate-500">Doctor Notes</h3>
            <p className="text-sm text-slate-700 mt-1 whitespace-pre-wrap">
              {consultation.doctor_notes || 'No notes recorded.'}
            </p>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase text-slate-500">AI Summary</h3>
            <p className="text-sm text-slate-700 mt-1 whitespace-pre-wrap">
              {consultation.ai_summary || 'No summary available.'}
            </p>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase text-slate-500">Prescription / Advice</h3>
            <p className="text-sm text-slate-700 mt-1 whitespace-pre-wrap">
              {consultation.prescription || 'No prescription added.'}
            </p>
          </div>
        </Card>
      ) : inCall ? (
        <Card className="p-0 overflow-hidden border-slate-200">
          <div className="h-[70vh] w-full bg-slate-900">
            <JitsiMeeting
              domain="meet.jit.si"
              roomName={consultation.room_name}
              configOverwrite={{
                startWithAudioMuted: false,
                startWithVideoMuted: false,
                disableModeratorIndicator: true,
                enableWelcomePage: false,
              }}
              interfaceConfigOverwrite={{
                DISABLE_JOIN_LEAVE_NOTIFICATIONS: true,
                SHOW_JITSI_WATERMARK: false,
              }}
              userInfo={{ displayName }}
              onApiReady={(externalApi) => {
                externalApi.addListener('videoConferenceLeft', () => {
                  setInCall(false);
                  navigate('/patient/appointments');
                });
              }}
              getIFrameRef={(iframeRef) => {
                iframeRef.style.height = '70vh';
                iframeRef.style.width = '100%';
              }}
            />
          </div>
          <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
            <span className="text-xs text-slate-500">
              Room ID: <b>{consultation.room_name}</b>
            </span>
            <Button variant="outline" onClick={() => setInCall(false)} className="!py-1.5 text-xs flex items-center gap-1">
              <PhoneOff size={14} /> Close Call View
            </Button>
          </div>
        </Card>
      ) : (
        <Card className="p-6 text-center space-y-3">
          <div className="mx-auto h-14 w-14 rounded-full bg-emerald-100 text-emerald-700 grid place-items-center">
            <Video size={26} />
          </div>
          <h2 className="text-lg font-bold text-slate-800">Waiting Room</h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Your secure consultation room is ready. Click below to join the video call with your doctor.
          </p>
          <Button onClick={handleJoinCall} className="mx-auto flex items-center gap-2">
            <Video size={16} /> Start Video Consultation
          </Button>
        </Card>
      )}
    </div>
  );
}