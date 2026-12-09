import React, { useEffect, useState } from 'react';
import {
  BadgeCheck,
  Cake,
  FileText,
  Heart,
  Lock,
  Share2,
  User,
  UserCircle,
} from 'lucide-react';
import { NimaAppBar } from '../components/NimaAppBar';
import { pulseService } from '../services/pulseService';

type DetailKey =
  | 'profilePicture'
  | 'nickname'
  | 'bio'
  | 'age'
  | 'gender'
  | 'interests';

const ALL_KEYS: DetailKey[] = [
  'profilePicture',
  'nickname',
  'bio',
  'age',
  'gender',
  'interests',
];

interface AboutPulseScreenProps {
  onBack: () => void;
  onShareSelected: (details: Record<string, unknown>) => void;
  showSnack: (msg: string) => void;
}

export const AboutPulseScreen: React.FC<AboutPulseScreenProps> = ({
  onBack,
  onShareSelected,
  showSnack,
}) => {
  const [profile, setProfile] = useState(() => pulseService.getLocalProfile());
  const [selectedKeys, setSelectedKeys] = useState<Set<DetailKey>>(new Set());

  useEffect(() => {
    const loaded = pulseService.getLocalProfile();
    setProfile(loaded);

    const initial = new Set<DetailKey>();
    if (loaded.profileThumbBase64) initial.add('profilePicture');
    if (loaded.nickname) initial.add('nickname');
    if (loaded.bio) initial.add('bio');
    if (loaded.age) initial.add('age');
    if (loaded.gender) initial.add('gender');
    if (loaded.interests.length > 0) initial.add('interests');
    setSelectedKeys(initial);
  }, []);

  const hasValue = (key: DetailKey): boolean => {
    switch (key) {
      case 'profilePicture':
        return Boolean(profile.profileThumbBase64);
      case 'nickname':
        return Boolean(profile.nickname);
      case 'bio':
        return Boolean(profile.bio);
      case 'age':
        return Boolean(profile.age);
      case 'gender':
        return Boolean(profile.gender);
      case 'interests':
        return profile.interests.length > 0;
    }
  };

  const displayName = (key: DetailKey): string => {
    switch (key) {
      case 'profilePicture':
        return 'Profile Picture';
      case 'nickname':
        return 'Nickname';
      case 'bio':
        return 'Bio';
      case 'age':
        return 'Age';
      case 'gender':
        return 'Gender';
      case 'interests':
        return 'Interests';
    }
  };

  const displayValue = (key: DetailKey): string => {
    switch (key) {
      case 'profilePicture':
        return 'Profile photo';
      case 'nickname':
        return profile.nickname;
      case 'bio':
        return profile.bio;
      case 'age':
        return String(profile.age);
      case 'gender':
        return profile.gender;
      case 'interests':
        return profile.interests.join(' • ');
    }
  };

  const renderIcon = (key: DetailKey) => {
    const cls = 'w-6 h-6 text-[#7B4DFF] shrink-0';
    switch (key) {
      case 'profilePicture':
        return <UserCircle className={cls} />;
      case 'nickname':
        return <BadgeCheck className={cls} />;
      case 'bio':
        return <FileText className={cls} />;
      case 'age':
        return <Cake className={cls} />;
      case 'gender':
        return <User className={cls} />;
      case 'interests':
        return <Heart className={cls} />;
    }
  };

  const shareKeys = ALL_KEYS.filter(hasValue);

  const toggleKey = (key: DetailKey) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleShare = () => {
    if (selectedKeys.size === 0) {
      showSnack('Select at least one profile detail to share.');
      return;
    }

    const details: Record<string, unknown> = {};
    for (const key of selectedKeys) {
      if (!hasValue(key)) continue;
      switch (key) {
        case 'profilePicture':
          details.profilePicture = profile.profileThumbBase64;
          break;
        case 'nickname':
          details.nickname = profile.nickname;
          break;
        case 'bio':
          details.bio = profile.bio;
          break;
        case 'age':
          details.age = String(profile.age);
          break;
        case 'gender':
          details.gender = profile.gender;
          break;
        case 'interests':
          details.interests = profile.interests;
          break;
      }
    }

    if (Object.keys(details).length === 0) {
      showSnack('No selected profile details found.');
      return;
    }

    onShareSelected(details);
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex flex-col">
      <NimaAppBar title="About Pulse" showBack onBack={onBack} />

      <main className="flex-1 w-full max-w-md mx-auto px-[22px] pt-4 pb-7">
        <h2 className="text-[31px] leading-[1.08] font-black text-white">
          Share About Pulse
        </h2>

        <div className="mt-2.5 flex items-start gap-2">
          <Lock className="w-[19px] h-[19px] text-[#7B4DFF] shrink-0 mt-0.5" />
          <p className="text-[14px] leading-[1.4] text-white/70 font-semibold">
            Choose which profile details to share for this Merge only.
          </p>
        </div>

        <div className="mt-6">
          {shareKeys.length === 0 ? (
            <div className="w-full p-[18px] rounded-[22px] bg-[#1E293B] border border-white/5 text-white/70 text-sm font-semibold">
              No profile details are available to share yet.
            </div>
          ) : (
            <>
              <div className="flex justify-center mb-5">
                <div className="w-[108px] h-[108px] rounded-full bg-[#7B4DFF]/20 flex items-center justify-center overflow-hidden">
                  {profile.profileThumbBase64 ? (
                    <img
                      src={`data:image/jpeg;base64,${profile.profileThumbBase64}`}
                      alt={profile.nickname || 'Pulse'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-14 h-14 text-[#7B4DFF]" />
                  )}
                </div>
              </div>

              <div className="space-y-3.5">
                {shareKeys.map((key) => {
                  const checked = selectedKeys.has(key);
                  return (
                    <label
                      key={key}
                      className="flex items-center gap-3.5 p-4 rounded-[22px] bg-[#1E293B] border border-white/5 cursor-pointer"
                    >
                      {renderIcon(key)}
                      <div className="flex-1 min-w-0">
                        <div className="font-black text-white text-sm">
                          {displayName(key)}
                        </div>
                        <div className="text-sm text-white/70 truncate">
                          {displayValue(key)}
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleKey(key)}
                        className="w-5 h-5 accent-[#7B4DFF] cursor-pointer"
                      />
                    </label>
                  );
                })}
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          disabled={shareKeys.length === 0}
          onClick={handleShare}
          className="mt-6 w-full h-14 rounded-[18px] bg-[#7B4DFF] hover:bg-[#6d3df5] disabled:opacity-50 text-white font-black text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Share2 className="w-5 h-5" />
          <span>Share Selected</span>
        </button>
      </main>
    </div>
  );
};
