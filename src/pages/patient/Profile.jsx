import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Avatar, Badge, Button, Card, Field, Input, Select, Textarea } from '../../components/ui';

export default function Profile() {
  const { user } = useAuth();
  
  // सेफ्टी चेक: अगर यूजर नहीं है तो क्रैश न हो
  const [form, setForm] = useState({
    name: user?.name || '',
    code: user?.patientCode || 'MC-00000',
    age: user?.age || '', 
    gender: user?.gender || 'Male', 
    bloodGroup: user?.bloodGroup || 'B+',
    phone: user?.phone || '', 
    email: user?.email || '',
    allergies: user?.allergies || '',
    conditions: user?.conditions || '',
    emergencyContact: user?.emergencyContact || '',
  });
  const [saved, setSaved] = useState(false);
  
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>

      <Card className="p-6">
        <div className="flex items-center gap-4">
          <Avatar name={form.name || 'User'} size={72} />
          <div>
            <p className="text-lg font-bold text-slate-900">{form.name || 'Patient'}</p>
            <p className="text-sm text-slate-500">Patient ID: {form.code}</p>
            <div className="mt-1 flex gap-2">
              <Badge tone="brand">{form.bloodGroup}</Badge>
              <Badge tone="slate">{form.gender}</Badge>
            </div>
          </div>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); setSaved(true); }} className="mt-6 grid gap-4 sm:grid-cols-2">
          <Field label="Full name"><Input value={form.name} onChange={set('name')} /></Field>
          <Field label="Email"><Input value={form.email} onChange={set('email')} /></Field>
          <Field label="Age"><Input type="number" value={form.age} onChange={set('age')} /></Field>
          <Field label="Gender">
            <Select value={form.gender} onChange={set('gender')}>
              <option>Male</option><option>Female</option><option>Other</option>
            </Select>
          </Field>
          <Field label="Blood group">
            <Select value={form.bloodGroup} onChange={set('bloodGroup')}>
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => <option key={b}>{b}</option>)}
            </Select>
          </Field>
          <Field label="Phone"><Input value={form.phone} onChange={set('phone')} /></Field>
          <div className="sm:col-span-2">
            <Field label="Allergies"><Input value={form.allergies} onChange={set('allergies')} /></Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Existing conditions"><Textarea rows={2} value={form.conditions} onChange={set('conditions')} /></Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Emergency contact"><Input value={form.emergencyContact} onChange={set('emergencyContact')} /></Field>
          </div>
          <div className="sm:col-span-2 flex items-center gap-3">
            <Button type="submit">Save changes</Button>
            {saved && <span className="text-sm font-medium text-emerald-600">Profile saved (demo mode).</span>}
          </div>
        </form>
      </Card>
    </div>
  );
}