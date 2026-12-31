import { ClipboardList, FlaskConical, LayoutDashboard, Stethoscope } from 'lucide-react';
import type { ActiveView } from '../types/health';

interface MobileBottomNavProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
}

const ITEMS: Array<{ id: ActiveView; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'vitals', label: 'Vitals', icon: ClipboardList },
  { id: 'b12', label: 'B12', icon: FlaskConical },
  { id: 'symptoms', label: 'Symptoms', icon: Stethoscope },
];

export function MobileBottomNav({ activeView, onSelectView }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed bottom-0 inset-x-0 z-30 lg:hidden flex h-15 items-center justify-around border-t border-slate-200 bg-white/95 backdrop-blur px-2 pb-[env(safe-area-inset-bottom)]"
    >
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeView === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectView(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`flex flex-1 flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
              isActive ? 'text-teal-700' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
