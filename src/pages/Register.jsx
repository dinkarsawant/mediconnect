// src/pages/Register.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HeartPulse } from 'lucide-react';
import { signUpUser, signInUser, getCurrentUserProfile } from '../services/authService';
import { Button, Card, Input } from '../components/ui';

export default function Register() {
  const navigate = useNavigate();
  const [role, setRole] = useState('patient');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signUpUser({
        email,
        password,
        fullName,
        phone,
        role,
        specialization: role === 'doctor' ? specialization : '',
      });

      // Auto sign-in after registration (when email confirmation is OFF)
      try {
        await signInUser({ email, password });
        const profile = await getCurrentUserProfile();
        navigate(profile?.role === 'doctor' ? '/doctor/dashboard' : '/patient/dashboard');
      } catch {
        navigate('/login');
      }
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md p-6 space-y-5">
        <div className="text-center space-y-2">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-emerald-600 text-white grid place-items-center">
            <HeartPulse size={24} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Create Account</h1>
          <p className="text-sm text-slate-500">Register as Patient or Doctor</p>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm p-3 rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRole('patient')}
              className={`py-2 rounded-xl text-sm font-semibold border ${
                role === 'patient'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              Patient
            </button>
            <button
              type="button"
              onClick={() => setRole('doctor')}
              className={`py-2 rounded-xl text-sm font-semibold border ${
                role === 'doctor'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              Doctor
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
            <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Dr. John Doe" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
            <Input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="9876543210" />
          </div>

          {role === 'doctor' && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Specialization</label>
              <Input
                required
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                placeholder="Cardiologist / General Physician"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <Input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimum 6 characters" />
          </div>

          <Button type="submit" disabled={loading} className="w-full justify-center">
            {loading ? 'Creating account...' : 'Register'}
          </Button>
        </form>

        <p className="text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="text-emerald-700 font-semibold hover:underline">
            Sign In
          </Link>
        </p>
      </Card>
    </div>
  );
}