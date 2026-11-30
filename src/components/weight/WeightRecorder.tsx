import { useEffect, useState, type FC } from 'react';
import { Minus, Plus, Scale } from 'lucide-react';
import { getTodayJst } from '../../lib/dateUtils';

interface WeightRecorderProps {
  latestWeightKg: number | null;
  onAddWeight: (params: {
    dateJst: string;
    weightKg: number;
    memo: string;
  }) => Promise<void>;
}

export const WeightRecorder: FC<WeightRecorderProps> = ({
  latestWeightKg,
  onAddWeight,
}) => {
  const [weightInput, setWeightInput] = useState<string>(
    latestWeightKg ? latestWeightKg.toFixed(2) : '3.50'
  );
  const [dateJst, setDateJst] = useState<string>(getTodayJst());
  const [memo, setMemo] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    if (latestWeightKg !== null) {
      setWeightInput(latestWeightKg.toFixed(2));
    }
  }, [latestWeightKg]);

  const adjustWeight = (delta: number): void => {
    const current = Number(weightInput);
    const base = Number.isNaN(current) ? 3.0 : current;
    const next = Math.max(0.1, Math.round((base + delta) * 100) / 100);
    setWeightInput(next.toFixed(2));
  };

  const numericWeight = Number(weightInput);
  const diffFromLast =
    latestWeightKg !== null && !Number.isNaN(numericWeight)
      ? Math.round((numericWeight - latestWeightKg) * 100) / 100
      : null;

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (Number.isNaN(numericWeight) || numericWeight <= 0 || isSaving) {
      return;
    }
    setIsSaving(true);
    try {
      await onAddWeight({
        dateJst,
        weightKg: Math.round(numericWeight * 100) / 100,
        memo: memo.trim(),
      });
      setMemo('');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        void handleSubmit(e);
      }}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      <div className="flex items-center gap-2">
        <Scale className="h-5 w-5 text-emerald-600" />
        <h2 className="text-base font-bold text-slate-900">体重を記録する</h2>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        <button
          type="button"
          aria-label="0.05kg減らす"
          onClick={() => adjustWeight(-0.05)}
          className="flex h-14 w-16 shrink-0 flex-col items-center justify-center rounded-xl border border-slate-300 bg-slate-50 font-bold text-slate-700 active:bg-slate-200"
        >
          <Minus className="h-4 w-4" />
          <span className="text-xs">0.05</span>
        </button>

        <div className="relative flex-1">
          <input
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0.1"
            max="100"
            required
            value={weightInput}
            onChange={(e) => setWeightInput(e.target.value)}
            className="h-14 w-full rounded-xl border-2 border-emerald-500 bg-white pr-10 pl-3 text-center text-2xl font-extrabold text-slate-900"
          />
          <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-base font-bold text-slate-500">
            kg
          </span>
        </div>

        <button
          type="button"
          aria-label="0.05kg増やす"
          onClick={() => adjustWeight(0.05)}
          className="flex h-14 w-16 shrink-0 flex-col items-center justify-center rounded-xl border border-slate-300 bg-slate-50 font-bold text-slate-700 active:bg-slate-200"
        >
          <Plus className="h-4 w-4" />
          <span className="text-xs">0.05</span>
        </button>
      </div>

      {diffFromLast !== null && (
        <p className="mt-2 text-center text-sm font-bold text-slate-600">
          前回（{latestWeightKg?.toFixed(2)} kg）より{' '}
          <span
            className={
              diffFromLast > 0
                ? 'text-amber-600'
                : diffFromLast < 0
                  ? 'text-emerald-600'
                  : 'text-slate-700'
            }
          >
            {diffFromLast > 0 ? `+${diffFromLast.toFixed(2)}` : diffFromLast.toFixed(2)} kg
          </span>
        </p>
      )}

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold text-slate-600">計測日</label>
          <input
            type="date"
            required
            value={dateJst}
            onChange={(e) => setDateJst(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600">
            メモ（任意）
          </label>
          <input
            type="text"
            placeholder="例：動物病院で計測"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isSaving}
        className="mt-4 min-h-13 w-full rounded-xl bg-emerald-600 text-base font-bold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-50"
      >
        {isSaving ? '保存中...' : 'この体重を記録する'}
      </button>
    </form>
  );
};