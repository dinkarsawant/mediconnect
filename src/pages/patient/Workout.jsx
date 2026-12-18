// src/pages/patient/Workout.jsx
import { useState } from 'react';
import { 
  Dumbbell, Heart, Activity, Flame, Apple, CheckCircle2, 
  Circle, ArrowRight, ShieldAlert, BicepsFlexed, Footprints, PersonStanding
} from 'lucide-react';
import { Card, Badge } from '../../components/ui';

// डेटा स्ट्रक्चर (हर बॉडी पार्ट के लिए)
const WORKOUT_DATA = {
  chest: {
    title: 'Chest Day',
    icon: Dumbbell,
    color: 'from-blue-500 to-indigo-600',
    animationText: 'Pushing & Pressing',
    exercises: [
      { name: 'Push-ups', muscle: 'Chest, Triceps', baseReps: '12-15' },
      { name: 'Dumbbell Bench Press', muscle: 'Mid Chest', baseReps: '8-10' },
      { name: 'Incline Flyes', muscle: 'Upper Chest', baseReps: '10-12' },
      { name: 'Cable Crossover', muscle: 'Inner Chest', baseReps: '12' },
    ],
    diet: 'High protein (Eggs, Chicken, Paneer), Complex Carbs (Oats, Brown Rice), and healthy fats (Almonds).'
  },
  legs: {
    title: 'Leg Day',
    icon: Footprints,
    color: 'from-emerald-500 to-teal-600',
    animationText: 'Squatting & Lunging',
    exercises: [
      { name: 'Bodyweight Squats', muscle: 'Quads, Glutes', baseReps: '15-20' },
      { name: 'Walking Lunges', muscle: 'Quads, Hamstrings', baseReps: '10 per leg' },
      { name: 'Calf Raises', muscle: 'Calves', baseReps: '15-20' },
      { name: 'Leg Press', muscle: 'Full Legs', baseReps: '10-12' },
    ],
    diet: 'Complex Carbs for energy (Sweet Potato, Quinoa), Lean Protein (Fish, Tofu), and Hydration (Electrolytes).'
  },
  shoulders: {
    title: 'Shoulder Day',
    icon: Activity,
    color: 'from-orange-500 to-red-500',
    animationText: 'Overhead Pressing',
    exercises: [
      { name: 'Overhead Dumbbell Press', muscle: 'Front Delts', baseReps: '8-12' },
      { name: 'Lateral Raises', muscle: 'Side Delts', baseReps: '12-15' },
      { name: 'Front Raises', muscle: 'Front Delts', baseReps: '12' },
      { name: 'Face Pulls', muscle: 'Rear Delts', baseReps: '15' },
    ],
    diet: 'Protein-rich diet (Greek Yogurt, Lentils) with Omega-3 (Walnuts, Flaxseeds) for joint health.'
  },
  arms: {
    title: 'Arms (Biceps & Triceps)',
    icon: BicepsFlexed,
    color: 'from-purple-500 to-pink-500',
    animationText: 'Curling & Extending',
    exercises: [
      { name: 'Bicep Curls', muscle: 'Biceps', baseReps: '10-12' },
      { name: 'Hammer Curls', muscle: 'Brachialis', baseReps: '10-12' },
      { name: 'Tricep Dips (Chair)', muscle: 'Triceps', baseReps: '10-15' },
      { name: 'Overhead Tricep Extension', muscle: 'Triceps', baseReps: '12' },
    ],
    diet: 'High protein for muscle repair (Whey protein, Soy chunks) and Vitamin C (Citrus fruits) for recovery.'
  },
  yoga: {
    title: 'Yoga & Flexibility',
    icon: PersonStanding,
    color: 'from-cyan-500 to-blue-400',
    animationText: 'Stretching & Breathing',
    exercises: [
      { name: 'Surya Namaskar', muscle: 'Full Body', baseReps: '5 rounds' },
      { name: 'Vrikshasana (Tree Pose)', muscle: 'Balance, Core', baseReps: '30 secs each leg' },
      { name: 'Bhujangasana (Cobra Pose)', muscle: 'Spine, Chest', baseReps: '30 secs hold' },
      { name: 'Shavasana', muscle: 'Relaxation', baseReps: '5 mins' },
    ],
    diet: 'Sattvic diet (Fresh fruits, vegetables, whole grains). Avoid processed and fried foods.'
  }
};

