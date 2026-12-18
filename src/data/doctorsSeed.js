const SLOTS = ['10:00 AM', '11:00 AM', '12:00 PM', '02:00 PM', '03:30 PM', '05:30 PM', '07:00 PM'];

const mk = (d, i) => ({
  slots: SLOTS,
  languages: ['English', 'Hindi', 'Marathi'],
  city: 'Mumbai',
  pos: { x: 20 + ((i * 13) % 62), y: 22 + ((i * 17) % 58) },
  verified: true,
  rating: +(4.5 + (i % 5) * 0.1).toFixed(1),
  reviews: 100 + i * 17,
  ...d,
});

export const SEED_DOCTORS = [
  mk({ id: 'd1', name: 'Dr. Ananya Sharma', specialization: 'Dermatologist', qualification: 'MBBS, MD (Dermatology)', experience: 8, fee: 500, area: 'Bhandup West', distanceKm: 2.5, clinic: 'MediCare Skin Clinic', address: '2nd Floor, LBS Marg, Bhandup West', about: 'Acne, pigmentation, hair-fall treatment.' }, 0),
  mk({ id: 'd2', name: 'Dr. Rohan Mehta', specialization: 'General Physician', qualification: 'MBBS, MD (Internal Medicine)', experience: 12, fee: 400, area: 'Bhandup East', distanceKm: 1.2, clinic: 'MediConnect Family Clinic', address: 'Shop 4, Village Road, Bhandup East', about: 'Fever, infections, diabetes, general check-ups.' }, 1),
  mk({ id: 'd3', name: 'Dr. Kavita Iyer', specialization: 'Dentist', qualification: 'BDS, MDS (Prosthodontics)', experience: 6, fee: 350, area: 'Powai', distanceKm: 4.1, clinic: 'SmileWorks Dental', address: 'Hiranandani Gardens, Powai', about: 'Root canal, crowns, braces.' }, 2),
  mk({ id: 'd4', name: 'Dr. Arjun Nair', specialization: 'Cardiologist', qualification: 'MBBS, DM (Cardiology)', experience: 15, fee: 900, area: 'Andheri East', distanceKm: 8.3, clinic: 'HeartCare Institute', address: 'Andheri East, Mumbai', about: 'Interventional cardiology and preventive heart care.' }, 3),
  mk({ id: 'd5', name: 'Dr. Sneha Kulkarni', specialization: 'Pediatrician', qualification: 'MBBS, DCH', experience: 9, fee: 600, area: 'Mulund West', distanceKm: 3.4, clinic: 'Little Steps Child Clinic', address: 'Mulund West', about: 'Newborn care, vaccinations, child nutrition.' }, 4),
  mk({ id: 'd6', name: 'Dr. Vikram Desai', specialization: 'Orthopedic Surgeon', qualification: 'MBBS, MS (Ortho)', experience: 18, fee: 800, area: 'Thane West', distanceKm: 9.1, clinic: 'Bone & Joint Centre', address: 'Ghodbunder Road, Thane', about: 'Joint replacement, sports injuries.' }, 5),
  mk({ id: 'd7', name: 'Dr. Farah Khan', specialization: 'Gynecologist', qualification: 'MBBS, MS (OBG)', experience: 11, fee: 700, area: 'Bandra West', distanceKm: 7.6, clinic: "Aarogya Women's Clinic", address: 'Linking Road, Bandra West', about: 'Pregnancy care, PCOS, women\'s wellness.' }, 6),
  mk({ id: 'd8', name: 'Dr. Suresh Rao', specialization: 'ENT Specialist', qualification: 'MBBS, MS (ENT)', experience: 14, fee: 550, area: 'Dadar West', distanceKm: 6.2, clinic: 'ClearSound ENT Clinic', address: 'Dadar West', about: 'Sinus, hearing loss, vertigo.' }, 7),
  mk({ id: 'd9', name: 'Dr. Priya Menon', specialization: 'Ophthalmologist', qualification: 'MBBS, MS (Ophthal)', experience: 7, fee: 450, area: 'Vashi', distanceKm: 11, clinic: 'VisionPlus Eye Care', address: 'Sector 17, Vashi', about: 'Cataract, LASIK, paediatric eye care.' }, 8),
  mk({ id: 'd10', name: 'Dr. Aditya Joshi', specialization: 'Psychiatrist', qualification: 'MBBS, MD (Psychiatry)', experience: 10, fee: 1000, area: 'Powai', distanceKm: 4.8, clinic: 'MindWell Clinic', address: 'Powai Plaza', about: 'Anxiety, depression, sleep disorders.' }, 9),
  mk({ id: 'd11', name: 'Dr. Meera Gupta', specialization: 'Neurologist', qualification: 'MBBS, DM (Neurology)', experience: 16, fee: 1100, area: 'Andheri West', distanceKm: 8.9, clinic: 'NeuroLife Centre', address: 'Andheri West', about: 'Migraine, epilepsy, stroke rehab.' }, 10),
  mk({ id: 'd12', name: 'Dr. Imran Sheikh', specialization: 'General Surgeon', qualification: 'MBBS, MS (General Surgery)', experience: 13, fee: 750, area: 'Bhandup West', distanceKm: 2.9, clinic: 'MediConnect Surgical Unit', address: 'Bhandup West', about: 'Laparoscopic and day-care surgery.' }, 11),
  mk({ id: 'd13', name: 'Dr. Nandita Verma', specialization: 'Endocrinologist', qualification: 'MBBS, DM (Endocrinology)', experience: 10, fee: 950, area: 'Powai', distanceKm: 5.1, clinic: 'Hormone Health Clinic', address: 'Powai', about: 'Diabetes, thyroid, PCOS, hormonal disorders.' }, 12),
  mk({ id: 'd14', name: 'Dr. Kartik Bhatt', specialization: 'Pulmonologist', qualification: 'MBBS, MD (Pulmonary Medicine)', experience: 9, fee: 700, area: 'Ghatkopar West', distanceKm: 6.8, clinic: 'BreatheWell Clinic', address: 'Ghatkopar West', about: 'Asthma, COPD, sleep apnea.' }, 13),
  mk({ id: 'd15', name: 'Dr. Deepa Pillai', specialization: 'Dietitian / Nutritionist', qualification: 'BSc, MSc (Clinical Nutrition)', experience: 8, fee: 400, area: 'Bhandup East', distanceKm: 1.8, clinic: 'NutriLife Clinic', address: 'Bhandup East', about: 'Diabetes, PCOS and weight management diets.' }, 14),
];