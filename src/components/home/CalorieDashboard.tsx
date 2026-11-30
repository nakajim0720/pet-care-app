import type { FC } from 'react';
import { AlertTriangle, CheckCircle2, Info, Sparkles } from 'lucide-react';
import type { FeedingCalculationResult, PetProfile } from '../../types/pet';

interface CalorieDashboardProps {
  summary: FeedingCalculationResult;
  profile: PetProfile;
  onGoToFood: () => void;
}

export const CalorieDashboard: FC<CalorieDashboardProps> = ({
  summary,
  profile,
  onGoToFood,
}) => {
  const hasFoods = summary.allocations.length > 0;
  const isSingleFood = summary.allocations.length === 1;

  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
              <Sparkles className="h-3.5 w-3.5" />
              本日の適正ごはん量（自動計算）
            </span>
            <p className="mt-1.5 text-sm text-slate-600">
              最新体重{' '}
              <strong className="text-slate-900">
                {summary.latestWeightKg.toFixed(2)} kg
              </strong>{' '}
              ／ 1日の必要カロリー{' '}
              <strong className="text-slate-900">{summary.derKcal} kcal</strong>
            </p>
          </div>
        </div>

        {!hasFoods ? (
          <div className="mt-4 rounded-xl border-2 border-dashed border-amber-300 bg-amber-50 p-4 text-center">
            <p className="text-base font-bold text-amber-900">
              使用中の主食フードが設定されていません
            </p>
            <p className="mt-1 text-sm text-amber-800">
              袋の裏面のカロリーを登録し、「使用する」をオンにするとグラム数が自動計算されます。
            </p>
            <button
              type="button"
              onClick={onGoToFood}
              className="mt-3 inline-flex min-h-12 items-center justify-center rounded-xl bg-amber-600 px-5 py-2.5 text-base font-bold text-white shadow-xs active:scale-98"
            >
              フードを登録・選択する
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
                  <span className="ml-1 text-base font-bold text-slate-600">
                    g
                  </span>
                </p>
                {isSingleFood && summary.allocations[0].dailyCups !== null && (
                  <p className="mt-0.5 text-xs font-semibold text-slate-500">
                    （計量カップ 約 {summary.allocations[0].dailyCups} 杯）
                  </p>
                )}
              </div>

              <div className="rounded-xl bg-emerald-50 p-3.5">
                <p className="text-xs font-bold text-emerald-800">
                  1回あたり合計（1日{profile.mealsPerDay}回）
                </p>
                <p className="mt-1 text-3xl font-extrabold tracking-tight text-emerald-700">
                  {summary.perMealTotalGrams.toFixed(1)}
                  <span className="ml-1 text-base font-bold text-emerald-700">
                    g
                  </span>
                </p>
                <p className="mt-0.5 text-xs font-semibold text-emerald-700">
                  次の1食目安: {summary.nextMealTotalGrams.toFixed(1)} g
                </p>
              </div>
            </div>

            {/* 使用中フードごとの内訳 */}
            <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-700">
                  {isSingleFood
                    ? '使用中の主食フード'
                    : `ブレンド内訳（${summary.allocations.length}種類を混合）`}
                </p>
                <button
                  type="button"
                  onClick={onGoToFood}
                  className="text-xs font-bold text-emerald-700 underline"
                >
                  フード・量設定
                </button>
              </div>

              <ul className="mt-2 divide-y divide-emerald-100">
                {summary.allocations.map((item) => (
                  <li key={item.food.id} className="py-2 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-bold text-slate-900">
                        {item.food.name}
                      </span>
                      <span
                        className={`shrink-0 rounded px-2 py-0.5 text-xs font-bold ${
                          item.mode === 'fixed_grams'
                            ? 'bg-sky-600 text-white'
                            : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {item.mode === 'fixed_grams'
                          ? `1日 ${item.dailyGrams.toFixed(1)}g 固定`
                          : `${item.normalizedPercent}%`}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 text-xs text-slate-700">
                      <span>
                        1日合計: <strong>{item.dailyGrams.toFixed(1)} g</strong>
                        {item.dailyCups !== null
                          ? `（約${item.dailyCups}カップ）`
                          : ''}
                      </span>
                      <span className="font-bold text-emerald-800">
                        次の1食目安: {item.nextMealGrams.toFixed(1)} g
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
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
          <div className="flex flex-wrap items-center justify-between gap-1">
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
                  : 'border border-slate-200 bg-white text-slate-700'
              }`}
            >
              上限目安: 1日 {summary.treatLimitKcal} kcal まで（
              {profile.treatLimitPercent}%）
            </span>
          </div>

          <div className="mt-2 flex items-baseline justify-between text-sm">
            <span className="text-slate-600">
              本日のおやつ摂取:{' '}
              <strong className="text-base text-slate-900">
                {summary.todayTreatKcal} kcal
              </strong>
            </span>
            <span className="text-slate-600">
              主食の残り枠:{' '}
              <strong className="text-base text-emerald-700">
                {summary.remainingMainKcal} kcal
              </strong>
            </span>
          </div>

          {summary.isTreatOverLimit && (
            <p className="mt-2 text-xs font-bold text-rose-700">
              おやつが目安より {summary.treatOverKcal} kcal
              オーバーしています。上の主食グラム数は自動で減らして計算済みです。
            </p>
          )}
        </div>

        {/* 基礎計算根拠 */}
        <details className="mt-3 text-xs text-slate-500">
          <summary className="flex cursor-pointer items-center gap-1 font-semibold text-slate-600">
            <Info className="h-3.5 w-3.5" />
            カロリー計算の内訳を見る（RER / DER）
          </summary>
          <div className="mt-2 space-y-1 rounded-lg bg-slate-50 p-2.5 leading-relaxed">
            <p>
              ・安静時エネルギー（RER）: {summary.rerKcal} kcal（70 × 体重^0.75）
            </p>
            <p>・ライフステージ係数: {profile.activityFactor.toFixed(1)} 倍</p>
            <p>・1日の適正カロリー（DER）: {summary.derKcal} kcal</p>
            <p>
              ・本日の合計摂取カロリー: {summary.todayTotalKcal} kcal（主食{' '}
              {summary.todayMainKcal} + おやつ {summary.todayTreatKcal}）
            </p>
          </div>
        </details>
      </div>
    </section>
  );
};