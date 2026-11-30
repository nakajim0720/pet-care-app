import type { FC } from 'react';
import { RefreshCw } from 'lucide-react';
import { MemberManager } from '../components/settings/MemberManager';
import { ProfileForm } from '../components/settings/ProfileForm';
import type { PetMember, PetProfile } from '../types/pet';

interface SettingsPageProps {
  profile: PetProfile;
  currentUid: string;
  members: PetMember[];
  onSaveProfile: (updated: PetProfile) => Promise<void>;
  onRemoveMember: (uid: string) => Promise<void>;
  onUpdateSelfMember: (params: {
    displayName: string;
    deviceLabel: string;
  }) => Promise<void>;
  onUpdatePassphrase: (newPassphrase: string) => Promise<void>;
}

export const SettingsPage: FC<SettingsPageProps> = ({
  profile,
  currentUid,
  members,
  onSaveProfile,
  onRemoveMember,
  onUpdateSelfMember,
  onUpdatePassphrase,
}) => {
  return (
    <div className="space-y-4">
      <ProfileForm profile={profile} onSaveProfile={onSaveProfile} />
      <MemberManager
        currentUid={currentUid}
        members={members}
        onRemoveMember={onRemoveMember}
        onUpdateSelfMember={onUpdateSelfMember}
        onUpdatePassphrase={onUpdatePassphrase}
      />

      {/* バージョン情報・アプリ更新確認 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-xs">
        <p className="text-xs font-bold text-slate-600">
          アプリバージョン: v{__APP_VERSION__}
        </p>
        <p className="mt-0.5 text-xs text-slate-400">
          最終ビルド: {__BUILD_TIME__} (JST)
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          画面を最新に再読み込み
        </button>
      </div>
    </div>
  );
};