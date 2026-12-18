// src/pages/doctor/DoctorConsultation.jsx
import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { JitsiMeeting } from '@jitsi/react-sdk';
import {
  ArrowLeft,
  Bot,
  FileText,
  HeartPulse,
  PhoneOff,
  Save,
  Stethoscope,
  Video,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../services/supabaseClient';
import {
  getOrCreateConsultation,
  markConsultationActive,
  saveConsultationSummary,
} from '../../services/consultationService';
import { getGeminiReply } from '../../services/aiService';
import { Badge, Button, Card } from '../../components/ui';

export default function DoctorConsultation() {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [appointment, setAppointment] = useState(null);
  const [patientProfile, setPatientProfile] = useState(null);
  const [consultation, setConsultation] = useState(null);
  const [notes, setNotes] = useState('');
  const [prescription, setPrescription] = useState('');
  const [aiSummary, setAiSummary] = useState('');
  const [inCall, setInCall] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

        if (apptErr || !appt) throw new Error('Appointment not found.');
        setAppointment(appt);

        if (appt.patient_id) {
          const { data: prof } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', appt.patient_id)
            .maybeSingle();
          setPatientProfile(prof || null);
        }

        const cons = await getOrCreateConsultation(appt);
        setConsultation(cons);
        setNotes(cons.doctor_notes || '');
        setPrescription(cons.prescription || '');
        setAiSummary(cons.ai_summary || '');
      } catch (err) {
        console.error(err);
        setError(err.message || 'Could not load consultation.');
      } finally {
        setLoading(false);
      }
    };

    if (appointmentId) load();
  }, [appointmentId]);

  const joinCall = async () => {
    if (!consultation) return;
    try {
      const updated = await markConsultationActive(consultation.id);
      setConsultation(updated);
    } catch (err) {
      console.warn(err);
    }
    setInCall(true);
  };

  const generateAISummary = async () => {
    if (!notes.trim()) {
      alert('Please enter clinical notes first.');
      return;
    }
    setGenerating(true);
    try {
      const prompt = `Create a concise clinical consultation summary and safe general prescription/advice draft for the doctor to review.
Patient: ${patientProfile?.full_name || appointment?.patient_name || 'Patient'}
Doctor: ${user?.name || 'Doctor'}
Doctor Notes: ${notes}
Return plain text with two sections: SUMMARY and PRESCRIPTION/ADVICE.`;

      const reply = await getGeminiReply(prompt);
      setAiSummary(reply.text || '');
    } catch (err) {
      console.error(err);
      setAiSummary('Could not generate AI summary right now. Please type it manually.');
    } finally {
      setGenerating(false);
    }
  };

  const saveAndComplete = async () => {
    if (!consultation) return;
    setSaving(true);
    try {
      const updated = await saveConsultationSummary(consultation.id, {
        doctorNotes: notes,
        aiSummary,
        prescription,
      });
      setConsultation(updated);
      alert('Consultation summary saved successfully.');
    } catch (err) {
      alert('Failed to save summary: ' + (err.message || 'Unknown error'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-10 text-center text-slate-500">Loading doctor consultation room...</div>;
  }

  if (error || !appointment || !consultation) {
    return (
      <div className="p-10 text-center space-y-3">
        <h2 className="text-xl font-bold text-slate-800">Consultation Not Found</h2>
        <p className="text-sm text-rose-600">{error}</p>
        <Link to="/doctor/appointments" className="text-emerald-600 font-semibold hover:underline">
          Back to Doctor Appointments
        </Link>
      </div>
    );
  }

  const doctorDisplayName = user?.name || user?.full_name || 'Dr. MediConnect';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/doctor/appointments"
          className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline"
        >
          <ArrowLeft size={16} /> Back to Appointments
        </Link>
        <Badge tone={consultation.status === 'completed' ? 'green' : 'blue'}>
          {consultation.status?.toUpperCase()}
        </Badge>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <Card className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Stethoscope size={18} className="text-emerald-600" />
                  Patient: {patientProfile?.full_name || appointment.patient_name || 'Patient'}
                </h1>
                <p className="text-xs text-slate-500">
                  Date: {appointment.appointment_date} · Time: {appointment.appointment_time}
                </p>
              </div>
              {!inCall && (
                <Button onClick={joinCall} className="flex items-center gap-2">
                  <Video size={16} /> Start Video Call
                </Button>
              )}
            </div>
          </Card>

          {inCall ? (
            <Card className="p-0 overflow-hidden">
              <div className="h-[60vh] bg-slate-900">
                <JitsiMeeting
                  domain="meet.jit.si"
                  roomName={consultation.room_name}
                  configOverwrite={{
                    startWithAudioMuted: false,
                    startWithVideoMuted: false,
                  }}
                  userInfo={{ displayName: doctorDisplayName }}
                  getIFrameRef={(ref) => {
                    ref.style.height = '60vh';
                    ref.style.width = '100%';
                  }}
                />
              </div>
              <div className="p-3 bg-slate-50 border-t flex justify-between items-center">
                <span className="text-xs text-slate-500">Room: {consultation.room_name}</span>
                <Button variant="outline" onClick={() => setInCall(false)} className="!py-1.5 text-xs">
                  <PhoneOff size={14} className="mr-1" /> Hide Video
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="p-6 text-center text-slate-500 text-sm">
              Click <b>Start Video Call</b> to join the patient in the secure consultation room.
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card className="p-4 space-y-2">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <HeartPulse size={16} className="text-rose-500" /> Patient Snapshot
            </h2>
            <p className="text-xs text-slate-600">
              <b>Name:</b> {patientProfile?.full_name || appointment.patient_name || 'Patient'}
            </p>
            <p className="text-xs text-slate-600">
              <b>Email:</b> {patientProfile?.email || '—'}
            </p>
            <p className="text-xs text-slate-600">
              <b>Phone:</b> {patientProfile?.phone || '—'}
            </p>
            <p className="text-xs text-slate-600">
              <b>Reason:</b> {appointment.reason || 'General Consultation'}
            </p>
          </Card>

          <Card className="p-4 space-y-3">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <FileText size={16} className="text-emerald-600" /> Clinical Notes
            </h2>
            <textarea
              rows={5}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Symptoms, observations, vitals discussed..."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-emerald-500"
            />

            <Button
              variant="soft"
              onClick={generateAISummary}
              disabled={generating}
              className="w-full flex items-center justify-center gap-2 !py-2 text-xs"
            >
              <Bot size={15} /> {generating ? 'Generating AI Summary...' : 'Generate AI Summary'}
            </Button>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                AI Summary (editable)
              </label>
              <textarea
                rows={4}
                value={aiSummary}
                onChange={(e) => setAiSummary(e.target.value)}
                placeholder="AI-generated summary will appear here..."
                className="w-full rounded-xl border border-slate-300 p-2.5 text-xs outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                Prescription / Advice
              </label>
              <textarea
                rows={4}
                value={prescription}
                onChange={(e) => setPrescription(e.target.value)}
                placeholder="Medicines, dosage, lifestyle advice..."
                className="w-full rounded-xl border border-slate-300 p-2.5 text-xs outline-none focus:border-emerald-500"
              />
            </div>

            <Button
              onClick={saveAndComplete}
              disabled={saving}
              className="w-full flex items-center justify-center gap-2"
            >
              <Save size={16} /> {saving ? 'Saving...' : 'Save & Complete Consultation'}
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}