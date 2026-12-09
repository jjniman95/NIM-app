import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Cake,
  Camera,
  FileText,
  ImagePlus,
  Images,
  User,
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

interface CreateProfileScreenProps {
  onNext: () => void;
  showSnack: (msg: string) => void;
}

export const CreateProfileScreen: React.FC<CreateProfileScreenProps> = ({
  onNext,
  showSnack,
}) => {
  const [nickname, setNickname] = useState('');
  const [bio, setBio] = useState('');
  const [age, setAge] = useState(20);
  const [gender, setGender] = useState('Prefer not to say');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [profileThumbBase64, setProfileThumbBase64] = useState<string | null>(
    null,
  );

  const [photoSheetOpen, setPhotoSheetOpen] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [pendingGalleryBase64, setPendingGalleryBase64] = useState<string | null>(
    null,
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleGallerySelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const base64 = reader.result.includes(',')
          ? reader.result.split(',')[1]
          : reader.result;
        setPendingGalleryBase64(base64);
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((item) => item !== interest)
        : [...prev, interest],
    );
  };

  const handleNext = () => {
    const trimmedNickname = nickname.trim();
    const trimmedBio = bio.trim();

    if (!profileThumbBase64) {
      showSnack('Please add a profile picture.');
      return;
    }

    if (!trimmedNickname) {
      showSnack('Please enter a nickname.');
      return;
    }

    pulseService.saveProfile({
      nickname: trimmedNickname,
      bio: trimmedBio,
      age,
      gender,
      interests: selectedInterests,
      profileThumbBase64,
      ghostMode: false,
    });

    onNext();
  };

  const avatarSrc = profileThumbBase64
    ? `data:image/jpeg;base64,${profileThumbBase64}`
    : null;

  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex flex-col">
      <NimaAppBar title="Create Profile" showBack={false} />

      <main className="flex-1 w-full max-w-md mx-auto px-[22px] pt-3 pb-7">
        {/* Avatar & Header */}
        <div className="flex flex-col items-center text-center">
          <div className="relative inline-block">
            <div className="w-[118px] h-[118px] rounded-full bg-[#7B4DFF] flex items-center justify-center overflow-hidden">
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-16 h-16 text-white" />
              )}
            </div>
            <button
              type="button"
              onClick={() => setPhotoSheetOpen(true)}
              aria-label="Add profile picture"
              className="absolute right-0 bottom-0 w-[42px] h-[42px] rounded-full bg-[#7B4DFF] border-4 border-[#0F172A] flex items-center justify-center text-white cursor-pointer"
            >
              <Camera className="w-5 h-5" />
            </button>
          </div>

          <h2 className="mt-3.5 text-[30px] font-black text-white leading-tight">
            Create Your Profile
          </h2>
          <p className="mt-1.5 text-[15px] text-white/70">
            Add a profile picture and choose a nickname
          </p>
          <button
            type="button"
            onClick={() => setPhotoSheetOpen(true)}
            className="mt-2.5 inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[#A855F7] hover:bg-white/5 text-sm font-bold cursor-pointer"
          >
            <ImagePlus className="w-4 h-4" />
            <span>
              {profileThumbBase64
                ? 'Change Profile Picture'
                : 'Add Profile Picture'}
            </span>
          </button>
        </div>

        {/* Nickname & Bio */}
        <div className="mt-5 bg-[#1E293B] rounded-[24px] border border-white/5 p-4 space-y-3.5">
          <label className="block">
            <span className="sr-only">Nickname</span>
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
          </label>

          <label className="block">
            <span className="sr-only">Bio</span>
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
          </label>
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
                name="create-gender"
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

        {/* Next button */}
        <button
          type="button"
          onClick={handleNext}
          className="mt-7 w-full h-[54px] rounded-[18px] bg-[#7B4DFF] hover:bg-[#6d3df5] text-white font-bold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowRight className="w-5 h-5" />
          <span>Next</span>
        </button>
      </main>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleGallerySelect}
      />

      {/* Photo Options Sheet */}
      {photoSheetOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 flex items-end justify-center"
          onClick={() => setPhotoSheetOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#1E293B] rounded-t-[26px] px-[18px] pt-3 pb-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-11 h-1.5 rounded-full bg-white/30 mx-auto mb-3" />
            <button
              type="button"
              onClick={() => {
                setPhotoSheetOpen(false);
                setCameraOpen(true);
              }}
              className="w-full flex items-center gap-4 p-3 rounded-2xl hover:bg-white/5 text-left cursor-pointer"
            >
              <Camera className="w-6 h-6 text-white" />
              <div>
                <div className="font-bold text-white">Take Photo</div>
                <div className="text-xs text-white/60">
                  Front camera opens first
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => {
                setPhotoSheetOpen(false);
                fileInputRef.current?.click();
              }}
              className="w-full flex items-center gap-4 p-3 rounded-2xl hover:bg-white/5 text-left cursor-pointer"
            >
              <Images className="w-6 h-6 text-white" />
              <div>
                <div className="font-bold text-white">Choose from Gallery</div>
                <div className="text-xs text-white/60">
                  Choose your best profile picture
                </div>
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
        open={pendingGalleryBase64 !== null}
        imageBase64={pendingGalleryBase64}
        onRetake={() => {
          setPendingGalleryBase64(null);
          fileInputRef.current?.click();
        }}
        onUsePhoto={() => {
          if (pendingGalleryBase64) {
            setProfileThumbBase64(pendingGalleryBase64);
          }
          setPendingGalleryBase64(null);
        }}
        onClose={() => setPendingGalleryBase64(null)}
      />
    </div>
  );
};
