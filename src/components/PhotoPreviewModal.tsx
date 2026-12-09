import React from 'react';
import { ChevronLeft } from 'lucide-react';

interface PhotoPreviewModalProps {
  open: boolean;
  title?: string;
  imageBase64: string | null;
  viewOnly?: boolean;
  onRetake?: () => void;
  onUsePhoto?: () => void;
  onClose: () => void;
}

export const PhotoPreviewModal: React.FC<PhotoPreviewModalProps> = ({
  open,
  title = 'Profile Picture',
  imageBase64,
  viewOnly = false,
  onRetake,
  onUsePhoto,
  onClose,
}) => {
  if (!open || !imageBase64) return null;

  const src = imageBase64.startsWith('data:')
    ? imageBase64
    : `data:image/jpeg;base64,${imageBase64}`;

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      <header className="flex items-center gap-2 px-3 h-14 bg-black text-white">
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-full hover:bg-white/10 cursor-pointer"
          aria-label="Back"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <span className="text-lg font-extrabold">{title}</span>
      </header>

      <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
        <img
          src={src}
          alt={title}
          className="max-h-full max-w-full object-contain rounded-xl"
        />
      </div>

      {!viewOnly && (
        <div className="p-4 border-t border-white/10 flex gap-3 max-w-md w-full mx-auto">
          <button
            type="button"
            onClick={onRetake ?? onClose}
            className="flex-1 h-12 rounded-full border border-white/25 text-white font-bold cursor-pointer"
          >
            Retake
          </button>
          <button
            type="button"
            onClick={onUsePhoto}
            className="flex-1 h-12 rounded-full bg-[#7B4DFF] text-white font-bold cursor-pointer"
          >
            Use Photo
          </button>
        </div>
      )}
    </div>
  );
};
