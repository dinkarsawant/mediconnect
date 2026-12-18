import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const { appointments, updateAppointmentStatus } = useAppData();
  
  // Since doctor ID is generated dynamically, we match by name for this demo
  const myApps = appointments.filter(a => a.doctorName === user.name);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Welcome, {user.name}</h1>
      
      <div className="bg-white rounded-2xl border p-6">
        <h2 className="font-bold text-lg mb-4 text-amber-600">Pending Requests</h2>
        {myApps.filter(a => a.status === 'pending').map(a => (
          <div key={a.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-xl mb-2">
            <div>
              <p className="font-bold">{a.patientName} ({a.patientCode})</p>
              <p className="text-sm text-slate-500">{a.date} at {a.time}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => updateAppointmentStatus(a.id, 'approved')} className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold text-sm">Approve</button>
              <button onClick={() => updateAppointmentStatus(a.id, 'rejected')} className="bg-rose-600 text-white px-4 py-2 rounded-lg font-bold text-sm">Reject</button>
            </div>
          </div>
        ))}
        {myApps.filter(a => a.status === 'pending').length === 0 && <p className="text-slate-500">No pending requests.</p>}
      </div>

      <div className="bg-white rounded-2xl border p-6">
        <h2 className="font-bold text-lg mb-4 text-emerald-600">Approved Meetings</h2>
        {myApps.filter(a => a.status === 'approved').map(a => (
          <div key={a.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-xl mb-2">
            <div>
              <p className="font-bold">{a.patientName}</p>
              <p className="text-sm text-slate-500">{a.date} at {a.time}</p>
            </div>
            <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold">APPROVED</span>
          </div>
        ))}
      </div>
    </div>
  );
}