// src/pages/patient/Workout.jsx
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  CalendarDays,
  Camera,
  CheckCircle2,
  Dumbbell,
  Flame,
  Play,
  Sparkles,
  Target,
  Timer,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Badge, Button, Card, Modal } from '../../components/ui';
import {
  EXERCISE_CONFIG,
  MUSCLE_GROUPS,
  estimateCalories,
  fetchWorkoutSessions,
  getWeeklyDates,
  saveWorkoutSession,
} from '../../services/workoutCoachService';

function ExerciseAnimation({ type }) {
  return (
    <div
      className="h-28 w-full rounded-xl flex items-center justify-center overflow-hidden relative"
      style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #064e3b 100%)',
      }}
    >
      <svg viewBox="0 0 120 90" className="h-24 w-24">
        <circle cx="60" cy="18" r="9" fill="#34d399" />
        {type === 'squat' || type === 'legPress' ? (
          <g className="animate-pulse">
            <line x1="60" y1="27" x2="60" y2="50" stroke="#34d399" strokeWidth="4" />
            <line x1="60" y1="50" x2="44" y2="70" stroke="#22d3ee" strokeWidth="4" />
            <line x1="44" y1="70" x2="44" y2="84" stroke="#22d3ee" strokeWidth="4" />
            <line x1="60" y1="50" x2="76" y2="70" stroke="#22d3ee" strokeWidth="4" />
            <line x1="76" y1="70" x2="76" y2="84" stroke="#22d3ee" strokeWidth="4" />
          </g>
        ) : type === 'plank' ? (
          <g>
            <line x1="22" y1="52" x2="96" y2="52" stroke="#34d399" strokeWidth="4" />
            <line x1="28" y1="52" x2="28" y2="72" stroke="#22d3ee" strokeWidth="4" />
            <line x1="90" y1="52" x2="96" y2="74" stroke="#22d3ee" strokeWidth="4" />
          </g>
        ) : (
          <g>
            <line x1="60" y1="27" x2="60" y2="52" stroke="#34d399" strokeWidth="4" />
            <line x1="60" y1="33" x2="42" y2="46" stroke="#fbbf24" strokeWidth="4" />
            <line x1="42" y1="46" x2="42" y2="28" stroke="#fbbf24" strokeWidth="4" />
            <line x1="60" y1="33" x2="78" y2="46" stroke="#fbbf24" strokeWidth="4" />
            <line x1="78" y1="46" x2="78" y2="28" stroke="#fbbf24" strokeWidth="4" />
            <line x1="60" y1="52" x2="50" y2="80" stroke="#22d3ee" strokeWidth="4" />
            <line x1="60" y1="52" x2="70" y2="80" stroke="#22d3ee" strokeWidth="4" />
          </g>
        )}
      </svg>
      <span
        className="absolute bottom-2 right-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded"
        style={{ background: 'rgba(6, 78, 59, 0.9)', color: '#6ee7b7' }}
      >
        AI Form Demo
      </span>
    </div>
  );
}

