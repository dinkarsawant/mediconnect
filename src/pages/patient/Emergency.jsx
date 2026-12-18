// src/pages/patient/Emergency.jsx
import { useState, useEffect } from 'react';
import { 
  Phone, ShieldAlert, HeartPulse, Flame, Users, User, 
  Plus, Trash2, PhoneCall, Siren, Ambulance, 
  Wind, Droplets, Brain, Pill
} from 'lucide-react';
import { Card, Button, Modal, Input, Field } from '../../components/ui';

// --- 1. इमरजेंसी नंबर्स का डेटा ---
const EMERGENCY_NUMBERS = [
  { id: 1, label: 'All-in-One', number: '112', icon: Siren, color: 'bg-red-50 text-red-600' },
  { id: 2, label: 'Police', number: '100', icon: ShieldAlert, color: 'bg-blue-50 text-blue-600' },
  { id: 3, label: 'Fire Brigade', number: '101', icon: Flame, color: 'bg-orange-50 text-orange-600' },
  { id: 4, label: 'Ambulance', number: '108', icon: Ambulance, color: 'bg-rose-50 text-rose-600' },
  { id: 5, label: 'Medical Helpline', number: '104', icon: HeartPulse, color: 'bg-emerald-50 text-emerald-600' },
  { id: 6, label: 'Women Helpline', number: '1091', icon: Users, color: 'bg-purple-50 text-purple-600' },
  { id: 7, label: 'Child Helpline', number: '1098', icon: User, color: 'bg-indigo-50 text-indigo-600' },
  { id: 8, label: 'Anti-Poison', number: '1066', icon: Pill, color: 'bg-teal-50 text-teal-600' },
];

// --- 2. फर्स्ट एड गाइड का डेटा ---
const FIRST_AID_GUIDE = [
  {
    title: 'CPR (Cardiopulmonary Resuscitation)',
    icon: HeartPulse,
    steps: [
      'Check if the person is responsive. Call 108 immediately.',
      'Place the heel of your hand on the center of the chest.',
      'Push hard and fast (100-120 compressions per minute).',
      'Continue until help arrives.'
    ]
  },
  {
    title: 'Severe Bleeding',
    icon: Droplets,
    steps: [
      'Apply firm, direct pressure on the wound with a clean cloth.',
      'Do not remove the cloth if it gets soaked; add another on top.',
      'Elevate the injured limb if possible.',
      'Call 108 or take the person to the nearest hospital.'
    ]
  },
  {
    title: 'Choking (Heimlich Maneuver)',
    icon: Wind,
    steps: [
      'Ask "Are you choking?". If they cannot speak, act fast.',
      'Stand behind them, make a fist, and place it above their navel.',
      'Give quick, upward abdominal thrusts.',
      'Call 112 if the object does not come out.'
    ]
  },
  {
    title: 'Burns',
    icon: Flame,
    steps: [
      'Cool the burn under running water for 20 minutes.',
      'Do NOT apply ice, butter, or toothpaste.',
      'Cover loosely with a clean, non-stick cloth.',
      'Seek medical help for large or deep burns.'
    ]
  },
  {
    title: 'Stroke (F.A.S.T.)',
    icon: Brain,
    steps: [
      'Face: Ask them to smile. Is one side drooping?',
      'Arms: Ask them to raise both arms. Does one drift down?',
      'Speech: Ask them to repeat a sentence. Is it slurred?',
      'Time: If yes to any, call 108 immediately.'
    ]
  }
];

