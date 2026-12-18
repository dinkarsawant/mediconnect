// src/services/workoutService.js

export function generateClinicalWorkout(user, goal = 'maintain') {
  const weight = Number(user.weight) || 70;
  const height = Number(user.height) || 170;
  const age = Number(user.age) || 30;
  const conditions = (user.conditions || '').toLowerCase();
  
  // Calculate BMI
  const heightInMeters = height / 100;
  const bmi = Number((weight / (heightInMeters * heightInMeters)).toFixed(1));
  let bmiCategory = 'Normal';
  if (bmi < 18.5) bmiCategory = 'Underweight';
  else if (bmi >= 25 && bmi < 29.9) bmiCategory = 'Overweight';
  else if (bmi >= 30) bmiCategory = 'Obese';

  const has = (k) => conditions.includes(k);

  // Default Plan Structure
  let plan = {
    focus: 'General Fitness & Longevity',
    weeklyGoal: '150 mins moderate cardio + 2 days strength',
    warmup: '5 mins light walking + arm circles',
    mainWorkout: [],
    cooldown: '5 mins static stretching (hamstrings, back)',
    precautions: ['Stay hydrated', 'Stop if you feel dizzy']
  };

  // 1. Condition-Based Overrides (Safety First)
  if (has('diabet')) {
    plan.focus = 'Blood Sugar Management & Insulin Sensitivity';
    plan.weeklyGoal = '150 mins cardio + 3 days light resistance';
    plan.mainWorkout.push(
      { time: 'Post-Meal', title: 'Brisk Walk', detail: '15 mins after breakfast & dinner', intensity: 'Low-Moderate' },
      { time: 'Evening', title: 'Resistance Bands', detail: '20 mins (Squats, rows, chest press)', intensity: 'Moderate' }
    );
    plan.precautions.push('Carry fast-acting sugar (candy/juice) in case of hypoglycemia.', 'Check blood sugar before and after exercise.');
  } 
  else if (has('hypertens')) {
    plan.focus = 'Heart Health & Blood Pressure Control';
    plan.weeklyGoal = '150 mins steady-state cardio (No heavy lifting)';
    plan.mainWorkout.push(
      { time: 'Morning', title: 'Brisk Walking', detail: '30 mins at a conversational pace', intensity: 'Moderate' },
      { time: 'Evening', title: 'Yoga & Deep Breathing', detail: '15 mins (Anulom Vilom, Shavasana)', intensity: 'Low' }
    );
    plan.precautions.push('Avoid holding your breath during exercise (Valsalva maneuver).', 'Monitor BP before workouts if feeling unwell.');
  }
  else if (has('asthma')) {
    plan.focus = 'Lung Capacity & Gentle Endurance';
    plan.mainWorkout.push(
      { time: 'Morning', title: 'Indoor Cycling / Walking', detail: '20 mins (avoid cold, dry air)', intensity: 'Low-Moderate' },
      { time: 'Evening', title: 'Pranayama', detail: '10 mins (alternate nostril breathing)', intensity: 'Low' }
    );
    plan.precautions.push('Keep your rescue inhaler nearby.', 'Warm up for at least 10 minutes before intense activity.');
  }
  else if (has('pcos')) {
    plan.focus = 'Hormone Balance & Insulin Resistance';
    plan.mainWorkout.push(
      { time: 'Morning', title: 'Strength Training', detail: '30 mins (Bodyweight or weights)', intensity: 'Moderate-High' },
      { time: 'Evening', title: 'HIIT / Cardio', detail: '15 mins (2-3 days a week)', intensity: 'High' }
    );
    plan.precautions.push('Prioritize sleep and rest days to manage cortisol levels.');
  }
  // 2. BMI / Goal-Based Overrides (If no severe conditions)
  else if (bmiCategory === 'Obese' || bmiCategory === 'Overweight') {
    plan.focus = goal === 'lose' ? 'Fat Loss (Low Impact)' : 'Joint-Safe Fitness';
    plan.mainWorkout.push(
      { time: 'Morning', title: 'Brisk Walking / Swimming', detail: '40 mins (Protect your knees)', intensity: 'Moderate' },
      { time: 'Evening', title: 'Full Body Strength', detail: '20 mins (Wall pushups, chair squats)', intensity: 'Moderate' }
    );
  }
  else if (bmiCategory === 'Underweight' || goal === 'gain') {
    plan.focus = 'Muscle Hypertrophy & Strength';
    plan.weeklyGoal = '3-4 days resistance training, minimal cardio';
    plan.mainWorkout.push(
      { time: 'Morning', title: 'Weight Training', detail: '45 mins (Push/Pull/Legs split)', intensity: 'High' },
      { time: 'Evening', title: 'Light Stretching', detail: '10 mins (Focus on recovery)', intensity: 'Low' }
    );
    plan.precautions.push('Ensure a caloric surplus and high protein intake for muscle growth.');
  }
  else {
    // Default Normal/Healthy Plan
    plan.mainWorkout.push(
      { time: 'Morning', title: 'Jogging / Cycling', detail: '30 mins', intensity: 'Moderate' },
      { time: 'Evening', title: 'Bodyweight Strength', detail: '20 mins (Pushups, squats, planks)', intensity: 'Moderate' }
    );
  }

  return plan;
}