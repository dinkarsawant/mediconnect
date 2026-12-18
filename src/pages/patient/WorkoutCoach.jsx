// src/pages/patient/WorkoutCoach.jsx
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';
import {
  ArrowLeft,
  Camera,
  CameraOff,
  CheckCircle2,
  RotateCcw,
  Save,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  EXERCISE_CONFIG,
  POSE_CONNECTIONS,
  createExerciseAnalyzer,
  estimateCalories,
  saveWorkoutSession,
} from '../../services/workoutCoachService';
import { Badge, Button, Card } from '../../components/ui';

export default function WorkoutCoach() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialExercise = searchParams.get('exercise') || 'bicepCurl';

  const [selectedExercise, setSelectedExercise] = useState(
    EXERCISE_CONFIG[initialExercise] ? initialExercise : 'bicepCurl'
  );
  const [cameraOn, setCameraOn] = useState(false);
  const [loadingModel, setLoadingModel] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [reps, setReps] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [feedback, setFeedback] = useState('Choose an exercise and turn on your camera.');
  const [isGoodForm, setIsGoodForm] = useState(true);
  const [angle, setAngle] = useState(180);
  const [holdSeconds, setHoldSeconds] = useState(0);
  const [checklist, setChecklist] = useState([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [error, setError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const landmarkerRef = useRef(null);
  const analyzerRef = useRef(null);
  const animationRef = useRef(null);
  const lastSpokenRef = useRef('');
  const startTimeRef = useRef(null);

  const exerciseConfig = EXERCISE_CONFIG[selectedExercise];

  const resetSession = (exId = selectedExercise) => {
    const analyzer = createExerciseAnalyzer(exId);
    analyzerRef.current = analyzer;
    setReps(0);
    setAccuracy(100);
    setAngle(180);
    setHoldSeconds(0);
    setIsGoodForm(true);
    setFeedback('Position your full body in the camera frame.');
    setChecklist(analyzer.checklist);
    setElapsedSeconds(0);
    startTimeRef.current = Date.now();
    lastSpokenRef.current = '';
  };

  useEffect(() => {
    resetSession(selectedExercise);
  }, [selectedExercise]);

  const speak = (text) => {
    if (!voiceEnabled || !text || text === lastSpokenRef.current) return;
    if (!('speechSynthesis' in window)) return;
    lastSpokenRef.current = text;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1.05;
    window.speechSynthesis.speak(utter);
  };

  const loadPoseModel = async () => {
    if (landmarkerRef.current) return landmarkerRef.current;
    setLoadingModel(true);
    const vision = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
    );

    let landmarker;
    try {
      landmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numPoses: 1,
      });
    } catch {
      landmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
          delegate: 'CPU',
        },
        runningMode: 'VIDEO',
        numPoses: 1,
      });
    }

    landmarkerRef.current = landmarker;
    setModelReady(true);
    setLoadingModel(false);
    return landmarker;
  };

  const drawSkeleton = (landmarks, canvas, video, jointAngle, goodForm) => {
    const ctx = canvas.getContext('2d');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!landmarks) return;

    const color = goodForm ? '#22c55e' : '#ef4444';
    ctx.lineWidth = 4;
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';

    POSE_CONNECTIONS.forEach(([i, j]) => {
      const p1 = landmarks[i];
      const p2 = landmarks[j];
      if (!p1 || !p2) return;
      if ((p1.visibility ?? 1) < 0.35 || (p2.visibility ?? 1) < 0.35) return;
      ctx.beginPath();
      ctx.moveTo(p1.x * canvas.width, p1.y * canvas.height);
      ctx.lineTo(p2.x * canvas.width, p2.y * canvas.height);
      ctx.stroke();
    });

    landmarks.forEach((pt) => {
      if ((pt.visibility ?? 1) < 0.35) return;
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(pt.x * canvas.width, pt.y * canvas.height, 5, 0, 2 * Math.PI);
      ctx.fill();
    });

    const activeJoint = landmarks[exerciseConfig.points.b];
    if (activeJoint) {
      const x = activeJoint.x * canvas.width;
      const y = activeJoint.y * canvas.height;
      ctx.fillStyle = goodForm ? '#34d399' : '#f87171';
      ctx.beginPath();
      ctx.arc(x, y, 11, 0, 2 * Math.PI);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(`${jointAngle}°`, x + 14, y + 5);
    }
  };

  const runDetection = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const landmarker = landmarkerRef.current;

    if (!video || !canvas || !landmarker || video.readyState < 2) {
      animationRef.current = requestAnimationFrame(runDetection);
      return;
    }

    try {
      const results = landmarker.detectForVideo(video, performance.now());
      if (results?.landmarks?.length > 0) {
        const landmarks = results.landmarks[0];
        const result = analyzerRef.current.analyze(landmarks);

        setReps(result.reps);
        setAccuracy(result.accuracy);
        setAngle(result.angle);
        setHoldSeconds(result.holdSeconds || 0);
        setFeedback(result.feedback);
        setIsGoodForm(result.isGood);
        setChecklist(result.checklist || []);

        drawSkeleton(landmarks, canvas, video, result.angle, result.isGood);
        speak(result.feedback);
      } else {
        drawSkeleton(null, canvas, video, 180, true);
      }
    } catch (err) {
      console.warn('Pose detection warning:', err);
    }

    if (startTimeRef.current) {
      setElapsedSeconds(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }

    animationRef.current = requestAnimationFrame(runDetection);
  };

  const startCamera = async () => {
    setError('');
    setSavedMsg('');
    try {
      await loadPoseModel();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      resetSession(selectedExercise);
      setCameraOn(true);
      animationRef.current = requestAnimationFrame(runDetection);
    } catch (err) {
      console.error(err);
      setError(
        err.message ||
          'Camera permission denied or MediaPipe model failed to load. Allow camera access and try again.'
      );
    }
  };

  const stopCamera = () => {
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOn(false);
  };

  const handleSaveSession = async () => {
    const duration = startTimeRef.current
      ? Math.floor((Date.now() - startTimeRef.current) / 1000)
      : elapsedSeconds;
    const calories = estimateCalories(exerciseConfig.met, Math.max(duration, 30));

    await saveWorkoutSession({
      userId: user?.uid || user?.id,
      exercise: exerciseConfig.name,
      muscleGroup: exerciseConfig.muscleGroup,
      reps,
      accuracy,
      durationSeconds: duration,
      calories,
      sets: 1,
    });
    setSavedMsg('AI workout session saved to your 7-day weekly record!');
  };

  useEffect(() => {
    return () => {
      stopCamera();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/patient/workout"
          className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline"
        >
          <ArrowLeft size={16} /> Back to Workout Studio
        </Link>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setVoiceEnabled((v) => !v)}
            className="!py-1.5 text-xs flex items-center gap-1"
          >
            {voiceEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            {voiceEnabled ? 'Voice On' : 'Voice Off'}
          </Button>
          <Button
            variant="outline"
            onClick={() => resetSession(selectedExercise)}
            className="!py-1.5 text-xs flex items-center gap-1"
          >
            <RotateCcw size={14} /> Reset Reps
          </Button>
        </div>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Live AI Workout Form Coach
        </h1>
        <p className="text-sm text-slate-500">
          Real-time ML pose estimation checks joint angles, posture, and rep quality.
        </p>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {savedMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-3 rounded-xl text-sm">
          {savedMsg}
        </div>
      )}

      {/* Exercise Selector */}
      <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {Object.values(EXERCISE_CONFIG).map((ex) => (
          <button
            key={ex.id}
            type="button"
            onClick={() => {
              stopCamera();
              setSelectedExercise(ex.id);
            }}
            className={`rounded-2xl border p-3 text-left transition ${
              selectedExercise === ex.id
                ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-500/20'
                : 'border-slate-200 bg-white hover:border-emerald-300'
            }`}
          >
            <p className="text-[10px] font-bold uppercase text-emerald-700">
              {ex.muscleGroup}
            </p>
            <p className="font-bold text-slate-900 text-xs mt-0.5">{ex.name}</p>
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Camera Area */}
        <Card className="lg:col-span-2 p-0 overflow-hidden border-slate-200">
          <div
            className="relative aspect-video w-full overflow-hidden"
            style={{ background: '#0f172a' }}
          >
            <video
              ref={videoRef}
              playsInline
              muted
              className="absolute inset-0 h-full w-full object-cover"
              style={{ transform: 'scaleX(-1)' }}
            />
            <canvas
              ref={canvasRef}
              className="absolute inset-0 h-full w-full object-cover pointer-events-none"
              style={{ transform: 'scaleX(-1)' }}
            />

            {!cameraOn && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center space-y-4">
                <Camera size={48} className="text-emerald-400" />
                <p className="font-extrabold text-xl">Camera is off</p>
                <p className="text-xs text-slate-300 max-w-sm">
                  Click Start Camera and allow browser camera permission. Step back so your full body is visible.
                </p>
                <button
                  type="button"
                  onClick={startCamera}
                  disabled={loadingModel}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-extrabold text-base shadow-lg"
                  style={{
                    background: 'linear-gradient(135deg, #facc15 0%, #f59e0b 100%)',
                    color: '#1e293b',
                  }}
                >
                  <Camera size={20} />
                  {loadingModel ? 'Loading AI Pose Model...' : 'Start Camera Now'}
                </button>
              </div>
            )}

            {cameraOn && (
              <>
                <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
                  <span className="bg-black/75 text-white text-xs px-3 py-1 rounded-full flex items-center gap-1.5 font-semibold">
                    <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                    LIVE ML POSE
                  </span>
                  <span className="bg-black/75 text-emerald-300 text-xs px-2.5 py-1 rounded-full font-semibold">
                    Angle: {angle}°
                  </span>
                </div>

                <div
                  className={`absolute bottom-3 left-3 right-3 rounded-xl px-4 py-2.5 text-sm font-bold backdrop-blur ${
                    isGoodForm
                      ? 'bg-emerald-600/90 text-white'
                      : 'bg-rose-600/90 text-white'
                  }`}
                >
                  {feedback}
                </div>
              </>
            )}
          </div>

          <div className="p-4 bg-white flex flex-wrap items-center justify-between gap-3 border-t border-slate-200">
            <div className="flex items-center gap-2">
              {!cameraOn ? (
                <Button onClick={startCamera} disabled={loadingModel}>
                  {loadingModel ? 'Loading Model...' : 'Start Camera'}
                </Button>
              ) : (
                <Button variant="outline" onClick={stopCamera} className="flex items-center gap-2">
                  <CameraOff size={16} /> Stop Camera
                </Button>
              )}

              <Button
                variant="soft"
                onClick={handleSaveSession}
                disabled={reps === 0 && holdSeconds === 0}
                className="flex items-center gap-2"
              >
                <Save size={16} /> Save to Weekly Tracker
              </Button>
            </div>

            <span className="text-xs text-slate-500">
              Pose Model: {modelReady ? 'Loaded' : 'Not loaded'} · Duration: {elapsedSeconds}s
            </span>
          </div>
        </Card>

        {/* Live Stats + Ideal Form Side Panel */}
        <div className="space-y-4">
          <Card className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-800">Live Analytics</h2>
              <Badge tone={isGoodForm ? 'green' : 'red'}>
                {isGoodForm ? 'FORM GOOD' : 'FIX POSTURE'}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-3 text-center">
                <p className="text-xs text-slate-500">
                  {exerciseConfig.isHold ? 'Hold Time' : 'Reps Counted'}
                </p>
                <p className="text-2xl font-extrabold text-emerald-700">
                  {exerciseConfig.isHold ? `${holdSeconds}s` : reps}
                </p>
              </div>
              <div className="rounded-xl bg-blue-50 border border-blue-100 p-3 text-center">
                <p className="text-xs text-slate-500">Form Accuracy</p>
                <p className="text-2xl font-extrabold text-blue-700">{accuracy}%</p>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">Active Joint Angle</span>
                <span className="font-bold text-slate-800">{angle}°</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Est. Calories Burned</span>
                <span className="font-bold text-amber-700">
                  {estimateCalories(exerciseConfig.met, Math.max(elapsedSeconds, 30))} kcal
                </span>
              </div>
            </div>
          </Card>

          <Card className="p-4 space-y-3">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-600" />
              Ideal Form Guide — {exerciseConfig.name}
            </h2>

            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4 flex flex-col items-center">
              <svg viewBox="0 0 120 90" className="h-24 w-24">
                <circle cx="60" cy="18" r="9" fill="#059669" />
                <line x1="60" y1="27" x2="60" y2="52" stroke="#059669" strokeWidth="4" />
                <line x1="60" y1="33" x2="40" y2="48" stroke="#0d9488" strokeWidth="4" className="animate-pulse" />
                <line x1="40" y1="48" x2="40" y2="30" stroke="#0d9488" strokeWidth="4" className="animate-pulse" />
                <line x1="60" y1="33" x2="80" y2="48" stroke="#0d9488" strokeWidth="4" className="animate-pulse" />
                <line x1="80" y1="48" x2="80" y2="30" stroke="#0d9488" strokeWidth="4" className="animate-pulse" />
                <line x1="60" y1="52" x2="48" y2="82" stroke="#0891b2" strokeWidth="4" />
                <line x1="60" y1="52" x2="72" y2="82" stroke="#0891b2" strokeWidth="4" />
              </svg>
              <p className="text-xs font-semibold text-emerald-900 text-center mt-1">
                {exerciseConfig.cues[0]}
              </p>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {exerciseConfig.description}
            </p>

            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase text-slate-500">
                Live Posture Checklist
              </p>
              {(checklist.length ? checklist : exerciseConfig.cues.map((cue) => ({ cue, ok: true }))).map(
                (item, i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-2 text-xs p-2 rounded-lg ${
                      item.ok
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-rose-50 text-rose-800 font-semibold'
                    }`}
                  >
                    {item.ok ? (
                      <CheckCircle2 size={14} className="shrink-0 mt-0.5 text-emerald-600" />
                    ) : (
                      <XCircle size={14} className="shrink-0 mt-0.5 text-rose-600" />
                    )}
                    <span>{item.cue}</span>
                  </div>
                )
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}