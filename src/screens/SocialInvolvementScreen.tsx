import React, { useEffect, useState } from 'react';
import { CheckCircle2, Lock, Share2 } from 'lucide-react';
import { NimaAppBar } from '../components/NimaAppBar';
import { NimaSvgIcon } from '../components/NimaSvgIcon';
import { pulseService } from '../services/pulseService';

interface SocialInvolvementScreenProps {
  sharingMode?: boolean;
  finishToHome?: boolean;
  onBack?: () => void;
  onFinished?: () => void;
  onShareSelected?: (socials: Record<string, string>) => void;
  showSnack: (msg: string) => void;
}

const SOCIAL_FIELDS = [
  { key: 'telegram', label: 'Telegram', hint: 'Username', icon: 'telegram', type: 'text' },
  { key: 'instagram', label: 'Instagram', hint: 'Username', icon: 'instagram', type: 'text' },
  { key: 'facebook', label: 'Facebook', hint: 'Profile name or username', icon: 'facebook', type: 'text' },
  { key: 'snapchat', label: 'Snapchat', hint: 'Username', icon: 'snapchat', type: 'text' },
  { key: 'tiktok', label: 'TikTok', hint: 'Username', icon: 'tiktok', type: 'text' },
  { key: 'xTwitter', label: 'X (Twitter)', hint: 'Username', icon: 'x', type: 'text' },
  { key: 'linkedin', label: 'LinkedIn', hint: 'Public profile username', icon: 'linkedin', type: 'text' },
  { key: 'email', label: 'Email', hint: 'Email address', icon: 'email', type: 'email' },
] as const;

export const SocialInvolvementScreen: React.FC<SocialInvolvementScreenProps> = ({
  sharingMode = false,
  onBack,
  onFinished,
  onShareSelected,
  showSnack,
}) => {
  const [fields, setFields] = useState<Record<string, string>>({});
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());

  useEffect(() => {
    const profile = pulseService.getLocalProfile();
    setFields(profile.socialInvolvement);
  }, []);

  const currentSocials = Object.entries(fields).filter(
    ([, v]) => v.trim().length > 0,
  );

  const handleSave = () => {
    const profile = pulseService.getLocalProfile();
    if (!profile.localUserId) {
      showSnack('Profile was not created correctly.');
      return;
    }
    pulseService.saveSocialInvolvement(fields);
    onFinished?.();
  };

  const handleShare = () => {
    if (selectedKeys.size === 0) {
      showSnack('Select at least one detail to share.');
      return;
    }

    const result: Record<string, string> = {};
    for (const key of selectedKeys) {
      const value = fields[key]?.trim();
      if (value) {
        result[key] = value;
      }
    }

    if (Object.keys(result).length === 0) {
      showSnack('No selected details found.');
      return;
    }

    onShareSelected?.(result);
  };

  const displayName = (key: string) =>
    SOCIAL_FIELDS.find((f) => f.key === key)?.label ?? key;

  const iconName = (key: string) =>
    SOCIAL_FIELDS.find((f) => f.key === key)?.icon ?? 'social_involvement';

  const toggleKey = (key: string) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex flex-col">
      <NimaAppBar
        title={sharingMode ? 'Share Contact Methods' : 'Connect Beyond NIMA'}
        showBack={Boolean(onBack)}
        onBack={onBack}
      />

      <main className="flex-1 w-full max-w-md mx-auto px-[22px] pt-4 pb-7">
        <h2 className="text-[31px] leading-[1.08] font-black text-white">
          {sharingMode ? 'Share with this Pulse' : 'Connect Beyond NIMA'}
        </h2>

        <div className="mt-2.5 flex items-start gap-2">
          <Lock className="w-[19px] h-[19px] text-[#7B4DFF] shrink-0 mt-0.5" />
          <p className="text-[14px] leading-[1.4] text-white/70 font-semibold">
            {sharingMode
              ? 'Choose which contact methods to share for this Merge only.'
              : 'These details remain private until you choose to share them.'}
          </p>
        </div>

        <div className="mt-7">
          {sharingMode ? (
            currentSocials.length === 0 ? (
              <div className="w-full p-[18px] rounded-[22px] bg-[#1E293B] border border-white/5 text-white/70 text-sm font-semibold leading-relaxed">
                No Connect Beyond NIMA details added yet.
              </div>
            ) : (
              <div className="space-y-3.5">
                {currentSocials.map(([key, value]) => {
                  const checked = selectedKeys.has(key);
                  return (
                    <label
                      key={key}
                      className="flex items-center gap-3.5 p-4 rounded-[22px] bg-[#1E293B] border border-white/5 cursor-pointer"
                    >
                      <NimaSvgIcon
                        name={iconName(key)}
                        size={23}
                        color="#FFFFFF"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-black text-white text-sm">
                          {displayName(key)}
                        </div>
                        <div className="text-sm text-white/70 truncate">
                          {value}
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleKey(key)}
                        className="w-5 h-5 accent-[#7B4DFF] rounded cursor-pointer"
                      />
                    </label>
                  );
                })}
              </div>
            )
          ) : (
            <div className="space-y-3.5">
              {SOCIAL_FIELDS.map((field) => (
                <label key={field.key} className="block">
                  <span className="block text-xs font-semibold text-white/60 mb-1 pl-1">
                    {field.label}
                  </span>
                  <div className="flex items-center gap-3 px-3.5 py-3 rounded-[20px] bg-white/5 border border-white/12 focus-within:border-[#7B4DFF]">
                    <NimaSvgIcon
                      name={field.icon}
                      size={21}
                      color="#FFFFFF"
                    />
                    <input
                      type={field.type}
                      value={fields[field.key] ?? ''}
                      onChange={(e) =>
                        setFields((prev) => ({
                          ...prev,
                          [field.key]: e.target.value,
                        }))
                      }
                      placeholder={field.hint}
                      className="w-full bg-transparent text-white placeholder-white/40 outline-none text-[15px]"
                    />
                  </div>
                </label>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={sharingMode ? handleShare : handleSave}
          className="mt-6 w-full h-14 rounded-[18px] bg-[#7B4DFF] hover:bg-[#6d3df5] text-white font-black text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          {sharingMode ? (
            <Share2 className="w-5 h-5" />
          ) : (
            <CheckCircle2 className="w-5 h-5" />
          )}
          <span>{sharingMode ? 'Share Selected' : 'Create Profile'}</span>
        </button>
      </main>
    </div>
  );
};
