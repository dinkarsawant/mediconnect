import { Bell } from 'lucide-react';
import { useState } from 'react';

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button onClick={() => setIsOpen(!isOpen)} className="relative p-2 text-slate-400 hover:bg-slate-100 rounded-full transition">
        <Bell size={20} />
        <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 border border-white"></span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-lg z-50">
          <h3 className="font-bold text-slate-800 mb-2">Notifications</h3>
          <div className="text-sm text-slate-500 text-center py-4">No new notifications</div>
        </div>
      )}
    </div>
  );
}