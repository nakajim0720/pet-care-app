import { useState, type FC } from 'react';
import { KeyRound, ShieldCheck, Trash2, Users } from 'lucide-react';
import type { PetMember } from '../../types/pet';

interface MemberManagerProps {
  currentUid: string;
  members: PetMember[];
  onRemoveMember: (uid: string) => Promise<void>;
  onUpdatePassphrase: (newPassphrase: string) => Promise<void>;
}

export const MemberManager: FC<MemberManagerProps> = ({
  currentUid,
  members,
  onRemoveMember,
  onUpdatePassphrase,
}) => {
  const [newPassphrase, setNewPassphrase] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [passMessage, setPassMessage] = useState('');

  const handlePassphraseSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (newPassphrase.trim().length < 4 || isUpdating) {
      return;
    }
    setIsUpdating(true);
    setPassMessage('');
    try {
      await onUpdatePassphrase(newPassphrase.trim());
      setNewPassphrase('');
      setPassMessage('合言葉を更新しました。次回新規登録する端末から新しい合言葉が必要になります。');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* 登録メンバー一覧（最大4名） */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-emerald-600" />
            <h3 className="text-base font-bold text-slate-900">
              登録済みの家族端末（{members.length} / 4名）
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            認証保護中
          </span>
        </div>

        <ul className="mt-3 divide-y divide-slate-100">
          {members.map((m) => {
            const isSelf = m.uid === currentUid;
            return (
              <li
                key={m.uid}
                className="flex items-center justify-between py-3 text-sm"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-slate-900">
                      {m.displayName}
                    </span>
                    {isSelf && (
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600">
                        この端末
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    最終利用: {new Date(m.lastAccessAtMs).toLocaleString('ja-JP')}
                  </p>
                </div>

                {!isSelf && (
                  <button
                    type="button"
                    aria-label="端末の登録を解除"
                    onClick={() => {
                      if (
                        window.confirm(
                          `「${m.displayName}」の端末アクセスを解除しますか？（解除すると再度合言葉の入力が必要になります）`
                        )
                      ) {
                        void onRemoveMember(m.uid);
                      }
                    }}
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* 家族の合言葉変更 */}
      <form
        onSubmit={(e) => {
          void handlePassphraseSubmit(e);
        }}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-emerald-600" />
          <h3 className="text-base font-bold text-slate-900">
            家族の合言葉を変更する
          </h3>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          新しい端末を家族に追加する際に入力する合言葉を変更します（4文字以上）。
        </p>

        <div className="mt-3 flex gap-2">
          <input
            type="text"
            minLength={4}
            required
            placeholder="新しい合言葉"
            value={newPassphrase}
            onChange={(e) => setNewPassphrase(e.target.value)}
            className="flex-1 rounded-xl border border-slate-300 px-3 py-2.5 text-base"
          />
          <button
            type="submit"
            disabled={isUpdating || newPassphrase.trim().length < 4}
            className="min-h-12 shrink-0 rounded-xl bg-slate-800 px-4 font-bold text-white disabled:opacity-50"
          >
            変更
          </button>
        </div>

        {passMessage && (
          <p className="mt-2 text-xs font-bold text-emerald-700">{passMessage}</p>
        )}
      </form>
    </div>
  );
};