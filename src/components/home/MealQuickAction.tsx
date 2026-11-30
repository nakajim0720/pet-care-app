import { useState, type FC } from 'react';
import {
  Check,
  Cookie,
  Edit3,
  PlusCircle,
  Trash2,
  Utensils,
} from 'lucide-react';
import { calculateFoodKcal } from '../../lib/calculator';
import type {
  FeedingCalculationResult,
  MealType,
  PetFood,
  PetMeal,
  PetProfile,
} from '../../types/pet';

interface MealQuickActionProps {
  profile: PetProfile;
  summary: FeedingCalculationResult;
  treats: PetFood[];
  todayMeals: PetMeal[];
  onRecordMeal: (params: {
    mealType: MealType;
    foodName: string;
    grams: number;
    kcal: number;
  }) => Promise<void>;
  onDeleteMeal: (mealId: string) => Promise<void>;
}

const MEAL_LABELS: Record<MealType, string> = {
  morning: '朝ごはん',
  noon: '昼ごはん',
  evening: '晩ごはん',
  treat: 'おやつ',
};

export const MealQuickAction: FC<MealQuickActionProps> = ({
  profile,
  summary,
  treats,
  todayMeals,
  onRecordMeal,
  onDeleteMeal,
}) => {
  const [submittingType, setSubmittingType] = useState<MealType | null>(null);

  // 主食のカスタムグラム数入力モーダル用状態
  const [customMealSlot, setCustomMealSlot] = useState<MealType | null>(null);
  const [customGramsMap, setCustomGramsMap] = useState<Record<string, string>>(
    {}
  );

  // おやつモーダル用状態
  const [showTreatModal, setShowTreatModal] = useState(false);
  const [selectedTreatId, setSelectedTreatId] = useState<string>('');
  const [customTreatName, setCustomTreatName] = useState('');
  const [treatGrams, setTreatGrams] = useState('5');
  const [treatDirectKcal, setTreatDirectKcal] = useState('');

  const hasFoods = summary.allocations.length > 0;

  const mainSlots: MealType[] =
    profile.mealsPerDay === 3
      ? ['morning', 'noon', 'evening']
      : ['morning', 'evening'];

  const findSlotRecord = (slot: MealType): PetMeal | undefined => {
    return todayMeals.find((m) => m.mealType === slot);
  };

  // 1. 目安量をそのままワンタップ記録
  const handleTapRecommendedMeal = async (slot: MealType): Promise<void> => {
    if (!hasFoods || submittingType !== null) {
      return;
    }
    const existing = findSlotRecord(slot);
    if (existing) {
      const ok = window.confirm(
        `${MEAL_LABELS[slot]}は既に ${existing.recordedBy} さんが ${existing.recordedTimeJst} に記録済みです。追加で記録しますか？`
      );
      if (!ok) {
        return;
      }
    }

    setSubmittingType(slot);
    try {
      let totalGrams = 0;
      let totalKcal = 0;
      const nameParts: string[] = [];

      for (const alloc of summary.allocations) {
        const g = alloc.nextMealGrams;
        const k = calculateFoodKcal(alloc.food, g);
        totalGrams += g;
        totalKcal += k;
        nameParts.push(
          summary.allocations.length > 1
            ? `${alloc.food.name}(${g.toFixed(1)}g)`
            : alloc.food.name
        );
      }

      await onRecordMeal({
        mealType: slot,
        foodName: nameParts.join(' + '),
        grams: Math.round(totalGrams * 10) / 10,
        kcal: Math.round(totalKcal * 10) / 10,
      });
    } finally {
      setSubmittingType(null);
    }
  };

  // 2. 実際にあげた量を手入力するモーダルを開く
  const openCustomMealModal = (slot: MealType): void => {
    if (!hasFoods) {
      return;
    }
    const initialMap: Record<string, string> = {};
    for (const alloc of summary.allocations) {
      initialMap[alloc.food.id] = alloc.nextMealGrams.toFixed(1);
    }
    setCustomGramsMap(initialMap);
    setCustomMealSlot(slot);
  };

  const computeCustomMealTotals = (): {
    totalGrams: number;
    totalKcal: number;
    foodSummaryName: string;
  } => {
    let totalGrams = 0;
    let totalKcal = 0;
    const parts: string[] = [];

    for (const alloc of summary.allocations) {
      const raw = Number(customGramsMap[alloc.food.id] ?? '0');
      const g = Number.isNaN(raw) || raw < 0 ? 0 : raw;
      const k = calculateFoodKcal(alloc.food, g);
      totalGrams += g;
      totalKcal += k;
      if (g > 0) {
        parts.push(
          summary.allocations.length > 1
            ? `${alloc.food.name}(${g.toFixed(1)}g)`
            : alloc.food.name
        );
      }
    }

    return {
      totalGrams: Math.round(totalGrams * 10) / 10,
      totalKcal: Math.round(totalKcal * 10) / 10,
      foodSummaryName: parts.join(' + ') || '主食フード',
    };
  };

  const handleSubmitCustomMeal = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!customMealSlot || submittingType !== null) {
      return;
    }
    const { totalGrams, totalKcal, foodSummaryName } =
      computeCustomMealTotals();
    if (totalGrams <= 0) {
      return;
    }

    setSubmittingType(customMealSlot);
    try {
      await onRecordMeal({
        mealType: customMealSlot,
        foodName: foodSummaryName,
        grams: totalGrams,
        kcal: totalKcal,
      });
      setCustomMealSlot(null);
    } finally {
      setSubmittingType(null);
    }
  };

  // おやつ関連計算
  const selectedTreat = treats.find((t) => t.id === selectedTreatId) ?? null;

  const computedTreatKcal = (): number => {
    if (selectedTreat) {
      const g = Number(treatGrams);
      if (Number.isNaN(g) || g <= 0) {
        return 0;
      }
      return calculateFoodKcal(selectedTreat, g);
    }
    const direct = Number(treatDirectKcal);
    return Number.isNaN(direct) || direct < 0
      ? 0
      : Math.round(direct * 10) / 10;
  };

  const handleSubmitTreat = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    const kcal = computedTreatKcal();
    const grams = Number(treatGrams) || 0;
    const name = selectedTreat
      ? selectedTreat.name
      : customTreatName.trim() || 'おやつ';

    if (kcal <= 0) {
      return;
    }
    setSubmittingType('treat');
    try {
      await onRecordMeal({
        mealType: 'treat',
        foodName: name,
        grams,
        kcal,
      });
      setShowTreatModal(false);
      setCustomTreatName('');
      setTreatDirectKcal('');
    } finally {
      setSubmittingType(null);
    }
  };

  const customTotals = computeCustomMealTotals();

  return (
    <section className="space-y-4">
      {/* 二重給餌防止ステータスバー */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center gap-2">
          <Utensils className="h-5 w-5 text-emerald-600" />
          <h2 className="text-base font-bold text-slate-900">
            本日のごはん状況（二重あげ防止）
          </h2>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {mainSlots.map((slot) => {
            const record = findSlotRecord(slot);
            return (
              <div
                key={slot}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm ${
                  record
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
              >
                <span className="font-bold">{MEAL_LABELS[slot]}</span>
                {record ? (
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                    <Check className="h-4 w-4" />
                    済 {record.grams}g（{record.recordedBy}・
                    {record.recordedTimeJst}）
                  </span>
                ) : (
                  <span className="font-semibold text-slate-400">未完了</span>
                )}
              </div>
            );
          })}
        </div>

        {/* ワンタップ記録ボタン群 ＋ 量を指定して記録ボタン */}
        <div className="mt-4 space-y-3">
          {mainSlots.map((slot) => {
            const record = findSlotRecord(slot);
            const isDone = Boolean(record);
            return (
              <div key={slot} className="flex items-stretch gap-2">
                <button
                  type="button"
                  disabled={!hasFoods || submittingType !== null}
                  onClick={() => {
                    void handleTapRecommendedMeal(slot);
                  }}
                  className={`flex min-h-14 flex-1 items-center justify-between rounded-xl px-4 py-3 text-left font-bold shadow-xs transition active:scale-99 disabled:opacity-50 ${
                    isDone
                      ? 'border border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700'
                  }`}
                >
                  <span className="flex items-center gap-2 text-base">
                    {isDone ? (
                      <Check className="h-5 w-5 shrink-0 text-emerald-600" />
                    ) : (
                      <PlusCircle className="h-5 w-5 shrink-0" />
                    )}
                    <span>{MEAL_LABELS[slot]}（目安量）</span>
                  </span>
                  <span className="shrink-0 text-base">
                    {hasFoods ? `${summary.nextMealTotalGrams.toFixed(1)} g` : '---'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={!hasFoods || submittingType !== null}
                  onClick={() => openCustomMealModal(slot)}
                  aria-label={`${MEAL_LABELS[slot]}の量を入力して記録`}
                  className="flex min-h-14 shrink-0 flex-col items-center justify-center rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 active:scale-98 disabled:opacity-50"
                >
                  <Edit3 className="h-4 w-4 text-emerald-600" />
                  <span className="mt-0.5">量入力</span>
                </button>
              </div>
            );
          })}

          <button
            type="button"
            onClick={() => {
              if (treats.length > 0 && !selectedTreatId) {
                setSelectedTreatId(treats[0].id);
              }
              setShowTreatModal(true);
            }}
            className="flex min-h-14 w-full items-center justify-between rounded-xl border-2 border-amber-400 bg-amber-50 px-4 py-3 text-left font-bold text-amber-900 shadow-xs transition hover:bg-amber-100 active:scale-99"
          >
            <span className="flex items-center gap-2 text-base">
              <Cookie className="h-5 w-5 text-amber-600" />
              おやつをあげた（記録する）
            </span>
            <span className="text-sm text-amber-800">
              本日 {summary.todayTreatKcal} kcal
            </span>
          </button>
        </div>
      </div>

      {/* 本日の記録履歴リスト */}
      {todayMeals.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <h3 className="text-sm font-bold text-slate-700">
            本日の記録履歴（間違いはゴミ箱で取消）
          </h3>
          <ul className="mt-2 divide-y divide-slate-100">
            {todayMeals.map((meal) => (
              <li
                key={meal.id}
                className="flex items-center justify-between gap-2 py-2.5 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded px-2 py-0.5 text-xs font-bold ${
                        meal.mealType === 'treat'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {MEAL_LABELS[meal.mealType]}
                    </span>
                    <span className="font-bold text-slate-900">
                      {meal.grams > 0 ? `${meal.grams}g / ` : ''}
                      {meal.kcal} kcal
                    </span>
                    <span className="text-xs text-slate-500">
                      {meal.recordedTimeJst}（{meal.recordedBy}）
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-slate-600">
                    {meal.foodName}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="記録を取り消す"
                  onClick={() => {
                    if (window.confirm('この食事記録を取り消しますか？')) {
                      void onDeleteMeal(meal.id);
                    }
                  }}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 実際にあげた主食グラム数の手入力モーダル */}
      {customMealSlot && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-4 sm:items-center">
          <form
            onSubmit={(e) => {
              void handleSubmitCustomMeal(e);
            }}
            className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-xl"
          >
            <h3 className="text-lg font-bold text-slate-900">
              {MEAL_LABELS[customMealSlot]}の実際にあげた量を記録
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              実際にお皿に入れたグラム数を入力してください（初期値は現在の目安量です）。
            </p>

            <div className="mt-4 space-y-3">
              {summary.allocations.map((alloc) => {
                const currentVal = customGramsMap[alloc.food.id] ?? '0';
                const numVal = Number(currentVal);
                const itemKcal =
                  !Number.isNaN(numVal) && numVal > 0
                    ? calculateFoodKcal(alloc.food, numVal)
                    : 0;

                return (
                  <div
                    key={alloc.food.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-sm font-bold text-slate-800">
                        {alloc.food.name}
                      </label>
                      <span className="text-xs font-semibold text-slate-500">
                        目安: {alloc.nextMealGrams.toFixed(1)} g
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        type="number"
                        inputMode="decimal"
                        step="0.5"
                        min="0"
                        required
                        value={currentVal}
                        onChange={(e) =>
                          setCustomGramsMap((prev) => ({
                            ...prev,
                            [alloc.food.id]: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-right text-base font-extrabold text-slate-900"
                      />
                      <span className="shrink-0 text-sm font-bold text-slate-700">
                        g（{itemKcal} kcal）
                      </span>
                    </div>
                  </div>
                );
              })}

              <div className="rounded-xl bg-emerald-50 p-3 text-center">
                <p className="text-xs font-bold text-emerald-800">
                  今回の給餌合計
                </p>
                <p className="mt-0.5 text-xl font-extrabold text-emerald-900">
                  {customTotals.totalGrams} g ／ {customTotals.totalKcal} kcal
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setCustomMealSlot(null)}
                className="min-h-12 rounded-xl border border-slate-300 bg-white font-bold text-slate-700"
              >
                キャンセル
              </button>
              <button
                type="submit"
                disabled={
                  submittingType !== null || customTotals.totalGrams <= 0
                }
                className="min-h-12 rounded-xl bg-emerald-600 font-bold text-white disabled:opacity-50"
              >
                この量で記録する
              </button>
            </div>
          </form>
        </div>
      )}

      {/* おやつ記録モーダル */}
      {showTreatModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-4 sm:items-center">
          <form
            onSubmit={(e) => {
              void handleSubmitTreat(e);
            }}
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl"
          >
            <h3 className="text-lg font-bold text-slate-900">
              おやつを記録する
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              記録すると、今日の主食（フード）の目安量が自動で減算されます。
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-sm font-bold text-slate-700">
                  おやつを選択
                </label>
                <select
                  value={selectedTreatId}
                  onChange={(e) => setSelectedTreatId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-base text-slate-900"
                >
                  {treats.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}（{t.baseGrams}gあたり{t.baseKcal}kcal）
                    </option>
                  ))}
                  <option value="">登録外のおやつ（カロリー直接入力）</option>
                </select>
              </div>

              {selectedTreat ? (
                <div>
                  <label className="block text-sm font-bold text-slate-700">
                    あげた量（グラム g）
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.5"
                    min="0.5"
                    required
                    value={treatGrams}
                    onChange={(e) => setTreatGrams(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-3 text-base"
                  />
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-sm font-bold text-slate-700">
                      おやつ名（任意）
                    </label>
                    <input
                      type="text"
                      placeholder="例：ささみジャーキー"
                      value={customTreatName}
                      onChange={(e) => setCustomTreatName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-3 text-base"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700">
                      カロリー（kcal）
                    </label>
                    <input
                      type="number"
                      inputMode="decimal"
                      step="1"
                      min="1"
                      required
                      placeholder="例：25"
                      value={treatDirectKcal}
                      onChange={(e) => setTreatDirectKcal(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-3 text-base"
                    />
                  </div>
                </>
              )}

              <div className="rounded-xl bg-amber-50 p-3 text-center">
                <span className="text-sm text-amber-900">
                  今回の摂取カロリー：
                </span>
                <strong className="text-xl font-extrabold text-amber-800">
                  {computedTreatKcal()} kcal
                </strong>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setShowTreatModal(false)}
                className="min-h-12 rounded-xl border border-slate-300 bg-white font-bold text-slate-700"
              >
                キャンセル
              </button>
              <button
                type="submit"
                disabled={submittingType === 'treat' || computedTreatKcal() <= 0}
                className="min-h-12 rounded-xl bg-amber-600 font-bold text-white disabled:opacity-50"
              >
                記録する
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
};