export default function Emergency() {
  const [contacts, setContacts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', relation: '', phone: '' });

  // लोकल स्टोरेज से कॉन्टैक्ट्स लोड करें
  useEffect(() => {
    const saved = localStorage.getItem('mc_emergency_contacts');
    if (saved) setContacts(JSON.parse(saved));
  }, []);

  // कॉन्टैक्ट्स को लोकल स्टोरेज में सेव करें
  const saveContacts = (newContacts) => {
    setContacts(newContacts);
    localStorage.setItem('mc_emergency_contacts', JSON.stringify(newContacts));
  };

  const handleAddContact = (e) => {
    e.preventDefault();
    if (!newContact.name || !newContact.phone) return;
    const updated = [...contacts, { ...newContact, id: Date.now() }];
    saveContacts(updated);
    setNewContact({ name: '', relation: '', phone: '' });
    setIsModalOpen(false);
  };

  const handleDelete = (id) => {
    const updated = contacts.filter(c => c.id !== id);
    saveContacts(updated);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-10">
      
      {/* हेडर */}
      <div className="bg-red-600 text-white p-6 rounded-2xl shadow-lg flex items-center gap-4">
        <ShieldAlert size={40} />
        <div>
          <h1 className="text-2xl font-bold">Emergency Center</h1>
          <p className="text-red-100 text-sm mt-1">Quick access to emergency services and first aid guides.</p>
        </div>
      </div>

      {/* सेक्शन 1: इमरजेंसी नंबर्स (क्लिक टू कॉल) */}
      <section>
        <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <PhoneCall size={20} className="text-red-500" /> National Emergency Numbers
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {EMERGENCY_NUMBERS.map((item) => (
            <a 
              key={item.id} 
              href={`tel:${item.number}`} 
              className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-red-300 transition-all flex flex-col items-center text-center group"
            >
              <div className={`p-3 rounded-full mb-2 ${item.color} group-hover:scale-110 transition-transform`}>
                <item.icon size={24} />
              </div>
              <p className="text-xs font-bold text-slate-500 uppercase">{item.label}</p>
              <p className="text-xl font-extrabold text-slate-800 mt-1">{item.number}</p>
              <span className="text-[10px] font-semibold text-red-500 mt-1">Tap to Call</span>
            </a>
          ))}
        </div>
      </section>

      {/* सेक्शन 2: पर्सनल इमरजेंसी कॉन्टैक्ट्स */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Users size={20} className="text-emerald-500" /> My Emergency Contacts
          </h2>
          <Button onClick={() => setIsModalOpen(true)} className="!py-1.5 !px-3 !text-xs">
            <Plus size={14} /> Add Contact
          </Button>
        </div>
        
        {contacts.length === 0 ? (
          <div className="bg-slate-50 border border-dashed border-slate-300 rounded-2xl p-8 text-center">
            <p className="text-slate-500 text-sm">No emergency contacts saved yet.</p>
            <p className="text-xs text-slate-400 mt-1">Add your family or doctor's number here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {contacts.map((contact) => (
              <Card key={contact.id} className="p-4 flex justify-between items-center">
                <div>
                  <p className="font-bold text-slate-800">{contact.name}</p>
                  <p className="text-xs text-slate-500">{contact.relation}</p>
                  <a href={`tel:${contact.phone}`} className="text-emerald-600 font-semibold text-sm mt-2 inline-flex items-center gap-1 hover:underline">
                    <Phone size={12} /> {contact.phone}
                  </a>
                </div>
                <button onClick={() => handleDelete(contact.id)} className="text-slate-300 hover:text-red-500 transition">
                  <Trash2 size={18} />
                </button>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* सेक्शन 3: फर्स्ट एड गाइड */}
      <section>
        <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <HeartPulse size={20} className="text-blue-500" /> First Aid Guide
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FIRST_AID_GUIDE.map((guide, index) => (
            <Card key={index} className="p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                  <guide.icon size={20} />
                </div>
                <h3 className="font-bold text-slate-800">{guide.title}</h3>
              </div>
              <ul className="space-y-2">
                {guide.steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                    <span className="text-xs font-bold text-slate-400 mt-0.5">{i + 1}.</span>
                    {step}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </section>

      {/* कॉन्टैक्ट ऐड करने का मॉडल */}
      <Modal open={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Emergency Contact">
        <form onSubmit={handleAddContact} className="space-y-4">
          <Field label="Name">
            <Input required value={newContact.name} onChange={e => setNewContact({...newContact, name: e.target.value})} placeholder="e.g. Rahul (Brother)" />
          </Field>
          <Field label="Relation">
            <Input value={newContact.relation} onChange={e => setNewContact({...newContact, relation: e.target.value})} placeholder="e.g. Family, Doctor" />
          </Field>
          <Field label="Phone Number">
            <Input required type="tel" value={newContact.phone} onChange={e => setNewContact({...newContact, phone: e.target.value})} placeholder="e.g. +91 9876543210" />
          </Field>
          <Button type="submit" className="w-full">Save Contact</Button>
        </form>
      </Modal>

    </div>
  );
}