import type { FC } from 'react';
import { Trash2, TrendingUp } from 'lucide-react';
import { formatDateJp } from '../../lib/dateUtils';
import type { PetWeight } from '../../types/pet';

interface WeightChartProps {
  weights: PetWeight[];
  targetWeightKg: number | null;
  onDeleteWeight: (id: string) => Promise<void>;
}

export const WeightChart: FC<WeightChartProps> = ({
  weights,
  targetWeightKg,
  onDeleteWeight,
}) => {
  // グラフ用に古い順へ並べ替え（直近15件）
  const ascendingWeights = [...weights]
    .sort((a, b) => a.dateJst.localeCompare(b.dateJst) || a.createdAtMs - b.createdAtMs)
    .slice(-15);

  const width = 560;
  const height = 220;
  const padLeft = 44;
  const padRight = 20;
  const padTop = 24;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const allValues = ascendingWeights.map((w) => w.weightKg);
  if (targetWeightKg && targetWeightKg > 0) {
    allValues.push(targetWeightKg);
  }

  const rawMin = allValues.length > 0 ? Math.min(...allValues) : 3.0;
  const rawMax = allValues.length > 0 ? Math.max(...allValues) : 4.0;
  const minVal = Math.max(0.1, Math.floor((rawMin - 0.2) * 10) / 10);
  const maxVal = Math.ceil((rawMax + 0.2) * 10) / 10;
  const span = Math.max(0.2, maxVal - minVal);

  const getX = (index: number): number => {
    if (ascendingWeights.length <= 1) {
      return padLeft + plotW / 2;
    }
    return padLeft + (index / (ascendingWeights.length - 1)) * plotW;
  };

  const getY = (val: number): number => {
    return padTop + ((maxVal - val) / span) * plotH;
  };

  const polylinePoints = ascendingWeights
    .map((item, idx) => `${getX(idx)},${getY(item.weightKg)}`)
    .join(' ');

  const yTicks = [minVal, Math.round(((minVal + maxVal) / 2) * 100) / 100, maxVal];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-emerald-600" />
            <h3 className="text-base font-bold text-slate-900">体重の推移グラフ</h3>
          </div>
          {targetWeightKg && (
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
              目標体重: {targetWeightKg.toFixed(2)} kg
            </span>
          )}
        </div>

        {ascendingWeights.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">
            まだ体重データがありません。上のフォームから記録してください。
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="h-auto w-full select-none"
              role="img"
              aria-label="体重推移折れ線グラフ"
            >
              {/* 横グリッド線 */}
              {yTicks.map((tick) => {
                const y = getY(tick);
                return (
                  <g key={tick}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={width - padRight}
                      y2={y}
                      stroke="#e2e8f0"
                      strokeWidth="1"
                    />
                    <text
                      x={padLeft - 6}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="11"
                      fill="#64748b"
                    >
                      {tick.toFixed(1)}
                    </text>
                  </g>
                );
              })}

              {/* 目標体重ライン */}
              {targetWeightKg && targetWeightKg >= minVal && targetWeightKg <= maxVal && (
                <line
                  x1={padLeft}
                  y1={getY(targetWeightKg)}
                  x2={width - padRight}
                  y2={getY(targetWeightKg)}
                  stroke="#f59e0b"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                />
              )}

              {/* 折れ線 */}
              {ascendingWeights.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#059669"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylinePoints}
                />
              )}

              {/* データ点とラベル */}
              {ascendingWeights.map((item, idx) => {
                const cx = getX(idx);
                const cy = getY(item.weightKg);
                const showDate =
                  ascendingWeights.length <= 7 ||
                  idx === 0 ||
                  idx === ascendingWeights.length - 1 ||
                  idx % 2 === 0;

                return (
                  <g key={item.id}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r="5"
                      fill="#059669"
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    <text
                      x={cx}
                      y={cy - 10}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="bold"
                      fill="#0f172a"
                    >
                      {item.weightKg.toFixed(2)}
                    </text>
                    {showDate && (
                      <text
                        x={cx}
                        y={height - 10}
                        textAnchor="middle"
                        fontSize="10"
                        fill="#64748b"
                      >
                        {formatDateJp(item.dateJst)}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        )}
      </div>

      {/* 体重履歴一覧 */}
      {weights.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <h3 className="text-sm font-bold text-slate-800">過去の体重記録</h3>
          <ul className="mt-2 divide-y divide-slate-100">
            {weights.map((w, idx) => {
              const prev = weights[idx + 1];
              const diff = prev
                ? Math.round((w.weightKg - prev.weightKg) * 100) / 100
                : null;
              return (
                <li
                  key={w.id}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">
                        {formatDateJp(w.dateJst)}
                      </span>
                      <span className="text-base font-extrabold text-emerald-700">
                        {w.weightKg.toFixed(2)} kg
                      </span>
                      {diff !== null && (
                        <span className="text-xs font-semibold text-slate-500">
                          ({diff > 0 ? `+${diff.toFixed(2)}` : diff.toFixed(2)})
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      記録者: {w.recordedBy}
                      {w.memo ? ` ／ ${w.memo}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="体重記録を削除"
                    onClick={() => {
                      if (window.confirm('この体重記録を削除しますか？')) {
                        void onDeleteWeight(w.id);
                      }
                    }}
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};