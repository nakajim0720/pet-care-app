import type { FC } from 'react';
import { Bone, Home, Scale, Settings } from 'lucide-react';
import type { NavTab } from '../../types/pet';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

const NAV_ITEMS: ReadonlyArray<{
  id: NavTab;
  label: string;
  Icon: typeof Home;
}> = [
  { id: 'home', label: 'ごはん・ホーム', Icon: Home },
  { id: 'weight', label: '体重グラフ', Icon: Scale },
  { id: 'food', label: 'フード登録', Icon: Bone },
  { id: 'settings', label: '設定・家族', Icon: Settings },
];

export const BottomNav: FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  return (
    <nav
      aria-label="メインナビゲーション"
      className="fixed right-0 bottom-0 left-0 z-30 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto grid max-w-xl grid-cols-4">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`flex min-h-16 flex-col items-center justify-center gap-1 px-1 py-2 text-xs font-bold transition-colors ${
                isActive
                  ? 'bg-emerald-50/70 text-emerald-700'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <Icon
                className={`h-6 w-6 ${
                  isActive ? 'text-emerald-600' : 'text-slate-400'
                }`}
              />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};