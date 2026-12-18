import { useAuth } from '../../context/AuthContext';
import { calculateDiet } from '../../services/dietService';

export default function Diet() {
  const { user } = useAuth();
  const diet = calculateDiet(user);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Personalized Diet Plan</h1>
      <p className="text-slate-500">Calculated based on your weight ({user.weight}kg) and conditions.</p>
      
      <div className="bg-white p-6 rounded-2xl border space-y-4">
        <div className="border-l-4 border-emerald-500 pl-4">
          <p className="font-bold">Breakfast</p><p className="text-slate-600">{diet.meals.breakfast}</p>
        </div>
        <div className="border-l-4 border-blue-500 pl-4">
          <p className="font-bold">Lunch</p><p className="text-slate-600">{diet.meals.lunch}</p>
        </div>
        <div className="border-l-4 border-amber-500 pl-4">
          <p className="font-bold">Snack</p><p className="text-slate-600">{diet.meals.snack}</p>
        </div>
        <div className="border-l-4 border-purple-500 pl-4">
          <p className="font-bold">Dinner</p><p className="text-slate-600">{diet.meals.dinner}</p>
        </div>
      </div>
    </div>
  );
}