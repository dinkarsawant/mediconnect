import { createContext, useContext, useState, useEffect } from 'react';
import { load, save } from '../utils/storage';
import { DOCTORS } from '../data/doctors';

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [readings, setReadings] = useState([]);

  const refreshData = () => {
    setDoctors(load('mc_doctors', Array.isArray(DOCTORS) ? DOCTORS : []));
    setAppointments(load('mc_appointments', []));
    setRecords(load('mc_records', []));
    setPrescriptions(load('mc_prescriptions', []));
    setReadings(load('mc_readings', []));
  };

  useEffect(() => {
    refreshData();
    window.addEventListener('local-storage-update', refreshData);
    return () => window.removeEventListener('local-storage-update', refreshData);
  }, []);

  const addAppointment = (appt) => {
    const current = load('mc_appointments', []);
    const newAppt = { ...appt, id: 'MC-AP-' + Math.floor(Math.random() * 100000), status: 'pending', createdAt: new Date().toISOString() };
    save('mc_appointments', [...current, newAppt]);
    return newAppt; 
  };

  const updateAppointmentStatus = (id, status) => {
    const current = load('mc_appointments', []);
    const updated = current.map(a => a.id === id ? { ...a, status } : a);
    save('mc_appointments', updated);
  };

  // नए रिकॉर्ड्स और प्रिस्क्रिप्शन जोड़ने के लिए
  const addRecord = (record) => {
    const current = load('mc_records', []);
    const newRec = { ...record, id: 'REC-' + Date.now(), date: new Date().toISOString() };
    save('mc_records', [...current, newRec]);
  };

  return (
    <AppDataContext.Provider value={{ 
      doctors, appointments, records, prescriptions, readings, 
      addAppointment, updateAppointmentStatus, addRecord 
    }}>
      {children}
    </AppDataContext.Provider>
  );
}
export const useAppData = () => useContext(AppDataContext);