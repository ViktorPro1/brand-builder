import React, { useEffect } from 'react';
import { Download, X } from 'lucide-react';

interface LightboxModalProps {
  imageUrl: string | null;
  title: string;
  onClose: () => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({ imageUrl, title, onClose }) => {
  useEffect(() => {
    if (!imageUrl) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [imageUrl, onClose]);

  if (!imageUrl) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `${title.toLowerCase().replace(/[^a-zа-яіїєґ0-9]+/gi, '-')}.png`;
    link.click();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 md:p-8"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-[#E5E5E1] rounded-xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden"
      >
        <div className="px-5 py-3.5 border-b border-[#EEEEEC] flex items-center justify-between gap-4">
          <div className="text-sm font-semibold text-[#111315] truncate">{title}</div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownload}
              className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#111315] bg-[#FAFAF8] hover:bg-[#F0F0EC] border border-[#DFDFDA] rounded-lg cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Завантажити</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрити перегляд"
              className="w-9 h-9 inline-flex items-center justify-center text-[#52565E] hover:text-[#111315] hover:bg-[#F2F2EE] rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="p-4 bg-[#111315] flex-1 overflow-auto flex items-center justify-center">
          <img
            src={imageUrl}
            alt={title}
            referrerPolicy="no-referrer"
            className="max-w-full max-h-[78vh] object-contain rounded"
          />
        </div>
      </div>
    </div>
  );
};