export default function Workout() {
  const [goal, setGoal] = useState('muscle'); // 'muscle' या 'fat_loss'
  const [activeTab, setActiveTab] = useState('chest');
  const [completed, setCompleted] = useState([]);

  const currentWorkout = WORKOUT_DATA[activeTab] || WORKOUT_DATA.chest;

  const toggleComplete = (exName) => {
    setCompleted(prev => 
      prev.includes(exName) ? prev.filter(x => x !== exName) : [...prev, exName]
    );
  };

  // गोल के हिसाब से रैप्स कैलकुलेट करने वाला फंक्शन
  const getReps = (baseReps) => {
    if (goal === 'muscle') return baseReps; // मसल बिल्डिंग के लिए ज्यादा वेट, कम रैप्स
    return baseReps.replace(/\d+/g, (match) => Number(match) + 4); // फैट लॉस के लिए ज्यादा रैप्स
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">
      
      {/* हेडर और गोल सेलेक्टर */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Flame className="text-orange-500" /> Advanced Workout Planner
          </h1>
          <p className="text-sm text-slate-500 mt-1">Select a body part and achieve your goal.</p>
        </div>
        
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button 
            onClick={() => setGoal('muscle')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${goal === 'muscle' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-600'}`}
          >
            Muscle Building
          </button>
          <button 
            onClick={() => setGoal('fat_loss')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${goal === 'fat_loss' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-600'}`}
          >
            Fat Loss / Fitness
          </button>
        </div>
      </div>

      {/* बॉडी पार्ट सेलेक्शन ग्रिड (एनिमेशन के साथ) */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {Object.keys(WORKOUT_DATA).map((key) => {
          const item = WORKOUT_DATA[key];
          const Icon = item.icon;
          const isActive = activeTab === key;
          
          return (
            <button
              key={key}
              onClick={() => { setActiveTab(key); setCompleted([]); }}
              className={`relative overflow-hidden p-4 rounded-2xl border-2 transition-all duration-300 flex flex-col items-center justify-center gap-2 ${
                isActive 
                  ? 'border-emerald-500 bg-emerald-50 shadow-md scale-105' 
                  : 'border-slate-200 bg-white hover:border-emerald-300 hover:shadow-sm'
              }`}
            >
              <div className={`p-3 rounded-full ${isActive ? 'bg-emerald-500 text-white animate-bounce' : 'bg-slate-100 text-slate-500'}`}>
                <Icon size={24} />
              </div>
              <span className={`text-sm font-bold ${isActive ? 'text-emerald-800' : 'text-slate-700'}`}>
                {item.title.split(' ')[0]}
              </span>
              {isActive && (
                <span className="absolute top-2 right-2 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* एक्टिव वर्कआउट डिटेल्स (एनिमेशन के साथ) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* लेफ्ट साइड: एनिमेशन और डाइट */}
        <div className="space-y-6">
          {/* एनिमेशन कार्ड */}
          <Card className="overflow-hidden border-0 p-0 shadow-lg">
            <div className={`bg-gradient-to-br ${currentWorkout.color} p-8 text-center text-white relative overflow-hidden h-64 flex flex-col items-center justify-center`}>
              {/* बैकग्राउंड एनिमेशन */}
              <div className="absolute inset-0 opacity-20">
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent animate-pulse"></div>
              </div>
              
              {/* पल्सिंग आइकॉन */}
              <div className="relative z-10 animate-bounce mb-4">
                <currentWorkout.icon size={80} className="opacity-90 drop-shadow-lg" />
              </div>
              <h2 className="text-2xl font-extrabold tracking-widest uppercase relative z-10">
                {currentWorkout.animationText}
              </h2>
              <p className="text-sm mt-2 font-medium bg-black/20 px-3 py-1 rounded-full relative z-10">
                {goal === 'muscle' ? 'Focus: Heavy Weight & Strength' : 'Focus: Endurance & Cardio'}
              </p>
            </div>
          </Card>

          {/* डाइट सजेशन */}
          <Card className="p-5 border-emerald-100 bg-emerald-50/50">
            <h3 className="font-bold text-emerald-900 flex items-center gap-2 mb-3">
              <Apple size={18} /> Diet Suggestion
            </h3>
            <p className="text-sm text-emerald-800 leading-relaxed font-medium">
              {currentWorkout.diet}
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs font-bold text-emerald-600 bg-white p-2 rounded-lg border border-emerald-100">
              <ShieldAlert size={14} /> Drink 3-4 liters of water today.
            </div>
          </Card>
        </div>

        {/* राइट साइड: एक्सरसाइज लिस्ट */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              Today's Exercises <Badge tone="blue">{currentWorkout.exercises.length} Exercises</Badge>
            </h3>
            <span className="text-sm font-semibold text-slate-500">
              {completed.length} / {currentWorkout.exercises.length} Done
            </span>
          </div>

          <div className="space-y-3">
            {currentWorkout.exercises.map((ex, index) => {
              const isDone = completed.includes(ex.name);
              return (
                <div 
                  key={index}
                  onClick={() => toggleComplete(ex.name)}
                  className={`cursor-pointer transition-all duration-300 p-5 rounded-2xl border-2 flex items-center gap-4 ${
                    isDone ? 'bg-slate-50 border-slate-200 opacity-60' : 'bg-white border-slate-200 hover:border-emerald-400 shadow-sm'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 size={28} className="text-emerald-500 shrink-0" />
                  ) : (
                    <Circle size={28} className="text-slate-300 shrink-0" />
                  )}
                  
                  <div className="flex-1">
                    <h4 className={`font-bold text-lg ${isDone ? 'text-slate-500 line-through' : 'text-slate-800'}`}>
                      {ex.name}
                    </h4>
                    <p className="text-sm text-slate-500 font-medium">{ex.muscle}</p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-xs text-slate-400 font-bold uppercase">Sets & Reps</p>
                    <p className="font-extrabold text-slate-800 text-lg">
                      3 <span className="text-sm text-slate-400 mx-1">x</span> {getReps(ex.baseReps)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-slate-900 text-white p-5 rounded-2xl flex items-center justify-between mt-6">
            <div>
              <p className="font-bold text-lg">Finished your workout?</p>
              <p className="text-sm text-slate-400">Log your progress to keep your streak alive.</p>
            </div>
            <button 
              onClick={() => { setCompleted([]); alert('Workout logged successfully!'); }}
              className="bg-emerald-600 hover:bg-emerald-500 px-6 py-2.5 rounded-xl font-bold transition flex items-center gap-2"
            >
              Log Workout <ArrowRight size={16} />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}