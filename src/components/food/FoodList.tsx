import type { FC } from 'react';
import { CheckCircle2, Trash2 } from 'lucide-react';
import { getKcalPerGram } from '../../lib/calculator';
import type { PetFood } from '../../types/pet';

interface FoodListProps {
  foods: PetFood[];
  onSetPrimary: (foodId: string) => Promise<void>;
  onToggleSecondary: (foodId: string) => Promise<void>;
  onDeleteFood: (foodId: string) => Promise<void>;
}

export const FoodList: FC<FoodListProps> = ({
  foods,
  onSetPrimary,
  onToggleSecondary,
  onDeleteFood,
}) => {
  const mainFoods = foods.filter((f) => f.category === 'main');
  const treatFoods = foods.filter((f) => f.category === 'treat');

  return (
    <div className="space-y-4">
      {/* 主食フード一覧 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <h3 className="text-base font-bold text-slate-900">
          登録済みの主食フード（{mainFoods.length}件）
        </h3>
        {mainFoods.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">まだ登録がありません。</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {mainFoods.map((food) => {
              const perGram = Math.round(getKcalPerGram(food) * 100) / 100;
              return (
                <li
                  key={food.id}
                  className={`rounded-xl border p-3.5 ${
                    food.isPrimary
                      ? 'border-emerald-500 bg-emerald-50/40'
                      : food.isSecondary
                        ? 'border-sky-400 bg-sky-50/30'
                        : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {food.isPrimary && (
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white">
                            <CheckCircle2 className="h-3 w-3" />
                            メイン使用中
                          </span>
                        )}
                        {food.isSecondary && (
                          <span className="rounded bg-sky-600 px-2 py-0.5 text-xs font-bold text-white">
                            サブ（ブレンド用）
                          </span>
                        )}
                        <span className="text-base font-bold text-slate-900">
                          {food.name}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-slate-600">
                        表記：{food.baseGrams}gあたり {food.baseKcal}kcal（1g = {perGram}kcal）
                        {food.gramsPerCup ? ` ／ 1カップ=${food.gramsPerCup}g` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="フードを削除"
                      onClick={() => {
                        if (window.confirm(`「${food.name}」を削除しますか？`)) {
                          void onDeleteFood(food.id);
                        }
                      }}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {!food.isPrimary && (
                      <button
                        type="button"
                        onClick={() => {
                          void onSetPrimary(food.id);
                        }}
                        className="min-h-10 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                      >
                        メインに設定する
                      </button>
                    )}
                    {!food.isPrimary && (
                      <button
                        type="button"
                        onClick={() => {
                          void onToggleSecondary(food.id);
                        }}
                        className={`min-h-10 rounded-lg border px-3 py-1.5 text-xs font-bold ${
                          food.isSecondary
                            ? 'border-sky-600 bg-sky-50 text-sky-800'
                            : 'border-slate-300 bg-white text-slate-700'
                        }`}
                      >
                        {food.isSecondary ? 'サブ解除' : 'ブレンド用サブに設定'}
                      </button>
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