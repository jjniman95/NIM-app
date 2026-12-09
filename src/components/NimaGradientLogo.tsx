import React, { useState } from 'react';

interface NimaGradientLogoProps {
  size?: number;
}

export const NimaGradientLogo: React.FC<NimaGradientLogoProps> = ({
  size = 120,
}) => {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: size * 0.22,
          background: 'linear-gradient(135deg, #7B4DFF, #A855F7)',
        }}
        className="flex items-center justify-center shrink-0"
      >
        <span
          style={{ fontSize: size * 0.58 }}
          className="text-white font-black leading-none"
        >
          N
        </span>
      </div>
    );
  }

  return (
    <img
      src="/assets/images/nima_logo.png"
      alt="NIMA logo"
      onError={() => setImgError(true)}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.2,
      }}
      className="object-cover shrink-0"
    />
  );
};
