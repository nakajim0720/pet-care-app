import { useState, type FC } from 'react';
import { Dog, Lock } from 'lucide-react';

interface AuthGatePageProps {
  onVerifyAndJoin: (params: {
    passphrase: string;
    displayName: string;
  }) => Promise<void>;
}

export const AuthGatePage: FC<AuthGatePageProps> = ({ onVerifyAndJoin }) => {
  const [passphrase, setPassphrase] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!passphrase.trim() || !displayName.trim() || isSubmitting) {
      return;
    }
    setErrorMessage('');
    setIsSubmitting(true);
    try {
      await onVerifyAndJoin({
        passphrase: passphrase.trim(),
        displayName: displayName.trim(),
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : '認証に失敗しました。合言葉を確認してください。';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-slate-50 px-4 py-8">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-white">
          <Dog className="h-8 w-8" />
        </div>

        <h1 className="mt-4 text-center text-xl font-extrabold text-slate-900">
          愛犬ごはん＆体重管理
        </h1>
        <p className="mt-1.5 text-center text-sm text-slate-600">
          初回のみ「家族の合言葉」と「あなたのお名前」を入力してください。次回からは自動で開きます。
        </p>

        <form
          onSubmit={(e) => {
            void handleSubmit(e);
          }}
          className="mt-6 space-y-4"
        >
          <div>
            <label className="block text-sm font-bold text-slate-700">
              家族の合言葉
            </label>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                required
                placeholder="合言葉を入力"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                className="w-full rounded-xl border border-slate-300 py-3.5 pr-3 pl-11 text-base"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700">
              あなたの表示名（記録に表示されます）
            </label>
            <input
              type="text"
              required
              maxLength={12}
              placeholder="例：お父さん、お母さん、夏輝"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-3.5 text-base"
            />
          </div>

          {errorMessage && (
            <div className="rounded-xl bg-rose-50 p-3 text-sm font-bold text-rose-700">
              {errorMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="min-h-14 w-full rounded-xl bg-emerald-600 text-base font-bold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-50"
          >
            {isSubmitting ? '確認中...' : 'はじめる'}
          </button>
        </form>
      </div>
    </div>
  );
};