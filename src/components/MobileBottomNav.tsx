import React from 'react';
import { CalendarCheck, CarFront, ClipboardList, Compass } from 'lucide-react';

interface MobileBottomNavProps {
  activeSection: string;
}

const ITEMS = [
  { id: 'book', label: 'Book', href: '#book', icon: Compass },
  { id: 'fleet', label: 'Fleet', href: '#fleet', icon: CarFront },
  { id: 'my-bookings', label: 'Trips', href: '#my-bookings', icon: CalendarCheck },
  { id: 'operator', label: 'Operator', href: '#operator', icon: ClipboardList },
];

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ activeSection }) => {
  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white/95 backdrop-blur-md border-t border-border-hairline pb-safe"
    >
      <div className="grid grid-cols-4 h-14">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <a
              key={item.id}
              href={item.href}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                active ? 'text-navy-900 font-semibold' : 'text-ink-muted hover:text-navy-900'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'text-amber-brand' : ''}`} strokeWidth={active ? 2.2 : 1.75} />
              <span className="whitespace-nowrap">{item.label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
};
