import type { FC } from 'react';
import { MemberManager } from '../components/settings/MemberManager';
import { ProfileForm } from '../components/settings/ProfileForm';
import type { PetMember, PetProfile } from '../types/pet';

interface SettingsPageProps {
  profile: PetProfile;
  currentUid: string;
  members: PetMember[];
  onSaveProfile: (updated: PetProfile) => Promise<void>;
  onRemoveMember: (uid: string) => Promise<void>;
  onUpdatePassphrase: (newPassphrase: string) => Promise<void>;
}

export const SettingsPage: FC<SettingsPageProps> = ({
  profile,
  currentUid,
  members,
  onSaveProfile,
  onRemoveMember,
  onUpdatePassphrase,
}) => {
  return (
    <div className="space-y-4">
      <ProfileForm profile={profile} onSaveProfile={onSaveProfile} />
      <MemberManager
        currentUid={currentUid}
        members={members}
        onRemoveMember={onRemoveMember}
        onUpdatePassphrase={onUpdatePassphrase}
      />
    </div>
  );
};