export default function Workout() {
  const { user } = useAuth();
  const userId = user?.uid || user?.id;

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedGroup, setSelectedGroup] = useState('All');
  const [selectedDayIso, setSelectedDayIso] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [guideExercise, setGuideExercise] = useState(null);
  const [quickLogMsg, setQuickLogMsg] = useState('');

  const weekDays = useMemo(() => getWeeklyDates(new Date()), []);

  const loadSessions = async () => {
    setLoading(true);
    const rows = await fetchWorkoutSessions(userId);
    setSessions(rows);
    setLoading(false);
  };

  useEffect(() => {
    loadSessions();
  }, [userId]);

  const sessionsByDate = useMemo(() => {
    const map = {};
    weekDays.forEach((d) => {
      map[d.iso] = [];
    });
    sessions.forEach((s) => {
      const iso = String(s.created_at || new Date().toISOString()).slice(0, 10);
      if (!map[iso]) map[iso] = [];
      map[iso].push(s);
    });
    return map;
  }, [sessions, weekDays]);

  const weeklyTotals = useMemo(() => {
    let completedDays = 0;
    let totalReps = 0;
    let totalCalories = 0;
    let accuracySum = 0;
    let accuracyCount = 0;

    weekDays.forEach((d) => {
      const list = sessionsByDate[d.iso] || [];
      if (list.length > 0) completedDays += 1;
      list.forEach((s) => {
        totalReps += Number(s.reps || 0);
        totalCalories +=
          Number(s.calories) ||
          estimateCalories(5, Number(s.duration_seconds || 60));
        if (s.accuracy != null) {
          accuracySum += Number(s.accuracy);
          accuracyCount += 1;
        }
      });
    });

    return {
      completedDays,
      totalReps,
      totalCalories,
      avgForm: accuracyCount > 0 ? Math.round(accuracySum / accuracyCount) : 0,
    };
  }, [weekDays, sessionsByDate]);

  const exercises = useMemo(() => {
    const list = Object.values(EXERCISE_CONFIG);
    if (selectedGroup === 'All') return list;
    return list.filter((e) => e.muscleGroup === selectedGroup);
  }, [selectedGroup]);

  const daySessions = sessionsByDate[selectedDayIso] || [];

  const handleQuickLog = async (exercise) => {
    await saveWorkoutSession({
      userId,
      exercise: exercise.name,
      muscleGroup: exercise.muscleGroup,
      reps: 12,
      accuracy: 94,
      durationSeconds: 120,
      calories: estimateCalories(exercise.met, 120),
      sets: 3,
    });
    setQuickLogMsg(`${exercise.name} logged to your 7-day tracker!`);
    await loadSessions();
    setTimeout(() => setQuickLogMsg(''), 3500);
  };

  return (
    <div className="space-y-6">
      {/* HIGH-CONTRAST HERO BANNER (inline styles so Card cannot override) */}
      <div
        className="rounded-3xl p-6 md:p-8 shadow-xl border border-emerald-800"
        style={{
          background: 'linear-gradient(135deg, #047857 0%, #0f766e 55%, #064e3b 100%)',
          color: '#ffffff',
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider"
              style={{ background: 'rgba(255,255,255,0.18)', color: '#fef08a' }}
            >
              <Sparkles size={14} /> Smart India Hackathon · AI Computer Vision
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              Smart AI Workout Studio
            </h1>
            <p className="text-sm md:text-base" style={{ color: '#d1fae5' }}>
              Track all 7 days, view animated ideal form for every muscle group, and use your webcam with MediaPipe ML to count reps and fix your posture live.
            </p>
          </div>

          {/* HUGE UNMISSABLE LAUNCH BUTTON */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <Link to="/patient/workout/coach">
              <button
                type="button"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-7 py-4 rounded-2xl font-extrabold text-base shadow-2xl transition transform hover:scale-105 active:scale-95"
                style={{
                  background: 'linear-gradient(135deg, #facc15 0%, #f59e0b 100%)',
                  color: '#1e293b',
                  border: '2px solid #fef08a',
                }}
              >
                <Camera size={22} />
                <span>Launch Live AI Coach</span>
                <Zap size={18} />
              </button>
            </Link>
            <p className="text-xs text-center" style={{ color: '#a7f3d0' }}>
              Opens webcam · Real-time pose skeleton · Voice correction
            </p>
          </div>
        </div>

        {/* 4 Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-7">
          {[
            {
              label: 'Weekly Completion',
              value: `${weeklyTotals.completedDays} / 7`,
              sub: 'days active',
              icon: CalendarDays,
            },
            {
              label: 'Calories Burned',
              value: weeklyTotals.totalCalories,
              sub: 'kcal this week',
              icon: Flame,
            },
            {
              label: 'Total Reps',
              value: weeklyTotals.totalReps,
              sub: 'AI counted / logged',
              icon: Dumbbell,
            },
            {
              label: 'Avg AI Form Score',
              value: `${weeklyTotals.avgForm}%`,
              sub: 'posture accuracy',
              icon: TrendingUp,
            },
          ].map(({ label, value, sub, icon: Icon }) => (
            <div
              key={label}
              className="rounded-2xl p-4"
              style={{
                background: 'rgba(255,255,255,0.14)',
                border: '1px solid rgba(255,255,255,0.22)',
              }}
            >
              <div className="flex items-center gap-2 text-xs font-bold" style={{ color: '#a7f3d0' }}>
                <Icon size={15} /> {label}
              </div>
              <p className="text-2xl font-extrabold mt-1" style={{ color: '#ffffff' }}>
                {value}
              </p>
              <p className="text-[11px]" style={{ color: '#d1fae5' }}>
                {sub}
              </p>
            </div>
          ))}
        </div>
      </div>

      {quickLogMsg && (
        <div className="bg-emerald-50 border-2 border-emerald-300 text-emerald-800 p-3 rounded-xl text-sm font-bold">
          {quickLogMsg}
        </div>
      )}

      {/* 7-Day Weekly Tracker */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <CalendarDays className="text-emerald-600" size={20} />
              7-Day Weekly Activity Record
            </h2>
            <p className="text-xs text-slate-500">
              Click any day to inspect logged workouts and AI form scores.
            </p>
          </div>
          <Badge tone="green">Synced with Supabase</Badge>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {weekDays.map((d) => {
            const list = sessionsByDate[d.iso] || [];
            const done = list.length > 0;
            const active = selectedDayIso === d.iso;
            return (
              <button
                key={d.iso}
                type="button"
                onClick={() => setSelectedDayIso(d.iso)}
                className={`rounded-2xl border p-3 text-left transition ${
                  active
                    ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-500/30'
                    : done
                    ? 'border-emerald-300 bg-emerald-50/50 hover:border-emerald-500'
                    : d.isRest
                    ? 'border-slate-200 bg-slate-50'
                    : 'border-slate-200 bg-white hover:border-emerald-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase text-slate-500">
                    {d.label}
                  </span>
                  {d.isToday && (
                    <span className="text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded font-bold">
                      TODAY
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400">{d.displayDate}</p>
                <p className="mt-1.5 text-xs font-bold text-slate-800 line-clamp-2">
                  {d.focus}
                </p>
                <div className="mt-2 flex items-center justify-between text-[11px]">
                  {done ? (
                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                      <CheckCircle2 size={13} /> {list.length} done
                    </span>
                  ) : d.isRest ? (
                    <span className="text-slate-500">Rest Day</span>
                  ) : (
                    <span className="text-slate-400">Pending</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-800">
              Logged Sessions on {selectedDayIso}
            </h3>
            <span className="text-xs text-slate-500">
              {daySessions.length} session(s)
            </span>
          </div>
          {daySessions.length === 0 ? (
            <p className="text-xs text-slate-500">
              No workout logged yet for this day. Launch the AI Coach or click Quick Log on any exercise below.
            </p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {daySessions.map((s, idx) => (
                <div
                  key={s.id || idx}
                  className="bg-white rounded-xl border border-slate-200 p-3 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">{s.exercise}</span>
                    <Badge tone={(s.accuracy || 0) >= 80 ? 'green' : 'amber'}>
                      {s.accuracy || 0}% Form
                    </Badge>
                  </div>
                  <p className="text-slate-500">
                    Reps: <b>{s.reps || 0}</b> · Time:{' '}
                    <b>{s.duration_seconds || 0}s</b> · Cal:{' '}
                    <b>
                      {s.calories ||
                        estimateCalories(4.5, s.duration_seconds || 60)}{' '}
                      kcal
                    </b>
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* Muscle-Wise Exercise Library */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Target className="text-emerald-600" size={20} />
              Muscle-Wise AI Exercise Library
            </h2>
            <p className="text-xs text-slate-500">
              View animated form guides, quick-log sets, or launch the live camera coach.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {MUSCLE_GROUPS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setSelectedGroup(g)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  selectedGroup === g
                    ? 'bg-emerald-600 text-white shadow'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Loading workout library...</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {exercises.map((ex) => (
              <Card key={ex.id} className="p-4 flex flex-col justify-between gap-3">
                <div className="space-y-3">
                  <ExerciseAnimation type={ex.demoType} />
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-slate-900">{ex.name}</h3>
                      <p className="text-xs text-emerald-700 font-semibold">
                        {ex.muscleGroup} · {ex.targetMuscles}
                      </p>
                    </div>
                    <Badge tone="blue">{ex.difficulty}</Badge>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {ex.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                  <Button
                    variant="outline"
                    onClick={() => setGuideExercise(ex)}
                    className="!py-1.5 !text-xs flex items-center gap-1"
                  >
                    <Play size={13} /> Form Guide
                  </Button>
                  <Button
                    variant="soft"
                    onClick={() => handleQuickLog(ex)}
                    className="!py-1.5 !text-xs flex items-center gap-1"
                  >
                    <Timer size={13} /> Quick Log
                  </Button>
                  <Link to={`/patient/workout/coach?exercise=${ex.id}`} className="flex-1">
                    <Button className="w-full !py-1.5 !text-xs flex items-center justify-center gap-1">
                      <Camera size={13} /> AI Coach
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Safety Note */}
      <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 flex items-start gap-3">
        <AlertCircle className="text-amber-600 shrink-0 mt-0.5" size={20} />
        <div className="text-xs text-amber-900 space-y-1">
          <p className="font-bold text-sm">AI Form Coach Safety Note</p>
          <p>
            Keep your full body visible in the webcam frame with good lighting. Stop immediately if you feel sharp pain, dizziness, or chest discomfort.
          </p>
        </div>
      </div>

      {/* Animated Form Guide Modal */}
      <Modal
        open={!!guideExercise}
        onClose={() => setGuideExercise(null)}
        title={guideExercise ? `Ideal Form: ${guideExercise.name}` : ''}
      >
        {guideExercise && (
          <div className="space-y-4">
            <ExerciseAnimation type={guideExercise.demoType} />
            <div>
              <p className="text-xs font-bold uppercase text-slate-500">
                Target Muscles
              </p>
              <p className="text-sm font-semibold text-emerald-700">
                {guideExercise.targetMuscles}
              </p>
            </div>
            <p className="text-sm text-slate-600">{guideExercise.description}</p>
            <div>
              <p className="text-xs font-bold uppercase text-slate-500 mb-1">
                Key Form Cues
              </p>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {guideExercise.cues.map((c) => (
                  <li key={c} className="flex items-start gap-2">
                    <CheckCircle2 size={15} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              to={`/patient/workout/coach?exercise=${guideExercise.id}`}
              onClick={() => setGuideExercise(null)}
            >
              <Button className="w-full flex items-center justify-center gap-2 !py-3">
                <Camera size={16} /> Start Live AI Camera Coach
              </Button>
            </Link>
          </div>
        )}
      </Modal>
    </div>
  );
}