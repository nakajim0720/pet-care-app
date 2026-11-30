import type { FC } from 'react';
import { CheckCircle2, Trash2 } from 'lucide-react';
import { getKcalPerGram } from '../../lib/calculator';
import type { PetFood } from '../../types/pet';

interface FoodListProps {
  foods: PetFood[];
  onToggleActiveMain: (foodId: string) => Promise<void>;
  onChangeBlendRatio: (foodId: string, ratio: number) => Promise<void>;
  onDeleteFood: (foodId: string) => Promise<void>;
}

export const FoodList: FC<FoodListProps> = ({
  foods,
  onToggleActiveMain,
  onChangeBlendRatio,
  onDeleteFood,
}) => {
  const mainFoods = foods.filter((f) => f.category === 'main');
  const treatFoods = foods.filter((f) => f.category === 'treat');

  const activeMains = mainFoods.filter((f) => f.isPrimary);
  const totalRatio = activeMains.reduce(
    (sum, f) => sum + (f.blendRatio > 0 ? f.blendRatio : 1),
    0
  );

  return (
    <div className="space-y-4">
      {/* 主食フード一覧 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">
            登録済みの主食フード（{mainFoods.length}件）
          </h3>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
            使用中: {activeMains.length}種類
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          混ぜて使うフードをすべて「使用中」にし、それぞれの配合比率（例：70 と 30、または 50 : 30 : 20）を入力してください。
        </p>

        {mainFoods.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">まだ登録がありません。</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {mainFoods.map((food) => {
              const perGram = Math.round(getKcalPerGram(food) * 100) / 100;
              const isActive = food.isPrimary;
              const sharePercent =
                isActive && totalRatio > 0
                  ? Math.round(
                      ((food.blendRatio > 0 ? food.blendRatio : 1) /
                        totalRatio) *
                        1000
                    ) / 10
                  : 0;

              return (
                <li
                  key={food.id}
                  className={`rounded-xl border p-3.5 transition ${
                    isActive
                      ? 'border-emerald-500 bg-emerald-50/40'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {isActive && (
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white">
                            <CheckCircle2 className="h-3 w-3" />
                            使用中（{sharePercent}%）
                          </span>
                        )}
                        <span className="text-base font-bold text-slate-900">
                          {food.name}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-slate-600">
                        表記：{food.baseGrams}gあたり {food.baseKcal}kcal（1g ={' '}
                        {perGram}kcal）
                        {food.gramsPerCup
                          ? ` ／ 1カップ=${food.gramsPerCup}g`
                          : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="フードを削除"
                      onClick={() => {
                        if (
                          window.confirm(`「${food.name}」を削除しますか？`)
                        ) {
                          void onDeleteFood(food.id);
                        }
                      }}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        void onToggleActiveMain(food.id);
                      }}
                      className={`min-h-10 rounded-lg px-3.5 py-1.5 text-xs font-bold ${
                        isActive
                          ? 'border border-emerald-600 bg-white text-emerald-700'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {isActive ? '使用中から外す' : 'このフードを使用する'}
                    </button>

                    {isActive && (
                      <div className="flex items-center gap-1.5">
                        <label className="text-xs font-bold text-slate-700">
                          配合比率:
                        </label>
                        <input
                          type="number"
                          inputMode="numeric"
                          min="1"
                          max="100"
                          value={food.blendRatio}
                          onChange={(e) => {
                            const val = Math.max(1, Number(e.target.value) || 1);
                            void onChangeBlendRatio(food.id, val);
                          }}
                          className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-center text-base font-bold text-slate-900"
                        />
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* おやつ一覧 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <h3 className="text-base font-bold text-slate-900">
          登録済みのおやつ（{treatFoods.length}件）
        </h3>
        {treatFoods.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">まだ登録がありません。</p>
        ) : (
          <ul className="mt-2 divide-y divide-slate-100">
            {treatFoods.map((treat) => (
              <li
                key={treat.id}
                className="flex items-center justify-between py-2.5 text-sm"
              >
                <div>
                  <p className="font-bold text-slate-900">{treat.name}</p>
                  <p className="text-xs text-slate-600">
                    {treat.baseGrams}gあたり {treat.baseKcal}kcal
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="おやつを削除"
                  onClick={() => {
                    if (window.confirm(`「${treat.name}」を削除しますか？`)) {
                      void onDeleteFood(treat.id);
                    }
                  }}
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};