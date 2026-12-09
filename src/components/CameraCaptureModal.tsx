import React, { useEffect, useRef, useState } from 'react';
import { Camera, X } from 'lucide-react';

interface CameraCaptureModalProps {
  open: boolean;
  onClose: () => void;
  onCaptured: (base64: string) => void;
}

export const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({
  open,
  onClose,
  onCaptured,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setPreviewDataUrl(null);
      setError(null);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      return;
    }

    let cancelled = false;
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 512 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        if (!cancelled) {
          setError(
            'Camera access is unavailable in this browser context. You can choose an image from your files instead.',
          );
        }
      }
    }

    if (typeof navigator.mediaDevices?.getUserMedia === 'function') {
      startCamera();
    } else {
      setError('Camera API is not supported here.');
    }

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [open]);

  if (!open) return null;

  const takeSnapshot = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    const maxDim = 512;
    const scale = Math.min(
      1,
      maxDim / Math.max(video.videoWidth || 512, video.videoHeight || 512),
    );
    canvas.width = (video.videoWidth || 512) * scale;
    canvas.height = (video.videoHeight || 512) * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
    setPreviewDataUrl(dataUrl);
  };

  const handleFileFallback = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUsePhoto = () => {
    if (!previewDataUrl) return;
    const base64 = previewDataUrl.includes(',')
      ? previewDataUrl.split(',')[1]
      : previewDataUrl;
    onCaptured(base64);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      <header className="flex items-center justify-between px-4 h-14 bg-black text-white">
        <span className="text-lg font-extrabold">Profile Picture</span>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-full hover:bg-white/10 cursor-pointer"
          aria-label="Close camera"
        >
          <X className="w-6 h-6" />
        </button>
      </header>

      <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
        {previewDataUrl ? (
          <img
            src={previewDataUrl}
            alt="Preview"
            className="max-h-full max-w-full rounded-2xl object-contain"
          />
        ) : error ? (
          <div className="max-w-xs text-center space-y-4">
            <p className="text-white/75 text-sm leading-relaxed">{error}</p>
            <label className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#7B4DFF] text-white font-bold cursor-pointer">
              <span>Choose Photo</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileFallback}
              />
            </label>
          </div>
        ) : (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="max-h-full max-w-full rounded-2xl object-cover scale-x-[-1]"
          />
        )}
      </div>

      <div className="p-5 bg-black border-t border-white/10 flex items-center justify-center gap-3 max-w-md w-full mx-auto">
        {previewDataUrl ? (
          <>
            <button
              type="button"
              onClick={() => setPreviewDataUrl(null)}
              className="flex-1 h-12 rounded-full border border-white/25 text-white font-bold cursor-pointer"
            >
              Retake
            </button>
            <button
              type="button"
              onClick={handleUsePhoto}
              className="flex-1 h-12 rounded-full bg-[#7B4DFF] text-white font-bold cursor-pointer"
            >
              Use Photo
            </button>
          </>
        ) : !error ? (
          <button
            type="button"
            onClick={takeSnapshot}
            className="w-16 h-16 rounded-full bg-[#7B4DFF] flex items-center justify-center text-white shadow-lg cursor-pointer hover:bg-[#6d3df5]"
            aria-label="Take Photo"
          >
            <Camera className="w-7 h-7" />
          </button>
        ) : null}
      </div>
    </div>
  );
};
