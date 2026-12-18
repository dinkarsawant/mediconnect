// src/services/workoutCoachService.js
import { supabase } from './supabaseClient';

const LOCAL_KEY = 'mc_workout_sessions_v2';

export const MUSCLE_GROUPS = [
  'All',
  'Chest',
  'Arms',
  'Legs',
  'Shoulders',
  'Core',
];

export const EXERCISE_CONFIG = {
  bicepCurl: {
    id: 'bicepCurl',
    name: 'Dumbbell / Bicep Curl',
    muscleGroup: 'Arms',
    targetMuscles: 'Biceps, Brachialis, Forearms',
    difficulty: 'Beginner',
    met: 3.5,
    description:
      'Stand tall with dumbbells at your sides. Keep elbows pinned near your torso and curl the weight up toward shoulders, then lower under control.',
    cues: [
      'Keep elbows pinned close to your ribs',
      'Curl until elbow angle is below 45°',
      'Do not swing torso or shoulders',
      'Lower slowly to full extension',
    ],
    idealTopAngle: 45,
    idealBottomAngle: 155,
    points: { a: 11, b: 13, c: 15, secondary: [12, 14, 16] },
    demoType: 'curl',
  },
  chestPress: {
    id: 'chestPress',
    name: 'Chest Press / Push-up',
    muscleGroup: 'Chest',
    targetMuscles: 'Pectorals, Triceps, Anterior Deltoids',
    difficulty: 'Intermediate',
    met: 5.0,
    description:
      'Keep body in a straight line from head to heels. Lower chest until elbows reach about 90°, pause briefly, then press back to full extension.',
    cues: [
      'Keep core braced—do not drop hips',
      'Lower elbows to ~90° at chest level',
      'Press smoothly to full extension',
      'Keep wrists stacked over elbows',
    ],
    idealTopAngle: 160,
    idealBottomAngle: 90,
    points: { a: 11, b: 13, c: 15, secondary: [12, 14, 16] },
    demoType: 'chestPress',
  },
  squat: {
    id: 'squat',
    name: 'Bodyweight / Barbell Squat',
    muscleGroup: 'Legs',
    targetMuscles: 'Quadriceps, Glutes, Hamstrings, Core',
    difficulty: 'Beginner',
    met: 5.5,
    description:
      'Stand with feet shoulder-width apart. Push hips back and bend knees until thighs are near parallel, keeping chest up, then drive through heels to stand.',
    cues: [
      'Keep chest up and back straight',
      'Push knees outward in line with toes',
      'Lower until knee angle is ~90°',
      'Drive through heels to stand',
    ],
    idealTopAngle: 165,
    idealBottomAngle: 95,
    points: { a: 23, b: 25, c: 27, secondary: [24, 26, 28] },
    demoType: 'squat',
  },
  legPress: {
    id: 'legPress',
    name: 'Leg Press',
    muscleGroup: 'Legs',
    targetMuscles: 'Quadriceps, Glutes, Calves',
    difficulty: 'Intermediate',
    met: 5.0,
    description:
      'Sit with back supported and feet on platform. Push through the heels until legs are nearly straight, then bend knees to bring platform down to ~90°.',
    cues: [
      'Keep lower back pressed against pad',
      'Do not lock knees at the top',
      'Lower until knees reach ~90°',
      'Push evenly through mid-foot and heels',
    ],
    idealTopAngle: 155,
    idealBottomAngle: 90,
    points: { a: 23, b: 25, c: 27, secondary: [24, 26, 28] },
    demoType: 'legPress',
  },
  shoulderPress: {
    id: 'shoulderPress',
    name: 'Shoulder Press',
    muscleGroup: 'Shoulders',
    targetMuscles: 'Deltoids, Triceps, Upper Chest',
    difficulty: 'Intermediate',
    met: 4.5,
    description:
      'Start with hands near shoulder height, core braced. Press overhead until arms are nearly straight, then lower under control.',
    cues: [
      'Brace core, avoid arching lower back',
      'Press straight overhead',
      'Lower under control to shoulder height',
    ],
    idealTopAngle: 160,
    idealBottomAngle: 80,
    points: { a: 11, b: 13, c: 15, secondary: [12, 14, 16] },
    demoType: 'shoulderPress',
  },
  plank: {
    id: 'plank',
    name: 'Forearm Plank / Core Hold',
    muscleGroup: 'Core',
    targetMuscles: 'Rectus Abdominis, Obliques, Lower Back',
    difficulty: 'Beginner',
    met: 3.8,
    description:
      'Rest on forearms and toes. Keep shoulders over elbows, hips level, and body in a straight line from head to heels.',
    cues: [
      'Keep shoulder-hip-ankle line straight',
      'Squeeze glutes and brace abs',
      'Do not let hips sag or pike up',
    ],
    idealTopAngle: 165,
    idealBottomAngle: 145,
    points: { a: 11, b: 23, c: 27, secondary: [12, 24, 28] },
    demoType: 'plank',
    isHold: true,
  },
};

