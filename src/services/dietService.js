// src/services/dietService.js

export function generateClinicalDiet(user, records, goal = 'maintain', dietType = 'veg') {
  const weight = Number(user.weight) || 70;
  const height = Number(user.height) || 170;
  const age = Number(user.age) || 30;
  const gender = user.gender || 'Male';
  const conditions = (user.conditions || '').toLowerCase();

  // 1. Calculate BMI
  const heightInMeters = height / 100;
  const bmi = Number((weight / (heightInMeters * heightInMeters)).toFixed(1));
  let bmiCategory = 'Normal';
  if (bmi < 18.5) bmiCategory = 'Underweight';
  else if (bmi >= 25 && bmi < 29.9) bmiCategory = 'Overweight';
  else if (bmi >= 30) bmiCategory = 'Obese';

  // 2. Calculate BMR & TDEE
  let bmr = 10 * weight + 6.25 * height - 5 * age;
  bmr = gender === 'Male' ? bmr + 5 : bmr - 161;
  let tdee = Math.round(bmr * 1.55);

  if (goal === 'lose') tdee = Math.max(1200, tdee - 500);
  if (goal === 'gain') tdee += 300;

  // 3. Analyze Medical Records
  const alerts = [];
  let macroSplit = { p: 0.30, c: 0.45, f: 0.25 };
  let primaryCondition = 'General Health';

  records.forEach(rec => {
    const title = (rec.title || '').toLowerCase();
    const status = (rec.status || '').toLowerCase();

    if (status !== 'normal' && status !== 'filed') {
      if (title.includes('lipid') || title.includes('cholesterol')) {
        alerts.push({ condition: 'High Cholesterol', advice: 'Increase soluble fiber. Avoid deep-fried foods. Add walnuts and flaxseeds.' });
        macroSplit = { p: 0.30, c: 0.40, f: 0.30 };
        primaryCondition = 'High Cholesterol';
      }
      if (title.includes('cbc') || title.includes('hemoglobin')) {
        alerts.push({ condition: 'Low Hemoglobin (Anemia)', advice: 'Increase iron intake. Pair with Vitamin C (lemon) for better absorption.' });
        macroSplit = { p: 0.25, c: 0.50, f: 0.25 };
        primaryCondition = 'Anemia';
      }
      if (title.includes('sugar') || title.includes('glucose') || title.includes('hba1c')) {
        alerts.push({ condition: 'High Blood Sugar', advice: 'Strict low-GI diet. Eliminate refined sugars and white rice.' });
        macroSplit = { p: 0.30, c: 0.35, f: 0.35 };
        primaryCondition = 'Diabetes';
      }
    }
  });

  if (conditions.includes('diabet')) {
    macroSplit = { p: 0.30, c: 0.35, f: 0.35 };
    primaryCondition = 'Diabetes';
    if (!alerts.some(a => a.condition.includes('Sugar'))) {
      alerts.push({ condition: 'Diabetes (Profile)', advice: 'Maintain a strict low-GI diet to manage blood sugar levels.' });
    }
  } else if (conditions.includes('pcos')) {
    macroSplit = { p: 0.35, c: 0.30, f: 0.35 };
    primaryCondition = 'PCOS';
    alerts.push({ condition: 'PCOS', advice: 'Low carb, high protein diet to manage insulin resistance.' });
  }

  // 4. Generate Meals
  const meals = {
    diabetes: {
      veg: { breakfast: 'Methi paratha (1) with curd', lunch: '2 Jowar rotis, moong dal, spinach', snack: 'Roasted seeds, black coffee', dinner: 'Grilled tofu, large bowl of salad' },
      'non-veg': { breakfast: 'Egg bhurji (2) with 1 multigrain toast', lunch: 'Grilled chicken breast, brown rice, broccoli', snack: 'Boiled egg, green tea', dinner: 'Grilled fish, steamed vegetables' }
    },
    cholesterol: {
      veg: { breakfast: 'Oats porridge with flaxseeds', lunch: 'Brown rice, rajma, cucumber salad', snack: 'Walnuts, 1 apple', dinner: 'Tofu bhurji, steamed broccoli' },
      'non-veg': { breakfast: 'Egg whites (3) with spinach', lunch: 'Baked fish, quinoa salad', snack: 'Handful of almonds', dinner: 'Grilled chicken breast, asparagus' }
    },
    anemia: {
      veg: { breakfast: 'Poha with peanuts and lemon', lunch: 'Rice, palak paneer, beetroot', snack: 'Dates (2), pumpkin seeds', dinner: 'Dal, 1 roti, green leafy veg' },
      'non-veg': { breakfast: 'Eggs (2) with spinach', lunch: 'Chicken curry, rice', snack: 'Dates, nuts', dinner: 'Fish curry, 1 roti, spinach' }
    },
    general: {
      veg: { breakfast: 'Oats with milk, banana, almonds', lunch: '2 rotis, dal, mixed vegetables', snack: 'Green tea, roasted chana', dinner: 'Brown rice, paneer bhurji, salad' },
      'non-veg': { breakfast: 'Egg omelette (2), whole wheat toast', lunch: 'Chicken curry, 2 rotis, salad', snack: 'Greek yogurt, fruit', dinner: 'Grilled fish, brown rice, veggies' }
    }
  };

  let mealPlan = meals.general[dietType];
  if (primaryCondition === 'Diabetes') mealPlan = meals.diabetes[dietType];
  else if (primaryCondition === 'High Cholesterol') mealPlan = meals.cholesterol[dietType];
  else if (primaryCondition === 'Anemia') mealPlan = meals.anemia[dietType];

  const distribute = (total, pct) => Math.round(total * pct);
  const mealsWithMacros = [
    { name: 'Breakfast', time: '8:00 AM', pct: 0.25, items: mealPlan.breakfast },
    { name: 'Lunch', time: '1:00 PM', pct: 0.35, items: mealPlan.lunch },
    { name: 'Snack', time: '5:00 PM', pct: 0.10, items: mealPlan.snack },
    { name: 'Dinner', time: '8:30 PM', pct: 0.30, items: mealPlan.dinner },
  ].map(m => ({
    ...m,
    cals: distribute(tdee, m.pct),
    p: distribute((tdee * macroSplit.p) / 4, m.pct),
    c: distribute((tdee * macroSplit.c) / 4, m.pct),
    f: distribute((tdee * macroSplit.f) / 9, m.pct),
  }));

  // 5. Generate Habits
  const habits = ['Drink at least 3 liters of water daily.', 'Aim for 7-8 hours of quality sleep.'];
  if (bmiCategory === 'Overweight' || bmiCategory === 'Obese') {
    habits.push('Walk 10,000 steps daily to burn excess fat.');
    habits.push('Avoid sugary drinks and midnight snacking.');
  } else if (bmiCategory === 'Underweight') {
    habits.push('Eat 5-6 small meals a day instead of 3 large ones.');
    habits.push('Include healthy calorie-dense foods like nuts, seeds, and ghee.');
  }
  if (primaryCondition === 'Diabetes') habits.push('Check blood sugar levels regularly and never skip meals.');
  if (primaryCondition === 'High Cholesterol') habits.push('Engage in 30 minutes of cardio 4 times a week.');
  if (primaryCondition === 'Anemia') habits.push('Avoid drinking tea/coffee immediately after meals as it blocks iron absorption.');

  return {
    bmr, tdee, bmi, bmiCategory,
    macros: {
      protein: Math.round((tdee * macroSplit.p) / 4),
      carbs: Math.round((tdee * macroSplit.c) / 4),
      fat: Math.round((tdee * macroSplit.f) / 9),
    },
    alerts, meals: mealsWithMacros, habits
  };
}