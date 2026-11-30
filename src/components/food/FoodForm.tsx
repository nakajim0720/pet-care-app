import { useState, type FC } from 'react';
import { PlusCircle } from 'lucide-react';
import type { FoodCategory } from '../../types/pet';

interface FoodFormProps {
  onAddFood: (params: {
    category: FoodCategory;
    name: string;
    baseGrams: number;
    baseKcal: number;
    gramsPerCup: number | null;
  }) => Promise<void>;
}

export const FoodForm: FC<FoodFormProps> = ({ onAddFood }) => {
  const [category, setCategory] = useState<FoodCategory>('main');
  const [name, setName] = useState('');
  const [baseGrams, setBaseGrams] = useState('100');
  const [baseKcal, setBaseKcal] = useState('');
  const [gramsPerCup, setGramsPerCup] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const gNum = Number(baseGrams);
  const kNum = Number(baseKcal);
  const kcalPerGram =
    gNum > 0 && kNum > 0 ? Math.round((kNum / gNum) * 100) / 100 : null;

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!name.trim() || gNum <= 0 || kNum <= 0 || isSaving) {
      return;
    }
    setIsSaving(true);
    try {
      const cupNum = Number(gramsPerCup);
      await onAddFood({
        category,
        name: name.trim(),
        baseGrams: gNum,
        baseKcal: kNum,
        gramsPerCup: cupNum > 0 ? cupNum : null,
      });
      setName('');
      setBaseGrams('100');
      setBaseKcal('');
      setGramsPerCup('');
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
        <PlusCircle className="h-5 w-5 text-emerald-600" />
        <h2 className="text-base font-bold text-slate-900">
          フード・おやつを新規登録（袋の裏面そのまま入力）
        </h2>
      </div>

      <div className="mt-4 space-y-3.5">
        {/* 種別選択 */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setCategory('main')}
            className={`min-h-12 rounded-xl border-2 font-bold transition ${
              category === 'main'
                ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            主食フード
          </button>
          <button
            type="button"
            onClick={() => setCategory('treat')}
            className={`min-h-12 rounded-xl border-2 font-bold transition ${
              category === 'treat'
                ? 'border-amber-500 bg-amber-50 text-amber-800'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            おやつ
          </button>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700">
            商品名
          </label>
          <input
            type="text"
            required
            placeholder={
              category === 'main'
                ? '例：ロイヤルカナン 室内犬用'
                : '例：ちゅ〜る とりささみ'
            }
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-3 text-base"
          />
        </div>

        <div className="rounded-xl bg-slate-50 p-3.5">
          <p className="text-xs font-bold text-slate-700">
            パッケージ裏面のエネルギー表記を入力
          </p>
          <div className="mt-2 flex items-center gap-2">
            <div className="flex-1">
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                min="0.1"
                required
                value={baseGrams}
                onChange={(e) => setBaseGrams(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-center text-base font-bold"
              />
            </div>
            <span className="shrink-0 text-sm font-bold text-slate-700">
              g あたり
            </span>
            <div className="flex-1">
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                min="0.1"
                required
                placeholder="360"
                value={baseKcal}
                onChange={(e) => setBaseKcal(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-center text-base font-bold"
              />
            </div>
            <span className="shrink-0 text-sm font-bold text-slate-700">
              kcal
            </span>
          </div>
          {kcalPerGram !== null && (
            <p className="mt-2 text-right text-xs font-bold text-emerald-700">
              自動換算：1g あたり {kcalPerGram} kcal
            </p>
          )}
        </div>

        {category === 'main' && (
          <div>
            <label className="block text-sm font-bold text-slate-700">
              計量カップ1杯あたりの重さ（任意・g）
            </label>
            <input
              type="number"
              inputMode="decimal"
              step="1"
              min="1"
              placeholder="例：80（空欄でもOK）"
              value={gramsPerCup}
              onChange={(e) => setGramsPerCup(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-3 text-base"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={isSaving}
          className="min-h-13 w-full rounded-xl bg-emerald-600 text-base font-bold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-50"
        >
          {isSaving ? '登録中...' : 'この内容で登録する'}
        </button>
      </div>
    </form>
  );
};