// src/services/appointmentService.js
import { supabase } from './supabaseClient';

export function mapAppointmentRow(row) {
  const rawDate = row.appointment_date || row.date || '';
  const date =
    typeof rawDate === 'string' && rawDate.includes('T')
      ? rawDate.slice(0, 10)
      : rawDate;

  return {
    id: row.id,
    patientId: row.patient_id || row.patientId || '',
    patientName: row.patient_name || row.patientName || '',
    patientCode: row.patient_code || row.patientCode || '',
    doctorId: row.doctor_id || row.doctorId || '',
    doctorName: row.doctor_name || row.doctorName || 'Doctor',
    specialization: row.specialization || 'General Physician',
    clinic: row.clinic || 'MediConnect Clinic',
    date,
    time: row.appointment_time || row.time || '10:00 AM',
    fee: Number(row.fee ?? 500),
    reason: row.reason || 'Consultation',
    status: String(row.status || 'pending').toLowerCase(),
    createdAt: row.created_at || row.createdAt || '',
  };
}

export async function fetchPatientAppointments(patientId) {
  const { data, error } = await supabase
    .from('appointments')
    .select('*')
    .eq('patient_id', patientId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data || []).map(mapAppointmentRow);
}

export async function fetchAppointmentById(id) {
  const { data, error } = await supabase
    .from('appointments')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data ? mapAppointmentRow(data) : null;
}

export async function bookAppointment({
  patient,
  doctor,
  date,
  time,
  fee = 500,
  reason = 'Consultation',
}) {
  const patientId = patient?.uid || patient?.id;
  if (!patientId) {
    throw new Error('Please log in before booking an appointment.');
  }

  const payload = {
    patient_id: patientId,
    patient_name: patient?.name || patient?.full_name || 'Patient',
    patient_code: patient?.patientCode || `MC-${String(patientId).slice(0, 5).toUpperCase()}`,
    doctor_id: String(doctor?.id || doctor?.doctorId || 'doctor'),
    doctor_name: doctor?.name || 'Doctor',
    specialization: doctor?.specialization || 'General Physician',
    clinic: doctor?.clinic || doctor?.hospital || 'MediConnect Clinic',
    appointment_date: date,
    appointment_time: time,
    fee: Number(fee || 500),
    reason,
    status: 'pending',
  };

  const { data, error } = await supabase
    .from('appointments')
    .insert(payload)
    .select()
    .single();

  if (error) throw error;
  return mapAppointmentRow(data);
}