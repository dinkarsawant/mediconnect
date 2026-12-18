// src/context/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { save } from '../utils/storage';

const AuthContext = createContext(null);

// Kept for compatibility with any existing demo references
export const DEMO_ACCOUNTS = {
  patient: {
    id: 'p1',
    name: 'Rahul Patil',
    email: 'rahul@demo.com',
    role: 'patient',
    patientCode: 'MC-10025',
  },
  doctor: {
    id: 'd1',
    name: 'Dr. Ananya Sharma',
    email: 'ananya@demo.com',
    role: 'doctor',
    doctorId: 'd1',
  },
  admin: {
    id: 'a1',
    name: 'Platform Admin',
    email: 'admin@demo.com',
    role: 'admin',
  },
};

function mapProfileToUser(authUser, profile) {
  const role = profile?.role || authUser?.user_metadata?.role || 'patient';
  const name =
    profile?.full_name ||
    profile?.name ||
    authUser?.user_metadata?.full_name ||
    authUser?.user_metadata?.name ||
    (authUser?.email ? authUser.email.split('@')[0] : 'User');

  return {
    id: authUser?.id || profile?.id,
    name,
    email: authUser?.email || profile?.email || '',
    phone: profile?.phone || authUser?.user_metadata?.phone || '',
    role,
    specialization:
      profile?.specialization || authUser?.user_metadata?.specialization || '',
    patientCode:
      profile?.patient_code ||
      (role === 'patient' ? `MC-${String(authUser?.id || '10000').slice(0, 5).toUpperCase()}` : undefined),
    doctorId:
      profile?.doctor_id ||
      (role === 'doctor' ? authUser?.id : undefined),
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAndSetUser = async (authUser) => {
    if (!authUser) {
      setUser(null);
      localStorage.removeItem('mc_user');
      return null;
    }

    let profile = null;
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (!error && data) {
        profile = data;
      } else {
        // Auto-create profile row if trigger didn't run
        const newProfile = {
          id: authUser.id,
          full_name:
            authUser.user_metadata?.full_name ||
            authUser.user_metadata?.name ||
            authUser.email?.split('@')[0] ||
            'User',
          email: authUser.email || '',
          phone: authUser.user_metadata?.phone || '',
          role: authUser.user_metadata?.role || 'patient',
          specialization: authUser.user_metadata?.specialization || '',
        };

        const { data: created } = await supabase
          .from('profiles')
          .upsert(newProfile)
          .select()
          .single();

        profile = created || newProfile;
      }
    } catch (err) {
      console.warn('Profile fetch failed, using auth metadata:', err);
    }

    const mapped = mapProfileToUser(authUser, profile);
    setUser(mapped);
    save('mc_user', mapped);
    return mapped;
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      const { data } = await supabase.auth.getSession();
      const sessionUser = data?.session?.user || null;
      await fetchAndSetUser(sessionUser);
      setLoading(false);
    };

    init();

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        await fetchAndSetUser(session?.user || null);
        setLoading(false);
      }
    );

    return () => {
      listener?.subscription?.unsubscribe();
    };
  }, []);

  /**
   * Login with email + password using Supabase Auth.
   * Optional third param requestedRole is only used to guide/verify expected role.
   */
  const login = async (email, password, requestedRole) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: String(email).trim(),
      password: String(password),
    });

    if (error) {
      throw new Error(error.message || 'Login failed');
    }

    const mapped = await fetchAndSetUser(data.user);

    if (
      requestedRole &&
      mapped?.role &&
      requestedRole !== 'admin' &&
      mapped.role !== requestedRole
    ) {
      // Keep logged in, but warn caller via returned object
      return { ...mapped, roleMismatch: true, expectedRole: requestedRole };
    }

    return mapped;
  };

  /**
   * Register a new user (patient/doctor/admin) in Supabase and create profile row.
   */
  const register = async ({
    email,
    password,
    name,
    phone = '',
    role = 'patient',
    specialization = '',
  }) => {
    const { data, error } = await supabase.auth.signUp({
      email: String(email).trim(),
      password: String(password),
      options: {
        data: {
          full_name: name,
          name,
          phone,
          role,
          specialization: role === 'doctor' ? specialization : '',
        },
      },
    });

    if (error) throw new Error(error.message || 'Registration failed');

    if (data?.user) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        full_name: name,
        email: String(email).trim(),
        phone,
        role,
        specialization: role === 'doctor' ? specialization : '',
        patient_code:
          role === 'patient'
            ? `MC-${String(data.user.id).slice(0, 5).toUpperCase()}`
            : null,
        doctor_id: role === 'doctor' ? data.user.id : null,
      });
    }

    // If session exists (email confirmation off), set user immediately
    if (data?.session?.user) {
      return fetchAndSetUser(data.session.user);
    }

    return data;
  };

  /**
   * Update logged-in user's profile in Supabase profiles table.
   */
  const updateProfile = async (updates) => {
    const currentAuth = await supabase.auth.getUser();
    const authUser = currentAuth?.data?.user;
    if (!authUser) throw new Error('Not authenticated');

    const payload = {
      full_name: updates.name ?? updates.full_name,
      phone: updates.phone,
      specialization: updates.specialization,
      updated_at: new Date().toISOString(),
    };

    Object.keys(payload).forEach((k) => {
      if (payload[k] === undefined) delete payload[k];
    });

    const { data, error } = await supabase
      .from('profiles')
      .update(payload)
      .eq('id', authUser.id)
      .select()
      .single();

    if (error) throw new Error(error.message || 'Profile update failed');

    const mapped = mapProfileToUser(authUser, data);
    setUser(mapped);
    save('mc_user', mapped);
    return mapped;
  };

  const refreshUser = async () => {
    const { data } = await supabase.auth.getUser();
    return fetchAndSetUser(data?.user || null);
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn('Sign out warning:', err);
    }
    setUser(null);
    localStorage.removeItem('mc_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateProfile,
        refreshUser,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);