import type { FC } from 'react';
import { AlertTriangle, CheckCircle2, Info, Sparkles } from 'lucide-react';
import type { FeedingCalculationResult, PetFood, PetProfile } from '../../types/pet';

interface CalorieDashboardProps {
  summary: FeedingCalculationResult;
  profile: PetProfile;
  primaryFood: PetFood | null;
  secondaryFood: PetFood | null;
  onGoToFood: () => void;
}

export const CalorieDashboard: FC<CalorieDashboardProps> = ({
  summary,
  profile,
  primaryFood,
  secondaryFood,
  onGoToFood,
}) => {
  const hasBlend =
    primaryFood !== null &&
    secondaryFood !== null &&
    primaryFood.blendRatio < 100;

  return (
    <section className="space-y-4">
      {/* メインの給餌量カード */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
              <Sparkles className="h-3.5 w-3.5" />
              本日の適正ごはん量（自動計算）
            </span>
            <p className="mt-1.5 text-sm text-slate-600">
              最新体重 <strong className="text-slate-900">{summary.latestWeightKg.toFixed(2)} kg</strong>
              {' '}／ 1日の必要カロリー <strong className="text-slate-900">{summary.derKcal} kcal</strong>
            </p>
          </div>
        </div>

        {!primaryFood ? (
          <div className="mt-4 rounded-xl border-2 border-dashed border-amber-300 bg-amber-50 p-4 text-center">
            <p className="text-base font-bold text-amber-900">
              メインのドッグフードが未登録です
            </p>
            <p className="mt-1 text-sm text-amber-800">
              袋の裏面のカロリーを登録すると、毎日のグラム数が自動計算されます。
            </p>
            <button
              type="button"
              onClick={onGoToFood}
              className="mt-3 inline-flex min-h-12 items-center justify-center rounded-xl bg-amber-600 px-5 py-2.5 text-base font-bold text-white shadow-xs active:scale-98"
            >
              フードを登録する
            </button>
          </div>
        ) : (
          <>
            {/* 1日の合計量と1回あたり量 */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="text-xs font-bold text-slate-500">
                  1日の主食合計（おやつ差引後）
                </p>
                <p className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
                  {summary.dailyTotalGrams.toFixed(1)}
                  <span className="ml-1 text-base font-bold text-slate-600">g</span>
                </p>
                {summary.dailyPrimaryCups !== null && !hasBlend && (
                  <p className="mt-0.5 text-xs font-semibold text-slate-500">
                    （計量カップ 約 {summary.dailyPrimaryCups} 杯）
                  </p>
                )}
              </div>

              <div className="rounded-xl bg-emerald-50 p-3.5">
                <p className="text-xs font-bold text-emerald-800">
                  1回あたり目安（1日{profile.mealsPerDay}回）
                </p>
                <p className="mt-1 text-3xl font-extrabold tracking-tight text-emerald-700">
                  {summary.perMealTotalGrams.toFixed(1)}
                  <span className="ml-1 text-base font-bold text-emerald-700">g</span>
                </p>
                <p className="mt-0.5 text-xs font-semibold text-emerald-700">
                  次の1食目安: {summary.nextMealTotalGrams.toFixed(1)} g
                </p>
              </div>
            </div>

            {/* ブレンド時の内訳 */}
            {hasBlend && secondaryFood && (
              <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/40 p-3">
                <p className="text-xs font-bold text-slate-700">
                  ブレンド内訳（{primaryFood.blendRatio}% : {100 - primaryFood.blendRatio}%）
                </p>
                <div className="mt-1.5 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="truncate pr-2 text-slate-700">
                      ① {primaryFood.name}
                    </span>
                    <span className="shrink-0 font-bold text-slate-900">
                      1日 {summary.dailyPrimaryGrams.toFixed(1)}g（1回 {summary.perMealPrimaryGrams.toFixed(1)}g）
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="truncate pr-2 text-slate-700">
                      ② {secondaryFood.name}
                    </span>
                    <span className="shrink-0 font-bold text-slate-900">
                      1日 {summary.dailySecondaryGrams.toFixed(1)}g（1回 {summary.perMealSecondaryGrams.toFixed(1)}g）
                    </span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* おやつ枠とリアルタイム連動表示 */}
        <div
          className={`mt-4 rounded-xl border p-3.5 ${
            summary.isTreatOverLimit
              ? 'border-rose-300 bg-rose-50'
              : 'border-slate-200 bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {summary.isTreatOverLimit ? (
                <AlertTriangle className="h-5 w-5 text-rose-600" />
              ) : (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              )}
              <span className="text-sm font-bold text-slate-800">
                本日のおやつ状況
              </span>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                summary.isTreatOverLimit
                  ? 'bg-rose-600 text-white'
                  : 'bg-white text-slate-700 border border-slate-200'
              }`}
            >
              上限目安: 1日 {summary.treatLimitKcal} kcal まで（{profile.treatLimitPercent}%）
            </span>
          </div>

          <div className="mt-2 flex items-baseline justify-between text-sm">
            <span className="text-slate-600">
              本日のおやつ摂取: <strong className="text-base text-slate-900">{summary.todayTreatKcal} kcal</strong>
            </span>
            <span className="text-slate-600">
              主食の残り枠: <strong className="text-base text-emerald-700">{summary.remainingMainKcal} kcal</strong>
            </span>
          </div>

          {summary.isTreatOverLimit && (
            <p className="mt-2 text-xs font-bold text-rose-700">
              おやつが目安より {summary.treatOverKcal} kcal オーバーしています。上の主食グラム数は自動で減らして計算済みです。
            </p>
          )}
        </div>

        {/* 基礎計算根拠のアコーディオン風補足 */}
        <details className="mt-3 text-xs text-slate-500">
          <summary className="flex cursor-pointer items-center gap-1 font-semibold text-slate-600">
            <Info className="h-3.5 w-3.5" />
            カロリー計算の内訳を見る（RER / DER）
          </summary>
          <div className="mt-2 space-y-1 rounded-lg bg-slate-50 p-2.5 leading-relaxed">
            <p>・安静時エネルギー（RER）: {summary.rerKcal} kcal（70 × 体重^0.75）</p>
            <p>・ライフステージ係数: {profile.activityFactor.toFixed(1)} 倍</p>
            <p>・1日の適正カロリー（DER）: {summary.derKcal} kcal</p>
            <p>・本日の合計摂取カロリー: {summary.todayTotalKcal} kcal（主食 {summary.todayMainKcal} + おやつ {summary.todayTreatKcal}）</p>
          </div>
        </details>
      </div>
    </section>
  );
};