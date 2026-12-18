export const SPECIALIZATIONS = [
  'General Physician', 'Dermatologist', 'Dentist', 'Cardiologist',
  'Pediatrician', 'Orthopedic Surgeon', 'Gynecologist', 'ENT Specialist',
  'Ophthalmologist', 'Psychiatrist', 'Neurologist', 'Dietitian / Nutritionist'
];

export const AREAS = [
  'Bhandup West', 'Bhandup East', 'Bandra West', 'Bandra East', 
  'Dadar West', 'Dadar East', 'Powai', 'Andheri East', 'Andheri West', 
  'Mulund West', 'Mulund East', 'Thane West', 'Vashi', 'Ghatkopar West', 
  'Borivali West', 'Kandivali West', 'Malad West', 'Chembur'
];

const FIRST_NAMES = ['Ananya', 'Rohan', 'Kavita', 'Arjun', 'Sneha', 'Vikram', 'Farah', 'Suresh', 'Priya', 'Aditya', 'Meera', 'Imran', 'Rahul', 'Neha', 'Amit', 'Pooja', 'Karan', 'Divya', 'Manish', 'Ritu'];
const LAST_NAMES = ['Sharma', 'Mehta', 'Iyer', 'Nair', 'Kulkarni', 'Desai', 'Khan', 'Rao', 'Menon', 'Joshi', 'Gupta', 'Sheikh', 'Patil', 'Singh', 'Verma', 'Bose'];

// यह फंक्शन रैंडम डॉक्टर्स का डेटा बनाता है
const generateDoctors = () => {
  const docs = [];
  let idCounter = 1;

  AREAS.forEach((area) => {
    // हर एरिया के लिए 8 से 10 डॉक्टर्स बनाएं
    for (let i = 0; i < 9; i++) {
      const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
      const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
      const spec = SPECIALIZATIONS[Math.floor(Math.random() * SPECIALIZATIONS.length)];
      const exp = Math.floor(Math.random() * 20) + 3; // 3 से 23 साल का अनुभव
      
      docs.push({
        id: `d${idCounter++}`,
        name: `Dr. ${firstName} ${lastName}`,
        specialization: spec,
        qualification: `MBBS, MD (${spec})`,
        experience: exp,
        fee: Math.floor(Math.random() * 10) * 100 + 300, // ₹300 से ₹1200
        area: area,
        clinic: `${lastName} Clinic & Hospital`,
        distanceKm: Number((Math.random() * 8 + 0.5).toFixed(1)), // 0.5 से 8.5 km
        rating: Number((Math.random() * 1.5 + 3.5).toFixed(1)), // 3.5 से 5.0
        reviews: Math.floor(Math.random() * 300) + 20,
        verified: true,
        // मुंबई के आसपास रैंडम लोकेशन
        lat: 19.0760 + (Math.random() * 0.1 - 0.05),
        lng: 72.8777 + (Math.random() * 0.1 - 0.05),
        isVideoConsultAvailable: Math.random() > 0.5,
        gender: Math.random() > 0.5 ? 'Male' : 'Female',
        languages: ['English', 'Hindi', 'Marathi']
      });
    }
  });

  return docs;
};

export const DOCTORS = generateDoctors();
export const getDoctor = (id) => DOCTORS.find((d) => d.id === id);