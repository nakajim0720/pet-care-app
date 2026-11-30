import type { FC } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import type { FoodAllocationItem } from '../../types/pet';

interface BlendSliderProps {
  allocations: FoodAllocationItem[];
  onChangeFoodRatio: (foodId: string, newRatio: number) => Promise<void>;
}

export const BlendSlider: FC<BlendSliderProps> = ({
  allocations,
  onChangeFoodRatio,
}) => {
  const ratioItems = allocations.filter((a) => a.mode === 'ratio');

  if (ratioItems.length < 2) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
          <SlidersHorizontal className="h-4 w-4 text-emerald-600" />
          <span>割合（%）指定フードの比率調整</span>
        </div>
      </div>

      <div className="mt-3 space-y-3">
        {ratioItems.map(({ food, normalizedPercent }) => (
          <div key={food.id} className="rounded-xl bg-slate-50 p-3">
            <div className="flex items-center justify-between gap-2 text-xs font-bold">
              <span className="truncate text-slate-800">{food.name}</span>
              <span className="shrink-0 text-emerald-700">
                比率値: {food.blendRatio}（全体比 {normalizedPercent}%）
              </span>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <input
                type="range"
                min={5}
                max={100}
                step={5}
                value={food.blendRatio}
                aria-label={`${food.name}の比率`}
                onChange={(e) => {
                  void onChangeFoodRatio(food.id, Number(e.target.value));
                }}
                className="h-3 flex-1 cursor-pointer appearance-none rounded-lg bg-slate-200 accent-emerald-600"
              />
              <span className="w-12 text-right text-sm font-extrabold text-slate-900">
                {normalizedPercent}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};