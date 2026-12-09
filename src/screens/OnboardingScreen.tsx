import React from 'react';
import { Radar, ShieldCheck, UserCheck } from 'lucide-react';
import { AppText } from '../constants/appText';
import { NimaGradientLogo } from '../components/NimaGradientLogo';

interface OnboardingScreenProps {
  onGetStarted: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onGetStarted,
}) => {
  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex flex-col">
      <div className="flex-1 w-full max-w-md mx-auto px-6 pt-5 pb-6 flex flex-col justify-between">
        <div className="flex flex-col items-center text-center pt-2.5">
          <NimaGradientLogo size={96} />

          <h1 className="mt-6 text-[38px] leading-[1.08] font-black text-white">
            {AppText.onboardingTitle}
          </h1>

          <p className="mt-3.5 text-[16px] leading-[1.45] text-white/70">
            {AppText.onboardingSubtitle}
          </p>

          <div className="mt-8 space-y-4 flex flex-col items-center">
            <FeatureLine
              icon={<ShieldCheck className="w-6 h-6 text-[#7B4DFF]" />}
              title="Privacy First"
            />
            <FeatureLine
              icon={<UserCheck className="w-6 h-6 text-[#7B4DFF]" />}
              title="Consent Always"
            />
            <FeatureLine
              icon={<Radar className="w-6 h-6 text-[#7B4DFF]" />}
              title="Nearby Connections"
            />
          </div>
        </div>

        <div className="pt-7">
          <button
            type="button"
            onClick={onGetStarted}
            className="w-full h-14 rounded-[18px] bg-[#7B4DFF] hover:bg-[#6d3df5] text-white text-base font-extrabold transition-colors cursor-pointer"
          >
            Get Started
          </button>
        </div>
      </div>
    </div>
  );
};

const FeatureLine: React.FC<{ icon: React.ReactNode; title: string }> = ({
  icon,
  title,
}) => (
  <div className="inline-flex items-center gap-2.5">
    {icon}
    <span className="text-[17px] font-extrabold text-white">{title}</span>
  </div>
);
