import { useEffect, useState, type FC } from 'react';
import { Dog } from 'lucide-react';
import {
  ACTIVITY_FACTOR_OPTIONS,
  type MealsPerDay,
  type PetProfile,
} from '../../types/pet';

interface ProfileFormProps {
  profile: PetProfile;
  onSaveProfile: (updated: PetProfile) => Promise<void>;
}

export const ProfileForm: FC<ProfileFormProps> = ({
  profile,
  onSaveProfile,
}) => {
  const [name, setName] = useState(profile.name);
  const [breed, setBreed] = useState(profile.breed);
  const [birthDate, setBirthDate] = useState(profile.birthDate);
  const [isNeutered, setIsNeutered] = useState(profile.isNeutered);
  const [activityFactor, setActivityFactor] = useState(
    String(profile.activityFactor)
  );
  const [targetWeight, setTargetWeight] = useState(
    profile.targetWeightKg ? String(profile.targetWeightKg) : ''
  );
  const [treatLimitPercent, setTreatLimitPercent] = useState(
    String(profile.treatLimitPercent)
  );
  const [mealsPerDay, setMealsPerDay] = useState<MealsPerDay>(
    profile.mealsPerDay
  );
  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setName(profile.name);
    setBreed(profile.breed);
    setBirthDate(profile.birthDate);
    setIsNeutered(profile.isNeutered);
    setActivityFactor(String(profile.activityFactor));
    setTargetWeight(
      profile.targetWeightKg ? String(profile.targetWeightKg) : ''
    );
    setTreatLimitPercent(String(profile.treatLimitPercent));
    setMealsPerDay(profile.mealsPerDay);
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setIsSaving(true);
    setSavedNotice(false);
    try {
      const parsedTarget = Number(targetWeight);
      await onSaveProfile({
        name: name.trim() || '愛犬',
        breed: breed.trim(),
        birthDate,
        isNeutered,
        activityFactor: Number(activityFactor) || 1.6,
        targetWeightKg: parsedTarget > 0 ? parsedTarget : null,
        treatLimitPercent: Math.min(30, Math.max(0, Number(treatLimitPercent) || 10)),
        mealsPerDay,
        updatedAtMs: Date.now(),
      });
      setSavedNotice(true);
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
        <Dog className="h-5 w-5 text-emerald-600" />
        <h2 className="text-base font-bold text-slate-900">愛犬プロフィール設定</h2>
      </div>

      <div className="mt-4 space-y-3.5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-bold text-slate-700">お名前</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700">犬種</label>
            <input
              type="text"
              placeholder="例：ポメペキ"
              value={breed}
              onChange={(e) => setBreed(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-bold text-slate-700">生年月日</label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700">
              目標体重（任意・kg）
            </label>
            <input
              type="number"
              inputMode="decimal"
              step="0.05"
              min="0.5"
              placeholder="例：3.50"
              value={targetWeight}
              onChange={(e) => setTargetWeight(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700">
            ライフステージ・活動量係数（カロリー計算基準）
          </label>
          <select
            value={activityFactor}
            onChange={(e) => setActivityFactor(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-base"
          >
            {ACTIVITY_FACTOR_OPTIONS.map((opt) => (
              <option key={opt.value} value={String(opt.value)}>
                {opt.label}（{opt.description}）
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-bold text-slate-700">
              1日のごはん回数
            </label>
            <select
              value={String(mealsPerDay)}
              onChange={(e) => setMealsPerDay(Number(e.target.value) as MealsPerDay)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-base"
            >
              <option value="2">1日 2回（朝・晩）</option>
              <option value="3">1日 3回（朝・昼・晩）</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700">
              おやつ上限割合（%）
            </label>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              max="30"
              value={treatLimitPercent}
              onChange={(e) => setTreatLimitPercent(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base"
            />
          </div>
        </div>

        <label className="flex min-h-12 cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
          <input
            type="checkbox"
            checked={isNeutered}
            onChange={(e) => setIsNeutered(e.target.checked)}
            className="h-5 w-5 accent-emerald-600"
          />
          <span className="text-sm font-bold text-slate-800">
            避妊・去勢手術済み
          </span>
        </label>

        <button
          type="submit"
          disabled={isSaving}
          className="min-h-13 w-full rounded-xl bg-emerald-600 text-base font-bold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-50"
        >
          {isSaving ? '保存中...' : 'プロフィール設定を保存'}
        </button>

        {savedNotice && (
          <p className="text-center text-sm font-bold text-emerald-700">
            設定を保存しました！
          </p>
        )}
      </div>
    </form>
  );
};