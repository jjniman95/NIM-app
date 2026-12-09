import React from 'react';

interface NimaSvgIconProps {
  name: string;
  size?: number;
  color?: string;
}

export const NimaSvgIcon: React.FC<NimaSvgIconProps> = ({
  name,
  size = 22,
  color = '#FFFFFF',
}) => {
  const url = `/assets/icons/${name}.svg`;

  return (
    <span
      aria-hidden="true"
      className="inline-block shrink-0"
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        WebkitMaskImage: `url(${url})`,
        maskImage: `url(${url})`,
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskSize: 'contain',
        maskSize: 'contain',
        WebkitMaskPosition: 'center',
        maskPosition: 'center',
      }}
    />
  );
};