export const POSE_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 7],
  [0, 4], [4, 5], [5, 6], [6, 8],
  [9, 10],
  [11, 12], [11, 13], [13, 15], [15, 17], [15, 19], [15, 21],
  [12, 14], [14, 16], [16, 18], [16, 20], [16, 22],
  [11, 23], [12, 24], [23, 24],
  [23, 25], [25, 27], [27, 29], [29, 31],
  [24, 26], [26, 28], [28, 30], [30, 32],
];

export function calculateAngle(a, b, c) {
  if (!a || !b || !c) return 180;
  const radians =
    Math.atan2(c.y - b.y, c.x - b.x) -
    Math.atan2(a.y - b.y, a.x - b.x);
  let angle = Math.abs((radians * 180) / Math.PI);
  if (angle > 180) angle = 360 - angle;
  return Math.round(angle);
}

export function getWeeklyDates(referenceDate = new Date()) {
  const current = new Date(referenceDate);
  const day = current.getDay(); // 0 = Sun, 1 = Mon
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(current);
  monday.setDate(current.getDate() + diffToMonday);
  monday.setHours(0, 0, 0, 0);

  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const planFocus = [
    'Chest & Triceps',
    'Back & Biceps',
    'Legs & Glutes',
    'Shoulders & Core',
    'Cardio + Abs',
    'Full Body AI Coach',
    'Rest & Recovery',
  ];

  return labels.map((label, idx) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + idx);
    const iso = d.toISOString().slice(0, 10);
    const isToday = new Date().toISOString().slice(0, 10) === iso;
    return {
      dayIndex: idx,
      label,
      iso,
      isToday,
      isRest: idx === 6,
      focus: planFocus[idx],
      displayDate: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    };
  });
}

export function createExerciseAnalyzer(exerciseId) {
  const config = EXERCISE_CONFIG[exerciseId] || EXERCISE_CONFIG.squat;
  return {
    config,
    stage: 'START',
    reps: 0,
    goodReps: 0,
    holdSeconds: 0,
    lastFeedback: 'Position your full body in the camera frame.',
    totalFrames: 0,
    goodFrames: 0,
    angle: 180,
    checklist: config.cues.map((cue) => ({ cue, ok: true })),

    analyze(landmarks) {
      const { a, b, c } = config.points;
      const angle = calculateAngle(landmarks[a], landmarks[b], landmarks[c]);
      this.angle = angle;
      this.totalFrames += 1;

      let feedback = 'Tracking posture...';
      let isGood = true;
      const checklist = config.cues.map((cue) => ({ cue, ok: true }));

      if (exerciseId === 'bicepCurl') {
        const elbow = landmarks[13];
        const shoulder = landmarks[11];
        const drift = Math.abs((elbow?.x || 0) - (shoulder?.x || 0));
        if (drift > 0.16) {
          isGood = false;
          feedback = 'Keep elbow pinned close to your torso.';
          checklist[0].ok = false;
        }

        if (angle < config.idealTopAngle) {
          if (this.stage !== 'TOP') {
            this.stage = 'TOP';
            this.reps += 1;
            if (isGood) this.goodReps += 1;
          }
          feedback = isGood
            ? 'Great curl! Squeeze biceps and lower slowly.'
            : 'Curl depth good, but stop swinging your elbow.';
        } else if (angle > config.idealBottomAngle) {
          this.stage = 'BOTTOM';
          if (isGood) feedback = 'Curl up toward your shoulder.';
        } else {
          feedback = 'Lower all the way down for full range.';
          checklist[3].ok = false;
        }
      } else if (exerciseId === 'squat') {
        const shoulder = landmarks[11];
        const hip = landmarks[23];
        const knee = landmarks[25];
        const torsoAngle = calculateAngle(shoulder, hip, knee);
        if (torsoAngle < 45) {
          isGood = false;
          feedback = 'Chest up—avoid leaning too far forward.';
          checklist[0].ok = false;
        }

        if (angle < config.idealBottomAngle) {
          if (this.stage !== 'DOWN') {
            this.stage = 'DOWN';
            this.reps += 1;
            if (isGood) this.goodReps += 1;
          }
          feedback = isGood
            ? 'Great squat depth! Drive through your heels.'
            : 'Go back up with a straighter chest.';
        } else if (angle > config.idealTopAngle) {
          this.stage = 'UP';
          if (isGood) feedback = 'Standing tall. Begin next squat.';
        } else {
          feedback = 'Go deeper until thighs reach parallel.';
          checklist[2].ok = false;
        }
      } else if (exerciseId === 'legPress') {
        if (angle < config.idealBottomAngle) {
          this.stage = 'DOWN';
          feedback = 'Good knee bend (~90°). Now press up through heels.';
        } else if (angle > config.idealTopAngle) {
          if (this.stage === 'DOWN') {
            this.stage = 'UP';
            this.reps += 1;
            this.goodReps += 1;
            feedback = 'Rep complete! Keep back pressed to pad.';
          } else {
            this.stage = 'UP';
            feedback = 'Lower platform under control to ~90°.';
          }
        } else {
          feedback = 'Control the movement—do not lock knees.';
        }
      } else if (exerciseId === 'chestPress') {
        const shoulder = landmarks[11];
        const hip = landmarks[23];
        const ankle = landmarks[27];
        const bodyLine = calculateAngle(shoulder, hip, ankle);
        if (bodyLine < 145) {
          isGood = false;
          feedback = 'Keep body straight—do not drop hips.';
          checklist[0].ok = false;
        }

        if (angle < config.idealBottomAngle) {
          this.stage = 'DOWN';
          feedback = isGood ? 'Good depth! Press back up smoothly.' : 'Keep core tight and press up.';
        } else if (angle > config.idealTopAngle) {
          if (this.stage === 'DOWN') {
            this.stage = 'UP';
            this.reps += 1;
            if (isGood) this.goodReps += 1;
            feedback = isGood
              ? 'Strong rep! Full extension.'
              : 'Rep counted, but keep body aligned.';
          } else {
            this.stage = 'UP';
            feedback = 'Lower chest under control to ~90°.';
          }
        } else {
          feedback = 'Keep elbows around 45° from torso.';
          checklist[1].ok = false;
        }
      } else if (exerciseId === 'shoulderPress') {
        if (angle < config.idealBottomAngle) {
          this.stage = 'DOWN';
          feedback = 'Good shoulder height. Press overhead.';
        } else if (angle > config.idealTopAngle) {
          if (this.stage === 'DOWN') {
            this.stage = 'UP';
            this.reps += 1;
            this.goodReps += 1;
            feedback = 'Rep counted! Keep core braced.';
          } else {
            this.stage = 'UP';
            feedback = 'Lower under control to shoulder level.';
          }
        } else {
          feedback = 'Press straight up—do not flare elbows too wide.';
        }
      } else if (exerciseId === 'plank') {
        if (angle >= config.idealBottomAngle) {
          this.holdSeconds += 1 / 30;
          feedback = 'Great plank alignment! Hold steady and breathe.';
        } else {
          isGood = false;
          feedback = 'Hips are sagging or piking—straighten shoulder-hip-ankle line.';
          checklist[0].ok = false;
        }
      }

      if (isGood) this.goodFrames += 1;
      this.lastFeedback = feedback;
      this.checklist = checklist;

      const accuracy =
        this.totalFrames > 0
          ? Math.round((this.goodFrames / this.totalFrames) * 100)
          : 100;

      return {
        angle,
        reps: this.reps,
        stage: this.stage,
        feedback,
        isGood,
        accuracy,
        holdSeconds: Math.round(this.holdSeconds),
        checklist,
      };
    },
  };
}

