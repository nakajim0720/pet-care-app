import { useState, type FC } from 'react';
import { Check, Edit2, KeyRound, ShieldCheck, Smartphone, Trash2, Users } from 'lucide-react';
import type { PetMember } from '../../types/pet';

interface MemberManagerProps {
  currentUid: string;
  members: PetMember[];
  onRemoveMember: (uid: string) => Promise<void>;
  onUpdateSelfMember: (params: {
    displayName: string;
    deviceLabel: string;
  }) => Promise<void>;
  onUpdatePassphrase: (newPassphrase: string) => Promise<void>;
}

export const MemberManager: FC<MemberManagerProps> = ({
  currentUid,
  members,
  onRemoveMember,
  onUpdateSelfMember,
  onUpdatePassphrase,
}) => {
  const selfMember = members.find((m) => m.uid === currentUid) ?? null;

  const [isEditingSelf, setIsEditingSelf] = useState(false);
  const [editName, setEditName] = useState(selfMember?.displayName ?? '');
  const [editDevice, setEditDevice] = useState(selfMember?.deviceLabel ?? '');
  const [isSavingSelf, setIsSavingSelf] = useState(false);

  const [newPassphrase, setNewPassphrase] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [passMessage, setPassMessage] = useState('');

  // 表示名ごとにメンバー（端末）をグルーピング
  const groupedByDisplayName = members.reduce<Record<string, PetMember[]>>(
    (acc, member) => {
      const key = member.displayName.trim() || '名前未設定';
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(member);
      return acc;
    },
    {}
  );

  const groupEntries = Object.entries(groupedByDisplayName);

  const startEditSelf = (): void => {
    setEditName(selfMember?.displayName ?? '');
    setEditDevice(selfMember?.deviceLabel ?? '');
    setIsEditingSelf(true);
  };

  const handleSaveSelf = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!editName.trim() || isSavingSelf) {
      return;
    }
    setIsSavingSelf(true);
    try {
      await onUpdateSelfMember({
        displayName: editName.trim(),
        deviceLabel: editDevice.trim(),
      });
      setIsEditingSelf(false);
    } finally {
      setIsSavingSelf(false);
    }
  };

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
      setPassMessage(
        '合言葉を更新しました。次回新規登録する端末から新しい合言葉が必要になります。'
      );
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* 表示名ごとの家族・端末一覧（上限なし） */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-emerald-600" />
            <h3 className="text-base font-bold text-slate-900">
              家族メンバーと利用端末（{groupEntries.length}名・計{members.length}台）
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            合言葉保護中（台数制限なし）
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          同じ表示名でスマホとパソコンの両方からログインすると、同じ家族メンバー欄にまとめて表示されます。
        </p>

        {/* この端末の表示名・端末メモ編集 */}
        {selfMember && (
          <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
            {!isEditingSelf ? (
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-emerald-800">
                    この端末の設定
                  </p>
                  <p className="mt-0.5 text-sm font-extrabold text-slate-900">
                    {selfMember.displayName}
                    {selfMember.deviceLabel
                      ? `（${selfMember.deviceLabel}）`
                      : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startEditSelf}
                  className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-emerald-600 bg-white px-3 py-1.5 text-xs font-bold text-emerald-700"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  名前・端末メモ変更
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  void handleSaveSelf(e);
                }}
                className="space-y-2.5"
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700">
                      表示名
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={12}
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700">
                      端末メモ（任意）
                    </label>
                    <input
                      type="text"
                      maxLength={15}
                      placeholder="例：iPhone、自宅PC"
                      value={editDevice}
                      onChange={(e) => setEditDevice(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditingSelf(false)}
                    className="min-h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-slate-600"
                  >
                    キャンセル
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingSelf}
                    className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-emerald-600 px-3.5 text-xs font-bold text-white"
                  >
                    <Check className="h-3.5 w-3.5" />
                    保存
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* 表示名ごとのグループリスト */}
        <div className="mt-4 space-y-3">
          {groupEntries.map(([name, deviceList]) => (
            <div
              key={name}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-base font-extrabold text-slate-900">
                  {name}
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-600 border border-slate-200">
                  {deviceList.length}台登録中
                </span>
              </div>

              <ul className="mt-2 divide-y divide-slate-200/70">
                {deviceList.map((dev, index) => {
                  const isSelf = dev.uid === currentUid;
                  return (
                    <li
                      key={dev.uid}
                      className="flex items-center justify-between py-2 first:pt-1 last:pb-0 text-xs"
                    >
                      <div className="flex items-center gap-2 text-slate-600">
                        <Smartphone className="h-4 w-4 shrink-0 text-slate-400" />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-800">
                              {dev.deviceLabel || `端末 ${index + 1}`}
                            </span>
                            {isSelf && (
                              <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[11px] font-bold text-emerald-800">
                                この端末
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500">
                            最終利用:{' '}
                            {new Date(dev.lastAccessAtMs).toLocaleString('ja-JP')}
                          </p>
                        </div>
                      </div>

                      {!isSelf && (
                        <button
                          type="button"
                          aria-label="端末の登録を解除"
                          onClick={() => {
                            if (
                              window.confirm(
                                `「${name}（${dev.deviceLabel || `端末 ${index + 1}`}）」のログイン状態を解除しますか？`
                              )
                            ) {
                              void onRemoveMember(dev.uid);
                            }
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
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