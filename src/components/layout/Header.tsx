import type { FC } from 'react';
import { Dog, UserCheck } from 'lucide-react';
import { calculateAgeLabel, formatFullDateJp, getTodayJst } from '../../lib/dateUtils';

interface HeaderProps {
  petName: string;
  birthDate: string;
  memberName: string;
}

export const Header: FC<HeaderProps> = ({ petName, birthDate, memberName }) => {
  const todayLabel = formatFullDateJp(getTodayJst());
  const ageLabel = calculateAgeLabel(birthDate);

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
            <Dog className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                {petName || '愛犬の健康管理'}
              </h1>
              {ageLabel && (
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                  {ageLabel}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">{todayLabel}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
          <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
          <span>{memberName}</span>
        </div>
      </div>
    </header>
  );
};