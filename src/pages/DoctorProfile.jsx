// src/pages/DoctorProfile.jsx
import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  MapPin,
  Clock,
  Star,
  BadgeCheck,
  GraduationCap,
  ChevronLeft,
  Calendar,
} from 'lucide-react';
import { getDoctor } from '../data/doctors';
import { useAuth } from '../context/AuthContext';
import { Avatar, Badge, Button, Card, Modal } from '../components/ui';
import { inr, today, prettyDate } from '../utils/storage';
import { bookAppointment as bookAppointmentSupabase } from '../services/appointmentService';

export default function DoctorProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const doctor = getDoctor(id);

  const [date, setDate] = useState(today());
  const [time, setTime] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');

  if (!doctor) return <div className="p-20 text-center">Doctor not found</div>;

  const handleBook = async () => {
    setError('');

    // 1. Check login
    if (!user) {
      alert('Please login first to book an appointment.');
      navigate('/login');
      return;
    }

    // 2. Check time slot
    if (!time) {
      alert('Please select a time slot.');
      return;
    }

    setBooking(true);

    try {
      // 3. Save appointment to Supabase and get real UUID record back
      const newAppt = await bookAppointmentSupabase({
        patient: user,
        doctor,
        date,
        time,
        fee: doctor.fee || 500,
        reason: 'Consultation',
      });

      // 4. Open success modal with Supabase appointment
      setConfirm(newAppt);
    } catch (err) {
      console.error('Booking error:', err);
      setError(err.message || 'Failed to book appointment. Please try again.');
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link
        to="/find-doctors"
        className="mb-6 inline-flex items-center gap-1 text-sm font-bold text-emerald-600 hover:underline"
      >
        <ChevronLeft size={16} /> Back to Search
      </Link>

      <Card className="p-6 md:p-8">
        <div className="flex flex-col md:flex-row gap-6">
          <Avatar name={doctor.name} size={100} />

          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900">{doctor.name}</h1>
              {doctor.verified && (
                <Badge tone="green">
                  <BadgeCheck size={14} /> Verified
                </Badge>
              )}
            </div>
            <p className="text-emerald-600 font-medium text-lg">
              {doctor.specialization}
            </p>
            <p className="mt-1 text-sm text-slate-500 flex items-center gap-1">
              <GraduationCap size={16} /> {doctor.qualification}
            </p>

            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600 font-medium">
              <span className="flex items-center gap-1">
                <Clock size={16} className="text-blue-500" /> {doctor.experience}{' '}
                Years Exp.
              </span>
              <span className="flex items-center gap-1">
                <MapPin size={16} className="text-rose-500" /> {doctor.area} (
                {doctor.distanceKm} km)
              </span>
              <span className="flex items-center gap-1 text-amber-600">
                <Star size={16} fill="currentColor" /> {doctor.rating} (
                {doctor.reviews} reviews)
              </span>
            </div>
          </div>

          <div className="md:text-right border-t md:border-t-0 md:border-l border-slate-200 pt-4 md:pt-0 md:pl-6">
            <p className="text-sm text-slate-500">Consultation Fee</p>
            <p className="text-3xl font-bold text-slate-900">
              {inr(doctor.fee)}
            </p>
          </div>
        </div>

        <hr className="my-6 border-slate-200" />

        <div className="grid gap-8 md:grid-cols-2">
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-800">
              About Doctor &amp; Clinic
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Dr. {doctor.name.split(' ')[1]} is a highly experienced{' '}
              {doctor.specialization} with over {doctor.experience} years of
              practice. They specialize in providing comprehensive care at{' '}
              {doctor.clinic}.
            </p>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-sm">
              <p className="font-bold text-slate-800 mb-1">Clinic Location:</p>
              <p className="text-slate-600">
                {doctor.clinic}, {doctor.area}
              </p>
            </div>
          </div>

          <Card className="bg-emerald-50/50 p-5 border-emerald-100 shadow-none">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Calendar size={18} /> Book Appointment
            </h3>

            {error && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                {error}
              </div>
            )}

            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
              Select Date
            </label>
            <input
              type="date"
              min={today()}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setTime('');
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 mb-4"
            />

            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
              Available Slots
            </label>
            <div className="flex flex-wrap gap-2 mb-6">
              {[
                '10:00 AM',
                '11:00 AM',
                '12:00 PM',
                '02:00 PM',
                '04:30 PM',
                '06:00 PM',
                '07:30 PM',
              ].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setTime(s)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                    time === s
                      ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                      : 'border-slate-300 bg-white text-slate-600 hover:border-emerald-400'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            <Button
              onClick={handleBook}
              disabled={booking}
              className="w-full !py-3 text-lg"
            >
              {booking ? 'Booking...' : 'Confirm Booking'}
            </Button>
          </Card>
        </div>
      </Card>

      {/* Booking Success Modal */}
      <Modal
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title="Booking Request Sent!"
      >
        {confirm && (
          <div className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
              <BadgeCheck size={32} />
            </div>
            <p className="text-slate-600">
              Your appointment request with <b>{doctor.name}</b> for{' '}
              <b>{prettyDate(confirm.date)}</b> at <b>{confirm.time}</b> has been
              sent.
            </p>
            <p className="text-sm font-bold text-amber-600 bg-amber-50 p-2 rounded-lg">
              Status: Pending Doctor Approval
            </p>
            <div className="flex gap-2 pt-2">
              <Button
                className="flex-1"
                onClick={() => navigate(`/patient/receipt/${confirm.id}`)}
              >
                View Receipt
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => navigate('/patient/appointments')}
              >
                My Appointments
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}