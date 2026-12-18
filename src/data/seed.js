import { today } from '../utils/storage';

const dayOffset = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

export const PATIENTS = [
  { id: 'p1', code: 'MC-10025', name: 'Rahul Patil', age: 29, gender: 'Male', bloodGroup: 'B+', phone: '+91 98765 43210', email: 'rahul@demo.com', allergies: ['Penicillin'], conditions: ['Hypertension (mild)'], emergencyContact: 'Sneha Patil — +91 98765 11111' },
  { id: 'p2', code: 'MC-10026', name: 'Priya Shah', age: 34, gender: 'Female', bloodGroup: 'O+', phone: '+91 98200 11223', email: 'priya@demo.com', allergies: [], conditions: ['PCOS'], emergencyContact: 'Kunal Shah — +91 98200 44556' },
  { id: 'p3', code: 'MC-10027', name: 'Amit Kumar', age: 41, gender: 'Male', bloodGroup: 'A+', phone: '+91 99870 33221', email: 'amit@demo.com', allergies: ['Sulfa drugs'], conditions: ['Type 2 Diabetes'], emergencyContact: 'Ritu Kumar — +91 99870 11000' },
  { id: 'p4', code: 'MC-10028', name: 'Neha Singh', age: 26, gender: 'Female', bloodGroup: 'AB+', phone: '+91 97654 88776', email: 'neha@demo.com', allergies: [], conditions: [], emergencyContact: 'Vikas Singh — +91 97654 11223' },
  { id: 'p5', code: 'MC-10029', name: 'Rohan Verma', age: 52, gender: 'Male', bloodGroup: 'B-', phone: '+91 90045 66778', email: 'rohan@demo.com', allergies: ['Dust'], conditions: ['Asthma'], emergencyContact: 'Meena Verma — +91 90045 22110' },
];

export const seedAppointments = () => [
  { id: 'MC-AP-10025', doctorId: 'd1', patientId: 'p1', patientName: 'Rahul Patil', patientCode: 'MC-10025', date: today(), time: '10:00 AM', fee: 500, status: 'Completed', queueNo: 1, createdAt: new Date().toISOString() },
  { id: 'MC-AP-10026', doctorId: 'd1', patientId: 'p2', patientName: 'Priya Shah', patientCode: 'MC-10026', date: today(), time: '11:00 AM', fee: 500, status: 'Waiting', queueNo: 2, createdAt: new Date().toISOString() },
  { id: 'MC-AP-10027', doctorId: 'd1', patientId: 'p3', patientName: 'Amit Kumar', patientCode: 'MC-10027', date: today(), time: '12:00 PM', fee: 500, status: 'Confirmed', queueNo: 3, createdAt: new Date().toISOString() },
  { id: 'MC-AP-10028', doctorId: 'd1', patientId: 'p4', patientName: 'Neha Singh', patientCode: 'MC-10028', date: today(), time: '02:00 PM', fee: 500, status: 'Confirmed', queueNo: 4, createdAt: new Date().toISOString() },
  { id: 'MC-AP-10029', doctorId: 'd1', patientId: 'p1', patientName: 'Rahul Patil', patientCode: 'MC-10025', date: dayOffset(6), time: '05:30 PM', fee: 500, status: 'Confirmed', queueNo: 1, createdAt: new Date().toISOString() },
];

export const seedPrescriptions = () => [
  { id: 'RX-1001', patientId: 'p1', patientName: 'Rahul Patil', doctorId: 'd2', doctorName: 'Dr. Rohan Mehta', date: dayOffset(-21), diagnosis: 'Viral fever', medicines: 'Paracetamol 650mg — 1 tablet thrice a day for 3 days\nORS — as needed', advice: 'Hydration, rest, light diet. Return if fever > 102°F.' },
];

export const seedRecords = () => [
  { id: 'REC-2001', patientId: 'p1', title: 'Complete Blood Count (CBC)', category: 'Lab Report', date: dayOffset(-14), lab: 'Metropolis Labs', status: 'Normal' },
  { id: 'REC-2002', patientId: 'p1', title: 'Lipid Profile', category: 'Lab Report', date: dayOffset(-90), lab: 'Metropolis Labs', status: 'Borderline' },
  { id: 'REC-2003', patientId: 'p1', title: 'Consultation Summary — Dermatology', category: 'Document', date: dayOffset(-45), lab: 'MediCare Skin Clinic', status: 'Filed' },
];

export function makeReadings() {
  const steps = [4200, 6500, 5200, 7800, 6100, 8500, 6250];
  const hr = [72, 76, 74, 80, 78, 75, 78];
  const sleep = [7.2, 6.8, 7.5, 8.0, 7.1, 7.8, 7.5];
  return steps.map((s, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return {
      date: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      steps: s,
      heartRate: hr[i],
      sleep: sleep[i],
      distance: +(s * 0.00075).toFixed(1),
      calories: Math.round(s * 0.04),
      spo2: 97 + (i % 2),
      bp: '118/78',
    };
  });
}