import type { FC } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import type { PetFood } from '../../types/pet';

interface BlendSliderProps {
  primaryFood: PetFood | null;
  secondaryFood: PetFood | null;
  onChangeBlendRatio: (newPrimaryRatio: number) => Promise<void>;
}

export const BlendSlider: FC<BlendSliderProps> = ({
  primaryFood,
  secondaryFood,
  onChangeBlendRatio,
}) => {
  if (!primaryFood || !secondaryFood) {
    return null;
  }

  const primaryRatio = primaryFood.blendRatio;
  const secondaryRatio = 100 - primaryRatio;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
          <SlidersHorizontal className="h-4 w-4 text-emerald-600" />
          <span>2種類のフード混ぜ合わせ割合</span>
        </div>
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
          {primaryRatio}% : {secondaryRatio}%
        </span>
      </div>

      <div className="mt-3">
        <input
          type="range"
          min={10}
          max={100}
          step={5}
          value={primaryRatio}
          aria-label="メインフードのブレンド割合"
          onChange={(e) => {
            void onChangeBlendRatio(Number(e.target.value));
          }}
          className="h-3 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-emerald-600"
        />
        <div className="mt-1.5 flex justify-between text-xs font-semibold text-slate-600">
          <span className="max-w-[48%] truncate">
            メイン: {primaryFood.name}（{primaryRatio}%）
          </span>
          <span className="max-w-[48%] truncate text-right">
            サブ: {secondaryFood.name}（{secondaryRatio}%）
          </span>
        </div>
      </div>
    </div>
  );
};