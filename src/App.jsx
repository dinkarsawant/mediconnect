import ConsultationRoom from './pages/patient/ConsultationRoom';
import DoctorConsultation from './pages/doctor/DoctorConsultation';
import WorkoutCoach from './pages/patient/WorkoutCoach';

import { Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from './components/Layout';
import DashboardLayout from './components/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import FindDoctors from './pages/FindDoctors';
import DoctorProfile from './pages/DoctorProfile';
import Login from './pages/Login';
import Register from './pages/Register';
import Specializations from './pages/Specializations';
import About from './pages/About';

import PatientDashboard from './pages/patient/PatientDashboard';
import Appointments from './pages/patient/Appointments';
import Receipt from './pages/patient/Receipt';
import HealthMonitoring from './pages/patient/HealthMonitoring';
import AIAssistant from './pages/patient/AIAssistant';
import DietNutrition from './pages/patient/DietNutrition';
import Workout from './pages/patient/Workout';
import MedicalRecords from './pages/patient/MedicalRecords';
import Profile from './pages/patient/Profile';
import MapView from './pages/patient/MapView';
import Emergency from './pages/patient/Emergency';

import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorPatients from './pages/doctor/DoctorPatients';
import DoctorAppointments from './pages/doctor/DoctorAppointments';

import AdminDashboard from './pages/admin/AdminDashboard';

export default function App() {
  return (
    <Routes>
      <Route path="/patient/workout/coach" element={<WorkoutCoach />} />
      <Route path="/patient/workout/coach" element={<WorkoutCoach />} />
      <Route path="/patient/consultation/:appointmentId" element={<ConsultationRoom />} />
      <Route path="/patient/consultation/:appointmentId" element={<ConsultationRoom />} />
<Route path="/doctor/consultation/:appointmentId" element={<DoctorConsultation />} />
<Route path="/patient/workout/coach" element={<WorkoutCoach />} />
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/find-doctors" element={<FindDoctors />} />
        <Route path="/doctors/:id" element={<DoctorProfile />} />
        <Route path="/specializations" element={<Specializations />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route path="/patient" element={<ProtectedRoute role="patient"><DashboardLayout /></ProtectedRoute>}>
        <Route index element={<PatientDashboard />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="receipt/:id" element={<Receipt />} />
        <Route path="map" element={<MapView />} />
        <Route path="records" element={<MedicalRecords />} />
        <Route path="health" element={<HealthMonitoring />} />
        <Route path="assistant" element={<AIAssistant />} />
        <Route path="diet" element={<DietNutrition />} />
        <Route path="workout" element={<Workout />} />
        <Route path="profile" element={<Profile />} />
        <Route path="emergency" element={<Emergency />} />
      </Route>

      <Route path="/doctor" element={<ProtectedRoute role="doctor"><DashboardLayout /></ProtectedRoute>}>
        <Route index element={<DoctorDashboard />} />
        <Route path="patients" element={<DoctorPatients />} />
        <Route path="appointments" element={<DoctorAppointments />} />
      </Route>

      <Route path="/admin" element={<ProtectedRoute role="admin"><DashboardLayout /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}