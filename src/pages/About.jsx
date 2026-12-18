// src/pages/About.jsx
import { ShieldCheck, HeartPulse, Stethoscope, Users, Award, CheckCircle2 } from 'lucide-react';

export default function About() {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <div className="bg-emerald-900 py-20 px-4 text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-6">Your Health, Our Priority.</h1>
        <p className="text-emerald-100 max-w-2xl mx-auto text-lg">
          MediConnect is a next-generation healthcare platform bridging the gap between patients, doctors, and medical records through technology.
        </p>
      </div>

      {/* Mission Section */}
      <div className="max-w-5xl mx-auto px-4 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Our Mission</h2>
            <p className="text-slate-600 mb-4 leading-relaxed">
              We believe that healthcare should be accessible, transparent, and secure. MediConnect was built to eliminate the friction in booking appointments and managing medical records.
            </p>
            <ul className="space-y-3">
              {['Instant appointment booking with top doctors', 'Secure digital storage for lab reports & prescriptions', 'AI-driven health guidance and diet plans'].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-slate-700 font-medium">
                  <CheckCircle2 size={20} className="text-emerald-500" /> {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200">
            <div className="grid grid-cols-2 gap-6">
              <div className="text-center">
                <p className="text-4xl font-extrabold text-emerald-600">50+</p>
                <p className="text-sm font-medium text-slate-500 mt-1">Verified Doctors</p>
              </div>
              <div className="text-center">
                <p className="text-4xl font-extrabold text-emerald-600">10k+</p>
                <p className="text-sm font-medium text-slate-500 mt-1">Happy Patients</p>
              </div>
              <div className="text-center">
                <p className="text-4xl font-extrabold text-emerald-600">24/7</p>
                <p className="text-sm font-medium text-slate-500 mt-1">AI Support</p>
              </div>
              <div className="text-center">
                <p className="text-4xl font-extrabold text-emerald-600">100%</p>
                <p className="text-sm font-medium text-slate-500 mt-1">Secure Data</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Values */}
      <div className="bg-slate-50 py-16">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-slate-900 mb-10">Why Choose MediConnect?</h2>
          <div className="grid sm:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <ShieldCheck size={32} className="text-emerald-500 mx-auto mb-4" />
              <h3 className="font-bold text-slate-800 mb-2">Secure & Private</h3>
              <p className="text-sm text-slate-500">Your medical records are encrypted and only shared with doctors you authorize.</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <Award size={32} className="text-emerald-500 mx-auto mb-4" />
              <h3 className="font-bold text-slate-800 mb-2">Verified Experts</h3>
              <p className="text-sm text-slate-500">All doctors on our platform are verified against the medical council registry.</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <HeartPulse size={32} className="text-emerald-500 mx-auto mb-4" />
              <h3 className="font-bold text-slate-800 mb-2">Preventive Care</h3>
              <p className="text-sm text-slate-500">We don't just treat sickness; we help you prevent it with AI diet and workout plans.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}