import React from 'react';

interface NimaAvatarProps {
  imageUrl?: string | null;
  imageBase64?: string | null;
  nickname: string;
  size?: number;
  statusColor?: string | null;
}

function resolveImageSrc(
  imageBase64?: string | null,
  imageUrl?: string | null,
): string | null {
  if (imageBase64 && imageBase64.trim().length > 0) {
    if (imageBase64.startsWith('data:')) return imageBase64;
    return `data:image/jpeg;base64,${imageBase64}`;
  }
  if (imageUrl && imageUrl.trim().length > 0) {
    return imageUrl;
  }
  return null;
}

export const NimaAvatar: React.FC<NimaAvatarProps> = ({
  imageUrl,
  imageBase64,
  nickname,
  size = 52,
  statusColor,
}) => {
  const initial = nickname.trim().length > 0 ? nickname.trim()[0].toUpperCase() : '?';
  const imgSrc = resolveImageSrc(imageBase64, imageUrl);

  return (
    <div
      className="relative inline-flex shrink-0"
      style={{ width: size + 6, height: size + 6 }}
    >
      <div
        className="rounded-full p-[3px] flex items-center justify-center bg-[#7B4DFF]"
        style={{ width: size + 6, height: size + 6 }}
      >
        <div
          className="rounded-full overflow-hidden flex items-center justify-center bg-[#A855F7] w-full h-full"
        >
          {imgSrc ? (
            <img
              src={imgSrc}
              alt={nickname}
              className="w-full h-full object-cover"
            />
          ) : (
            <span
              className="text-white font-bold select-none leading-none"
              style={{ fontSize: size * 0.38 }}
            >
              {initial}
            </span>
          )}
        </div>
      </div>

      {statusColor && (
        <span
          className="absolute right-[2px] bottom-[2px] rounded-full border-2 border-[#0F172A]"
          style={{
            width: Math.max(10, size * 0.22),
            height: Math.max(10, size * 0.22),
            backgroundColor: statusColor,
          }}
        />
      )}
    </div>
  );
};
