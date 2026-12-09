import React from 'react';

interface AboutPulseSharedCardProps {
  sharerName: string;
  details: Record<string, unknown>;
}

export const AboutPulseSharedCard: React.FC<AboutPulseSharedCardProps> = ({
  sharerName,
  details,
}) => {
  const profilePicture =
    typeof details.profilePicture === 'string' ? details.profilePicture : '';
  const nickname =
    typeof details.nickname === 'string' ? details.nickname : '';
  const bio = typeof details.bio === 'string' ? details.bio : '';
  const age = details.age != null ? String(details.age) : '';
  const gender = typeof details.gender === 'string' ? details.gender : '';
  const interests = Array.isArray(details.interests)
    ? details.interests.map(String)
    : [];

  return (
    <div className="flex justify-center my-2">
      <div className="w-full max-w-[340px] bg-[#1E293B] rounded-[22px] border border-[#7B4DFF]/25 p-[18px] text-white">
        <h3 className="text-[20px] font-black">👤 About Pulse</h3>
        <p className="mt-2.5 text-sm text-white/80">{sharerName} shared:</p>
        <div className="mt-3 space-y-2 text-sm text-white/90">
          {profilePicture && (
            <div className="pb-1">
              <img
                src={
                  profilePicture.startsWith('data:')
                    ? profilePicture
                    : `data:image/jpeg;base64,${profilePicture}`
                }
                alt={nickname || sharerName}
                className="w-16 h-16 rounded-full object-cover border-2 border-[#7B4DFF]"
              />
            </div>
          )}
          {nickname && <p>Nickname: {nickname}</p>}
          {bio && <p>Bio: {bio}</p>}
          {age && <p>Age: {age}</p>}
          {gender && <p>Gender: {gender}</p>}
          {interests.length > 0 && <p>Interests: {interests.join(' • ')}</p>}
        </div>
      </div>
    </div>
  );
};