export function estimateCalories(met, durationSeconds) {
  const minutes = Math.max(durationSeconds / 60, 0.5);
  return Math.round(met * 3.5 * 70 / 200 * minutes);
}

export function readLocalSessions() {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalSessions(list) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(list.slice(0, 200)));
  } catch {
    // ignore storage errors
  }
}

export async function fetchWorkoutSessions(userId) {
  let dbRows = [];
  if (userId) {
    try {
      const { data, error } = await supabase
        .from('workout_sessions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (!error && Array.isArray(data)) {
        dbRows = data;
      }
    } catch (e) {
      console.warn('DB workout fetch failed:', e);
    }
  }

  const localRows = readLocalSessions();
  const map = new Map();
  [...localRows, ...dbRows].forEach((row) => {
    const key = row.id || `${row.exercise}-${row.created_at}`;
    map.set(key, row);
  });

  return Array.from(map.values()).sort(
    (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
  );
}

export async function saveWorkoutSession({
  userId,
  exercise,
  muscleGroup = 'General',
  reps = 0,
  accuracy = 100,
  durationSeconds = 0,
  calories = 0,
  sets = 1,
}) {
  const formGrade =
    accuracy >= 90 ? 'A+' : accuracy >= 80 ? 'A' : accuracy >= 65 ? 'B' : 'C';

  const record = {
    user_id: userId || null,
    exercise,
    muscle_group: muscleGroup,
    reps,
    accuracy,
    duration_seconds: durationSeconds,
    calories,
    sets,
    form_grade: formGrade,
    created_at: new Date().toISOString(),
  };

  // Save locally first so UI always updates
  const local = readLocalSessions();
  local.unshift({ ...record, id: `local-${Date.now()}` });
  writeLocalSessions(local);

  if (userId) {
    try {
      const { data, error } = await supabase
        .from('workout_sessions')
        .insert(record)
        .select()
        .single();
      if (!error && data) return data;
    } catch (err) {
      console.warn('Supabase save failed, kept locally:', err);
    }
  }

  return record;
}