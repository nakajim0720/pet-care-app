import type { FC } from 'react';
import { CheckCircle2, Trash2 } from 'lucide-react';
import { getKcalPerGram } from '../../lib/calculator';
import type { BlendMode, PetFood } from '../../types/pet';

interface FoodListProps {
  foods: PetFood[];
  onToggleActiveMain: (foodId: string) => Promise<void>;
  onUpdateBlendConfig: (
    foodId: string,
    config: {
      blendMode?: BlendMode;
      blendRatio?: number;
      fixedDailyGrams?: number;
      usualPerMealGrams?: number | null;
    }
  ) => Promise<void>;
  onDeleteFood: (foodId: string) => Promise<void>;
}

export const FoodList: FC<FoodListProps> = ({
  foods,
  onToggleActiveMain,
  onUpdateBlendConfig,
  onDeleteFood,
}) => {
  const mainFoods = foods.filter((f) => f.category === 'main');
  const treatFoods = foods.filter((f) => f.category === 'treat');

  const activeMains = mainFoods.filter((f) => f.isPrimary);
  const ratioMains = activeMains.filter(
    (f) => (f.blendMode ?? 'ratio') === 'ratio'
  );
  const totalRatio = ratioMains.reduce(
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
          使用するフードを選び、配合（% または 1日g）と「いつもの1回量（g）」を設定してください。
        </p>

        {mainFoods.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">まだ登録がありません。</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {mainFoods.map((food) => {
              const perGram = Math.round(getKcalPerGram(food) * 100) / 100;
              const isActive = food.isPrimary;
              const mode: BlendMode = food.blendMode ?? 'ratio';
              const fixedGrams = food.fixedDailyGrams ?? 30;
              const sharePercent =
                isActive && mode === 'ratio' && totalRatio > 0
                  ? Math.round(
                      ((food.blendRatio > 0 ? food.blendRatio : 1) /
                        totalRatio) *
                        1000
                    ) / 10
                  : 0;

              const usualValue =
                food.usualPerMealGrams !== undefined &&
                food.usualPerMealGrams !== null
                  ? String(food.usualPerMealGrams)
                  : '';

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
                            {mode === 'fixed_grams'
                              ? `使用中（1日 ${fixedGrams}g 固定）`
                              : `使用中（割合 ${sharePercent}%）`}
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

                  <div className="mt-3 space-y-2.5">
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
                      <div className="space-y-2.5 rounded-lg border border-emerald-200 bg-white p-3">
                        {/* 1段目：目安計算用の配合設定（% または 1日g） */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="inline-flex rounded-lg bg-slate-100 p-1">
                            <button
                              type="button"
                              onClick={() => {
                                void onUpdateBlendConfig(food.id, {
                                  blendMode: 'ratio',
                                  blendRatio:
                                    food.blendRatio > 0 ? food.blendRatio : 50,
                                });
                              }}
                              className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${
                                mode === 'ratio'
                                  ? 'bg-emerald-600 text-white shadow-xs'
                                  : 'text-slate-600'
                              }`}
                            >
                              割合（%）で指定
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                void onUpdateBlendConfig(food.id, {
                                  blendMode: 'fixed_grams',
                                  fixedDailyGrams: fixedGrams,
                                });
                              }}
                              className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${
                                mode === 'fixed_grams'
                                  ? 'bg-emerald-600 text-white shadow-xs'
                                  : 'text-slate-600'
                              }`}
                            >
                              1日グラム（g）指定
                            </button>
                          </div>

                          {mode === 'ratio' ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                inputMode="numeric"
                                min="1"
                                max="100"
                                value={food.blendRatio}
                                onChange={(e) => {
                                  const val = Math.max(
                                    1,
                                    Number(e.target.value) || 1
                                  );
                                  void onUpdateBlendConfig(food.id, {
                                    blendMode: 'ratio',
                                    blendRatio: val,
                                  });
                                }}
                                className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-center text-base font-bold text-slate-900"
                              />
                              <span className="text-xs font-bold text-slate-600">
                                %（比率）
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-slate-600">
                                1日
                              </span>
                              <input
                                type="number"
                                inputMode="decimal"
                                step="0.5"
                                min="0.5"
                                value={fixedGrams}
                                onChange={(e) => {
                                  const val = Math.max(
                                    0.5,
                                    Number(e.target.value) || 0.5
                                  );
                                  void onUpdateBlendConfig(food.id, {
                                    blendMode: 'fixed_grams',
                                    fixedDailyGrams: val,
                                  });
                                }}
                                className="w-22 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-center text-base font-bold text-slate-900"
                              />
                              <span className="text-xs font-bold text-slate-600">
                                g 固定
                              </span>
                            </div>
                          )}
                        </div>

                        {/* 2段目：「いつもの量（1回あたりg）」設定 */}
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                          <div>
                            <label className="block text-xs font-bold text-slate-800">
                              いつもの1回量（ワンタップ記録用）
                            </label>
                            <p className="text-[11px] text-slate-500">
                              ダイエット中など普段決めて与えている量（空欄時は計算目安値）
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              inputMode="decimal"
                              step="0.5"
                              min="0"
                              placeholder="自動"
                              value={usualValue}
                              onChange={(e) => {
                                const raw = e.target.value.trim();
                                if (raw === '') {
                                  void onUpdateBlendConfig(food.id, {
                                    usualPerMealGrams: null,
                                  });
                                  return;
                                }
                                const parsed = Number(raw);
                                if (!Number.isNaN(parsed) && parsed >= 0) {
                                  void onUpdateBlendConfig(food.id, {
                                    usualPerMealGrams: parsed,
                                  });
                                }
                              }}
                              className="w-24 rounded-lg border border-emerald-400 bg-emerald-50/40 px-2 py-1.5 text-center text-base font-extrabold text-slate-900"
                            />
                            <span className="text-xs font-bold text-slate-700">
                              g / 回
                            </span>
                          </div>
                        </div>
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