// src/pages/patient/DietNutrition.jsx
import { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { generateClinicalDiet } from '../../services/dietService';
import { Activity, AlertTriangle, CheckCircle2, Flame, Scale, Target, Utensils, User } from 'lucide-react';

export default function DietNutrition() {
  const { user } = useAuth();
  const { records } = useAppData();
  
  const [goal, setGoal] = useState('maintain');
  const [dietType, setDietType] = useState('veg');

  // Use useMemo so it only recalculates when inputs change
  const report = useMemo(() => {
    return generateClinicalDiet(user, records || [], goal, dietType);
  }, [user, records, goal, dietType]);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            Clinical Diet Prescription <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full uppercase tracking-wider">Live Report</span>
          </h1>
          <p className="text-sm text-slate-500">Generated dynamically from your medical records and profile.</p>
        </div>
        
        <div className="flex gap-3">
          <select 
            value={goal} 
            onChange={(e) => setGoal(e.target.value)}
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold bg-white outline-none focus:border-emerald-500 shadow-sm"
          >
            <option value="maintain">Goal: Maintain Weight</option>
            <option value="lose">Goal: Weight Loss</option>
            <option value="gain">Goal: Weight Gain</option>
          </select>
          <select 
            value={dietType} 
            onChange={(e) => setDietType(e.target.value)}
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold bg-white outline-none focus:border-emerald-500 shadow-sm"
          >
            <option value="veg">Preference: Vegetarian</option>
            <option value="non-veg">Preference: Non-Veg</option>
          </select>
        </div>
      </div>

      {/* Patient Vitals Snapshot */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="p-2 bg-slate-100 rounded-lg"><User size={18} className="text-slate-600" /></div>
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase">Patient</p>
            <p className="font-semibold text-slate-800">{user.name}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="p-2 bg-blue-50 rounded-lg"><Scale size={18} className="text-blue-600" /></div>
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase">BMI</p>
            <p className="font-semibold text-slate-800">{report.bmi} <span className={`text-xs ml-1 ${report.bmiCategory === 'Normal' ? 'text-emerald-500' : 'text-amber-500'}`}>({report.bmiCategory})</span></p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="p-2 bg-rose-50 rounded-lg"><Flame size={18} className="text-rose-600" /></div>
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase">Target Calories</p>
            <p className="font-semibold text-slate-800">{report.tdee} kcal</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="p-2 bg-emerald-50 rounded-lg"><Activity size={18} className="text-emerald-600" /></div>
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase">BMR (Resting)</p>
            <p className="font-semibold text-slate-800">{report.bmr} kcal</p>
          </div>
        </div>
      </div>

      {/* Clinical Alerts (Based on Records) */}
      {report.alerts.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 space-y-3">
          <h2 className="flex items-center gap-2 font-bold text-amber-800 text-lg">
            <AlertTriangle size={20} /> Clinical Findings & Medical Advice
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {report.alerts.map((alert, i) => (
              <div key={i} className="bg-white/80 p-4 rounded-xl border border-amber-100 shadow-sm">
                <p className="font-bold text-amber-900 text-sm mb-1">{alert.condition}</p>
                <p className="text-sm text-amber-800 leading-relaxed">{alert.advice}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Macro Breakdown Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <h3 className="text-sm font-bold text-slate-800 mb-4">Daily Macro Target</h3>
        <div className="flex h-4 rounded-full overflow-hidden mb-3">
          <div className="bg-blue-500" style={{ width: `${(report.macros.protein * 4 / report.tdee) * 100}%` }}></div>
          <div className="bg-amber-400" style={{ width: `${(report.macros.carbs * 4 / report.tdee) * 100}%` }}></div>
          <div className="bg-rose-500" style={{ width: `${(report.macros.fat * 9 / report.tdee) * 100}%` }}></div>
        </div>
        <div className="flex justify-between text-sm">
          <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500"></span> Protein: <b>{report.macros.protein}g</b></div>
          <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400"></span> Carbs: <b>{report.macros.carbs}g</b></div>
          <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500"></span> Fats: <b>{report.macros.fat}g</b></div>
        </div>
      </div>

      {/* The Meal Plan */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-slate-900 p-5 text-white">
          <h2 className="text-lg font-bold flex items-center gap-2"><Utensils size={18} /> Hospital Diet Chart</h2>
          <p className="text-sm text-slate-300 mt-1">Portions distributed according to your daily caloric needs.</p>
        </div>
        
        <div className="divide-y divide-slate-100">
          {report.meals.map((meal, i) => (
            <div key={i} className="p-5 flex flex-col sm:flex-row justify-between gap-4 hover:bg-slate-50 transition">
              <div className="sm:w-1/3">
                <p className="text-sm font-bold text-slate-800">{meal.name}</p>
                <p className="text-xs text-slate-500">{meal.time}</p>
              </div>
              <div className="sm:w-1/3">
                <p className="text-sm font-medium text-slate-700">{meal.items}</p>
              </div>
              <div className="sm:w-1/3 flex sm:justify-end gap-4 text-xs font-semibold">
                <span className="text-rose-500">{meal.cals} kcal</span>
                <span className="text-blue-500">{meal.p}g P</span>
                <span className="text-amber-500">{meal.c}g C</span>
                <span className="text-slate-400">{meal.f}g F</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Personalized Habits */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6">
        <h3 className="font-bold text-emerald-900 mb-4 flex items-center gap-2">
          <Target size={18} /> Prescribed Lifestyle Habits (Goal: {goal.toUpperCase()})
        </h3>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {report.habits.map((habit, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-emerald-800 bg-white/50 p-3 rounded-lg border border-emerald-100">
              <CheckCircle2 size={16} className="text-emerald-600 mt-0.5 shrink-0" /> 
              {habit}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}