import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronRight,
  Hand,
  Headphones,
  Info,
  Menu,
  Radar,
  User,
} from 'lucide-react';
import { NimaAvatar } from '../components/NimaAvatar';
import { AppColors } from '../constants/appColors';
import type { Pulse } from '../models/pulse';
import { pulseService } from '../services/pulseService';

interface NearbyScreenProps {
  onOpenMyProfile: () => void;
  onOpenAboutNima: () => void;
  showSnack: (msg: string) => void;
}

const DOT_COLORS = [
  '#69F0AE', // greenAccent
  '#FFFF00', // yellowAccent
  '#FFAB40', // orangeAccent
  '#FF5252', // redAccent
];

const PROXIMITY_TEXTS = [
  'Very Close',
  'Nearby',
  'Far',
  'Edge of Range',
];

export const NearbyScreen: React.FC<NearbyScreenProps> = ({
  onOpenMyProfile,
  onOpenAboutNima,
  showSnack,
}) => {
  const [profile, setProfile] = useState(() => pulseService.getLocalProfile());
  const [users, setUsers] = useState<Pulse[]>(() =>
    pulseService.getNearbyPulses(pulseService.getLocalProfile().localUserId),
  );
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [sendingHiTo, setSendingHiTo] = useState<Set<string>>(new Set());
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [selectedPulse, setSelectedPulse] = useState<{
    pulse: Pulse;
    dotColor: string;
    proximity: string;
  } | null>(null);
  const [radarSize, setRadarSize] = useState(340);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const refresh = () => {
      const latestProfile = pulseService.getLocalProfile();
      setProfile(latestProfile);
      setUsers(pulseService.getNearbyPulses(latestProfile.localUserId));
    };

    refresh();
    return pulseService.subscribe(refresh);
  }, []);

  useEffect(() => {
    const updateSize = () => {
      const width = containerRef.current?.clientWidth ?? window.innerWidth;
      setRadarSize(Math.min(Math.max(width - 32, 260), 430));
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const handleSendHi = (receiverId: string, receiverNickname: string) => {
    const senderId = profile.localUserId;
    if (!senderId) {
      showSnack('Please create your profile first.');
      return;
    }
    if (senderId === receiverId) {
      showSnack('This is your own profile.');
      return;
    }
    if (sendingHiTo.has(receiverId)) return;

    setSendingHiTo((prev) => new Set(prev).add(receiverId));

    try {
      pulseService.sendHi({
        senderId,
        senderNickname: profile.nickname || 'NIMA User',
        receiverId,
        receiverNickname,
      });
      setSelectedPulse(null);
      showSnack(`Hi sent to ${receiverNickname} 👋`);
    } catch {
      showSnack('Could not send Hi. Please try again.');
    } finally {
      setSendingHiTo((prev) => {
        const next = new Set(prev);
        next.delete(receiverId);
        return next;
      });
    }
  };

  const visibleCount = Math.min(users.length, 10);

  return (
    <div
      ref={containerRef}
      className="flex-1 bg-[#0F172A] text-white flex flex-col overflow-y-auto"
    >
      {/* Top right menu bar */}
      <div className="px-4 pt-3 flex items-center justify-end">
        <button
          type="button"
          onClick={() => setProfileMenuOpen(true)}
          aria-label="Open menu"
          className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
        >
          <Menu className="w-8 h-8 text-white" />
        </button>
      </div>

      <div className="w-full max-w-md mx-auto px-4 pt-2 pb-6 flex flex-col items-center">
        <h1 className="mt-1.5 text-[30px] font-black text-white leading-tight">
          Nearby Pulses
        </h1>
        <p className="mt-1 text-base font-semibold text-white/60">
          People around you
        </p>

        {/* Radar */}
        <div
          className="relative mt-[22px] flex items-center justify-center"
          style={{ width: radarSize, height: radarSize }}
        >
          <AnimatedRadarBackground size={radarSize} />

          {users.slice(0, visibleCount).map((user, index) => {
            const angle =
              ((2 * Math.PI) / Math.max(visibleCount, 1)) * index - Math.PI / 2;
            const avatarRadius = 26;
            const screenPadding = 16;
            const safeRadius = radarSize / 2 - avatarRadius - screenPadding;
            const radius = safeRadius * (0.45 + (index % 4) * 0.15);
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            const active = selectedIndex === index;
            const dotColor = DOT_COLORS[index % 4];
            const proximity = PROXIMITY_TEXTS[index % 4];

            return (
              <button
                key={user.id}
                type="button"
                onClick={() => {
                  setSelectedIndex(index);
                  setSelectedPulse({ pulse: user, dotColor, proximity });
                }}
                style={{
                  transform: `translate(${x}px, ${y}px) scale(${
                    active ? 1.16 : 1
                  })`,
                }}
                className="absolute flex flex-col items-center transition-transform duration-150 cursor-pointer focus:outline-none"
              >
                <NimaAvatar
                  nickname={user.nickname}
                  imageBase64={user.profileThumbBase64}
                  imageUrl={user.imageUrl}
                  statusColor={dotColor}
                  size={52}
                />
                <span className="mt-1 w-[78px] truncate text-center text-xs font-extrabold text-white drop-shadow">
                  {user.nickname}
                </span>
              </button>
            );
          })}

          {users.length === 0 && (
            <span className="relative z-10 text-white/60 font-extrabold text-sm">
              Scanning...
            </span>
          )}
        </div>

        {/* Status Card */}
        <div className="mt-[22px] w-full bg-[#1E293B] rounded-[24px] border border-white/5 p-[18px] flex items-center gap-3.5">
          <div className="w-[46px] h-[46px] rounded-full bg-[#7B4DFF]/15 flex items-center justify-center shrink-0">
            <Radar className="w-7 h-7 text-[#7B4DFF]" />
          </div>
          <div className="min-w-0">
            <div className="text-[17px] font-black text-white">
              {users.length === 0
                ? 'Scanning for nearby Pulses...'
                : `${users.length} Pulses nearby`}
            </div>
            <div className="mt-1 text-sm text-white/70">
              Make sure NIMA is open on nearby devices.
            </div>
          </div>
        </div>
      </div>

      {/* Profile Menu Bottom Sheet */}
      {profileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 flex items-end justify-center"
          onClick={() => setProfileMenuOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#1E293B] rounded-t-[28px] px-5 pt-3.5 pb-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-11 h-1.5 rounded-full bg-white/30 mx-auto mb-4" />

            <div className="flex items-center gap-3.5 mb-4">
              <NimaAvatar
                nickname={profile.nickname || 'NIMA User'}
                imageBase64={profile.profileThumbBase64}
                statusColor="#69F0AE"
                size={56}
              />
              <div className="text-[21px] font-black text-white truncate">
                {profile.nickname || 'NIMA User'}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen(false);
                onOpenMyProfile();
              }}
              className="w-full flex items-center gap-4 px-3 py-3 rounded-2xl hover:bg-white/5 text-left cursor-pointer"
            >
              <User className="w-6 h-6 text-[#7B4DFF]" />
              <span className="font-extrabold text-white">My Profile</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen(false);
                showSnack('Contact Us will open here.');
              }}
              className="w-full flex items-center gap-4 px-3 py-3 rounded-2xl hover:bg-white/5 text-left cursor-pointer"
            >
              <Headphones className="w-6 h-6 text-[#7B4DFF]" />
              <span className="font-extrabold text-white">Contact Us</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen(false);
                onOpenAboutNima();
              }}
              className="w-full flex items-center gap-4 px-3 py-3 rounded-2xl hover:bg-white/5 text-left cursor-pointer"
            >
              <Info className="w-6 h-6 text-[#7B4DFF]" />
              <span className="font-extrabold text-white">About NIMA</span>
            </button>
          </div>
        </div>
      )}

      {/* Selected Nearby Pulse Sheet */}
      {selectedPulse && (
        <div
          className="fixed inset-0 z-40 bg-black/60 flex items-end justify-center"
          onClick={() => setSelectedPulse(null)}
        >
          <div
            className="w-full max-w-md bg-[#1E293B] rounded-t-[28px] px-6 pt-4 pb-6 flex flex-col items-center text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-11 h-1.5 rounded-full bg-white/25 mb-5" />

            <NimaAvatar
              nickname={selectedPulse.pulse.nickname}
              imageBase64={selectedPulse.pulse.profileThumbBase64}
              imageUrl={selectedPulse.pulse.imageUrl}
              statusColor={selectedPulse.dotColor}
              size={88}
            />

            <h3 className="mt-3 text-[26px] font-black text-white">
              {selectedPulse.pulse.nickname}
            </h3>

            <div className="mt-1.5 flex items-center justify-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: selectedPulse.dotColor }}
              />
              <span className="text-sm text-white/70">
                {selectedPulse.proximity}
              </span>
            </div>

            {selectedPulse.pulse.bio && (
              <p className="mt-2.5 text-sm text-white/70 leading-relaxed">
                {selectedPulse.pulse.bio}
              </p>
            )}

            <button
              type="button"
              disabled={sendingHiTo.has(selectedPulse.pulse.id)}
              onClick={() =>
                handleSendHi(
                  selectedPulse.pulse.id,
                  selectedPulse.pulse.nickname,
                )
              }
              className="mt-5 w-full flex items-center gap-3.5 p-4 rounded-[18px] bg-[#7B4DFF]/18 hover:bg-[#7B4DFF]/25 transition-colors text-left cursor-pointer"
            >
              <Hand className="w-6 h-6 text-[#7B4DFF] shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-extrabold text-white">Say Hi</div>
                <div className="text-xs text-white/70">
                  Send a nearby-only request
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-white/70 shrink-0" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const AnimatedRadarBackground: React.FC<{ size: number }> = ({ size }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;
    const startTime = performance.now();

    const draw = (now: number) => {
      const progress = ((now - startTime) % 4000) / 4000;
      const cx = size / 2;
      const cy = size / 2;
      const radius = size / 2;

      ctx.clearRect(0, 0, size, size);

      // Background radial gradient
      const bgGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      bgGrad.addColorStop(0, '#36106E');
      bgGrad.addColorStop(0.55, '#120B25');
      bgGrad.addColorStop(1, '#0E1629');

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = bgGrad;
      ctx.fill();

      // Outer border ring
      ctx.beginPath();
      ctx.arc(cx, cy, radius - 2, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(123, 77, 255, 0.62)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Concentric rings
      ctx.strokeStyle = 'rgba(123, 77, 255, 0.34)';
      ctx.lineWidth = 1.15;
      for (let i = 1; i <= 7; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy, (radius * i) / 8, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Crosshairs
      ctx.strokeStyle = 'rgba(123, 77, 255, 0.24)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, size);
      ctx.moveTo(0, cy);
      ctx.lineTo(size, cy);
      ctx.stroke();

      // Rotating sweep beam
      const angle = progress * 2 * Math.PI - Math.PI / 2;
      const beamGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      beamGrad.addColorStop(0, 'rgba(123, 77, 255, 0)');
      beamGrad.addColorStop(0.55, 'rgba(123, 77, 255, 0.28)');
      beamGrad.addColorStop(1, 'rgba(123, 77, 255, 0.48)');

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius - 4, angle, angle + Math.PI / 4, false);
      ctx.closePath();
      ctx.fillStyle = beamGrad;
      ctx.fill();

      // Beam leading edge glow
      ctx.save();
      ctx.shadowColor = 'rgba(255, 255, 255, 0.85)';
      ctx.shadowBlur = 6;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(
        cx + Math.cos(angle + Math.PI / 4) * (radius - 8),
        cy + Math.sin(angle + Math.PI / 4) * (radius - 8),
      );
      ctx.stroke();
      ctx.restore();

      // Center glow & dot
      ctx.save();
      ctx.shadowColor = AppColors.royalPurple;
      ctx.shadowBlur = 24;
      ctx.fillStyle = 'rgba(123, 77, 255, 0.72)';
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fill();

      // Particle dots
      const particleAngles = [
        Math.PI * 0.15,
        Math.PI * 0.72,
        Math.PI * 1.25,
        Math.PI * 1.68,
        Math.PI * 1.92,
      ];
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.shadowColor = 'rgba(255, 255, 255, 0.85)';
      ctx.shadowBlur = 6;
      particleAngles.forEach((a, i) => {
        const pr = radius * (0.35 + (i % 3) * 0.18);
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * pr, cy + Math.sin(a) * pr, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [size]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className="rounded-full block"
    />
  );
};
