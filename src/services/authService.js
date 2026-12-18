// src/services/authService.js
import { supabase } from './supabaseClient';

function buildProfilePayload(user, overrides = {}) {
  const meta = user?.user_metadata || {};
  const role = overrides.role || meta.role || 'patient';
  const fullName =
    overrides.fullName ||
    overrides.full_name ||
    meta.full_name ||
    meta.name ||
    (user?.email ? user.email.split('@')[0] : 'User');

  const payload = {
    id: user.id,
    full_name: fullName,
    email: user.email || '',
    phone: overrides.phone ?? meta.phone ?? '',
    role,
    specialization:
      overrides.specialization ?? meta.specialization ?? '',
    patient_code:
      overrides.patient_code ??
      (role === 'patient'
        ? `MC-${String(user.id).slice(0, 5).toUpperCase()}`
        : null),
    doctor_id:
      overrides.doctor_id ??
      (role === 'doctor' ? user.id : null),
  };

  return payload;
}

export async function registerUser({
  name,
  email,
  phone = '',
  password,
  role = 'patient',
  specialization = '',
}) {
  const cleanEmail = String(email).trim();

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
    options: {
      data: {
        full_name: name || cleanEmail.split('@')[0],
        name: name || cleanEmail.split('@')[0],
        phone,
        role,
        specialization: role === 'doctor' ? specialization : '',
      },
    },
  });

  if (error) throw error;

  if (data?.user) {
    const payload = buildProfilePayload(data.user, {
      fullName: name,
      phone,
      role,
      specialization: role === 'doctor' ? specialization : '',
    });

    await supabase.from('profiles').upsert(payload);
  }

  return data;
}

// Alias used by newer auth code
export async function signUpUser(options) {
  return registerUser(options);
}

export async function loginUser(email, password) {
  const cleanEmail = String(email).trim();

  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });

  if (error) throw error;

  let profile = null;
  const { data: existingProfile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .single();

  if (profileError) {
    // Auto-create missing profile instead of failing login
    const payload = buildProfilePayload(data.user);
    const { data: created, error: upsertError } = await supabase
      .from('profiles')
      .upsert(payload)
      .select()
      .single();

    if (upsertError) {
      throw new Error(
        'Login successful, but profile could not be created: ' +
          upsertError.message
      );
    }
    profile = created;
  } else {
    profile = existingProfile;
  }

  return {
    user: data.user,
    profile,
  };
}

export async function signInUser({ email, password }) {
  return loginUser(email, password);
}

export async function logoutUser() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function signOutUser() {
  return logoutUser();
}

export async function getCurrentUser() {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  return data.user;
}

export async function getCurrentUserProfile() {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) return null;

  const user = data.user;
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (profileError && profileError.code !== 'PGRST116') {
    console.warn('Profile fetch warning:', profileError.message);
  }

  return {
    id: user.id,
    email: user.email,
    ...(profile || buildProfilePayload(user)),
  };
}

export async function updateUserProfile(userId, updates) {
  const payload = {
    full_name: updates.full_name ?? updates.name,
    phone: updates.phone,
    specialization: updates.specialization,
    updated_at: new Date().toISOString(),
  };

  Object.keys(payload).forEach((key) => {
    if (payload[key] === undefined) delete payload[key];
  });

  const { data, error } = await supabase
    .from('profiles')
    .update(payload)
    .eq('id', userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}