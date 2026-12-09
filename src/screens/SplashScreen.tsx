import React, { useEffect } from 'react';
import { AppText } from '../constants/appText';
import { NimaGradientLogo } from '../components/NimaGradientLogo';
import { pulseService } from '../services/pulseService';

interface SplashScreenProps {
  onComplete: (profileCompleted: boolean) => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onComplete(pulseService.isProfileCompleted());
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-7">
      <div className="flex flex-col items-center text-center">
        <NimaGradientLogo size={170} />
        <h1 className="mt-8 text-white text-[46px] font-black tracking-[4px] leading-none">
          {AppText.appName}
        </h1>
        <p className="mt-2.5 text-white/70 text-[18px] tracking-[2px]">
          {AppText.tagline}
        </p>
      </div>
    </div>
  );
};
