import React, { useEffect, useState } from 'react';
import {
  BadgeCheck,
  Cake,
  Camera,
  EyeOff,
  FileText,
  Globe,
  Image as ImageIcon,
  Save,
} from 'lucide-react';
import { NimaAppBar } from '../components/NimaAppBar';
import { CameraCaptureModal } from '../components/CameraCaptureModal';
import { PhotoPreviewModal } from '../components/PhotoPreviewModal';
import { pulseService } from '../services/pulseService';

const INTERESTS = [
  '☕ Coffee',
  '🎵 Music',
  '🍕 Food',
  '✈️ Travel',
  '🎬 Movies',
  '📚 Books',
  '💪 Fitness',
  '🎮 Gaming',
];

const GENDERS = ['Male', 'Female', 'Prefer not to say'];

interface MyProfileScreenProps {
  onBack: () => void;
  onOpenSocialInvolvement: () => void;
  showSnack: (msg: string) => void;
}

export const MyProfileScreen: React.FC<MyProfileScreenProps> = ({
  onBack,
  onOpenSocialInvolvement,
  showSnack,
}) => {
  const [nickname, setNickname] = useState('');
  const [bio, setBio] = useState('');
  const [age, setAge] = useState(25);
  const [gender, setGender] = useState('Prefer not to say');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [ghostMode, setGhostMode] = useState(false);
  const [profileThumbBase64, setProfileThumbBase64] = useState<string>('');
  const [saving, setSaving] = useState(false);

  const [photoMenuOpen, setPhotoMenuOpen] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [viewPhotoOpen, setViewPhotoOpen] = useState(false);

  useEffect(() => {
    const profile = pulseService.getLocalProfile();
    setNickname(profile.nickname);
    setBio(profile.bio);
    setAge(profile.age || 25);
    setGender(profile.gender || 'Prefer not to say');
    setSelectedInterests(profile.interests);
    setGhostMode(profile.ghostMode);
    setProfileThumbBase64(profile.profileThumbBase64);
  }, []);

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((item) => item !== interest)
        : [...prev, interest],
    );
  };

  const handleSave = () => {
    const trimmedNickname = nickname.trim();
    const trimmedBio = bio.trim();

    if (!profileThumbBase64) {
      showSnack('Please take a profile picture.');
      return;
    }

    if (!trimmedNickname) {
      showSnack('Please enter a nickname.');
      return;
    }

    setSaving(true);
    pulseService.saveProfile({
      nickname: trimmedNickname,
      bio: trimmedBio,
      age,
      gender,
      interests: selectedInterests,
      profileThumbBase64,
      ghostMode,
    });
    setSaving(false);
    showSnack('Profile updated.');
  };

  const avatarSrc =
    !ghostMode && profileThumbBase64
      ? `data:image/jpeg;base64,${profileThumbBase64}`
      : null;

  const initial =
    nickname.trim().length > 0 ? nickname.trim()[0].toUpperCase() : 'N';

  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex flex-col">
      <NimaAppBar title="My Profile" showBack onBack={onBack} />

      <main className="flex-1 w-full max-w-md mx-auto px-[22px] pt-4 pb-7">
        {/* Avatar */}
        <div className="flex justify-center">
          <div className="relative inline-block">
            <div className="w-[128px] h-[128px] rounded-full bg-[#7B4DFF] flex items-center justify-center overflow-hidden">
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={nickname || 'Profile'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-[44px] font-black text-white">
                  {initial}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setPhotoMenuOpen(true)}
              aria-label="Edit profile picture"
              className="absolute right-0 bottom-0 w-[42px] h-[42px] rounded-full bg-[#7B4DFF] border-4 border-[#0F172A] flex items-center justify-center text-white cursor-pointer"
            >
              <Camera className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Nickname & Bio */}
        <div className="mt-5 bg-[#1E293B] rounded-[24px] border border-white/5 p-4 space-y-3.5">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-2xl bg-white/5 border border-white/10 focus-within:border-[#7B4DFF]">
            <BadgeCheck className="w-5 h-5 text-white/60 shrink-0" />
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Nickname *"
              className="w-full bg-transparent text-white placeholder-white/50 outline-none text-[15px]"
            />
          </div>

          <div className="flex items-start gap-3 px-3 py-2.5 rounded-2xl bg-white/5 border border-white/10 focus-within:border-[#7B4DFF]">
            <FileText className="w-5 h-5 text-white/60 shrink-0 mt-0.5" />
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Bio — Tell something about yourself..."
              className="w-full bg-transparent text-white placeholder-white/50 outline-none text-[15px] resize-none"
            />
          </div>
        </div>

        {/* Age */}
        <h3 className="mt-4 mb-2 pl-1 text-[19px] font-extrabold text-white">
          Age
        </h3>
        <div className="bg-[#1E293B] rounded-[24px] border border-white/5 p-4 flex items-center gap-3.5">
          <Cake className="w-6 h-6 text-[#7B4DFF] shrink-0" />
          <input
            type="range"
            min={18}
            max={70}
            value={age}
            onChange={(e) => setAge(Number(e.target.value))}
            className="flex-1 accent-[#7B4DFF] cursor-pointer"
          />
          <span className="text-[20px] font-extrabold text-white w-8 text-right">
            {age}
          </span>
        </div>

        {/* Gender */}
        <h3 className="mt-4 mb-2 pl-1 text-[19px] font-extrabold text-white">
          Gender
        </h3>
        <div className="bg-[#1E293B] rounded-[24px] border border-white/5 p-4 space-y-2">
          {GENDERS.map((option) => (
            <label
              key={option}
              className="flex items-center justify-between py-2 cursor-pointer"
            >
              <span className="text-white text-[15px]">{option}</span>
              <input
                type="radio"
                name="my-gender"
                checked={gender === option}
                onChange={() => setGender(option)}
                className="w-4 h-4 accent-[#7B4DFF]"
              />
            </label>
          ))}
        </div>

        {/* Interests */}
        <h3 className="mt-4 mb-2 pl-1 text-[19px] font-extrabold text-white">
          Interests
        </h3>
        <div className="bg-[#1E293B] rounded-[24px] border border-white/5 p-4 flex flex-wrap gap-2.5">
          {INTERESTS.map((interest) => {
            const active = selectedInterests.includes(interest);
            return (
              <button
                key={interest}
                type="button"
                onClick={() => toggleInterest(interest)}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#7B4DFF] border-[#7B4DFF] text-white'
                    : 'bg-white/5 border-white/10 text-white/85 hover:bg-white/10'
                }`}
              >
                {interest}
              </button>
            );
          })}
        </div>

        {/* Ghost Mode */}
        <div className="mt-4 bg-[#1E293B] rounded-[24px] border border-white/5 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <EyeOff className="w-6 h-6 text-[#7B4DFF] shrink-0" />
            <div>
              <div className="font-bold text-white">Ghost Mode</div>
              <div className="text-sm text-white/70">
                {ghostMode
                  ? 'You are hidden from Nearby.'
                  : 'You are visible in Nearby.'}
              </div>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={ghostMode}
            onClick={() => setGhostMode((v) => !v)}
            className={`w-12 h-7 rounded-full p-0.5 transition-colors cursor-pointer ${
              ghostMode ? 'bg-[#7B4DFF]' : 'bg-white/20'
            }`}
          >
            <div
              className={`w-6 h-6 rounded-full bg-white transition-transform ${
                ghostMode ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Connect Beyond NIMA */}
        <button
          type="button"
          onClick={onOpenSocialInvolvement}
          className="mt-4 w-full h-[52px] rounded-full border border-white/20 hover:bg-white/5 text-white font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Globe className="w-5 h-5" />
          <span>Connect Beyond NIMA</span>
        </button>

        {/* Save Changes */}
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="mt-6 w-full h-[54px] rounded-[18px] bg-[#7B4DFF] hover:bg-[#6d3df5] disabled:opacity-60 text-white font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Save className="w-5 h-5" />
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </main>

      {photoMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 flex items-end justify-center"
          onClick={() => setPhotoMenuOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#1E293B] rounded-t-[26px] px-[18px] pt-3 pb-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-11 h-1.5 rounded-full bg-white/30 mx-auto mb-3" />
            <button
              type="button"
              onClick={() => {
                setPhotoMenuOpen(false);
                if (!profileThumbBase64) {
                  showSnack('No profile picture yet.');
                  return;
                }
                setViewPhotoOpen(true);
              }}
              className="w-full flex items-center gap-4 p-3 rounded-2xl hover:bg-white/5 text-left cursor-pointer"
            >
              <ImageIcon className="w-6 h-6 text-white" />
              <div className="font-bold text-white">View Profile Picture</div>
            </button>
            <button
              type="button"
              onClick={() => {
                setPhotoMenuOpen(false);
                setCameraOpen(true);
              }}
              className="w-full flex items-center gap-4 p-3 rounded-2xl hover:bg-white/5 text-left cursor-pointer"
            >
              <Camera className="w-6 h-6 text-white" />
              <div>
                <div className="font-bold text-white">Take New Photo</div>
                <div className="text-xs text-white/60">Front camera only</div>
              </div>
            </button>
          </div>
        </div>
      )}

      <CameraCaptureModal
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCaptured={(base64) => setProfileThumbBase64(base64)}
      />

      <PhotoPreviewModal
        open={viewPhotoOpen}
        imageBase64={profileThumbBase64 || null}
        viewOnly
        onClose={() => setViewPhotoOpen(false)}
      />
    </div>
  );
};
