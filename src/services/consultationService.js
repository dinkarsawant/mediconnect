// src/services/consultationService.js
import { supabase } from './supabaseClient';

export async function getOrCreateConsultation(appointment) {
  const roomName = `mediconnect-${String(appointment.id).slice(0, 12)}`;

  const { data: existing, error: fetchErr } = await supabase
    .from('consultations')
    .select('*')
    .eq('appointment_id', appointment.id)
    .maybeSingle();

  if (fetchErr) throw fetchErr;
  if (existing) return existing;

  const { data, error } = await supabase
    .from('consultations')
    .insert({
      appointment_id: appointment.id,
      patient_id: appointment.patientId || appointment.patient_id,
      doctor_id: String(appointment.doctorId || appointment.doctor_id || 'doctor'),
      room_name: roomName,
      status: 'waiting',
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function markConsultationActive(consultationId) {
  const { data, error } = await supabase
    .from('consultations')
    .update({
      status: 'active',
      started_at: new Date().toISOString(),
    })
    .eq('id', consultationId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function saveConsultationSummary(consultationId, { doctorNotes, aiSummary, prescription }) {
  const { data, error } = await supabase
    .from('consultations')
    .update({
      status: 'completed',
      ended_at: new Date().toISOString(),
      doctor_notes: doctorNotes,
      ai_summary: aiSummary,
      prescription,
    })
    .eq('id', consultationId)
    .select()
    .single();

  if (error) throw error;
  return data;
}