import React, { useState } from 'react';
import { Download, Lock, RefreshCw } from 'lucide-react';
import { CampaignRecord } from '../types';

interface AnchorCardProps {
  campaign: CampaignRecord;
  isBusy: boolean;
  onRegenerateAnchor: () => void;
  onZoom: (imageUrl: string, title: string) => void;
}

export const AnchorCard: React.FC<AnchorCardProps> = ({
  campaign,
  isBusy,
  onRegenerateAnchor,
  onZoom,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const downloadAnchor = () => {
    if (!campaign.anchorImageUrl) return;
    const link = document.createElement('a');
    link.href = campaign.anchorImageUrl;
    link.download = `${campaign.productName.toLowerCase().replace(/\s+/g, '-')}-anchor.png`;
    link.click();
  };

  return (
    <section
      id="anchor"
      className="bg-white border border-[#E5E5E1] rounded-xl p-6"
      aria-labelledby="anchor-heading"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#EEEEEC]">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#6B7078] mb-1">
            <Lock className="w-3.5 h-3.5 text-[#1D4ED8]" />
            <span>Еталон візуальної узгодженості</span>
            <span aria-hidden="true">·</span>
            <span>{campaign.model === 'gemini-nano-banana-3' ? 'Nano-Banana 3' : 'Nano-Banana'}</span>
            <span aria-hidden="true">·</span>
            <span>Без людей</span>
          </div>
          <h2 id="anchor-heading" className="text-xl font-semibold tracking-tight text-[#111315]">
            {campaign.productName} — Канонічний зразок продукту
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          {campaign.anchorImageUrl && (
            <button
              type="button"
              onClick={downloadAnchor}
              className="h-10 px-3.5 inline-flex items-center gap-2 text-xs font-medium text-[#111315] bg-[#FAFAF8] hover:bg-[#F0F0EC] border border-[#DFDFDA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Завантажити еталон</span>
            </button>
          )}
          <button
            type="button"
            disabled={isBusy}
            onClick={onRegenerateAnchor}
            className="h-10 px-3.5 inline-flex items-center gap-2 text-xs font-medium text-white bg-[#111315] hover:bg-[#272A2E] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isBusy ? 'animate-spin' : ''}`} />
            <span>Оновити еталон</span>
          </button>
        </div>
      </div>

      <div className="pt-5 grid grid-cols-1 md:grid-cols-[220px_1fr] gap-6 items-stretch">
        <div className="aspect-square w-full md:w-[220px] rounded-lg overflow-hidden border border-[#E5E5E1] bg-[#F2F2EE] flex items-center justify-center relative group">
          {campaign.anchorImageUrl && !imgFailed ? (
            <button
              type="button"
              onClick={() =>
                onZoom(campaign.anchorImageUrl!, `${campaign.productName} · Еталон продукту`)
              }
              className="w-full h-full block cursor-zoom-in focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
            >
              <img
                src={campaign.anchorImageUrl}
                alt={`Еталонне студійне зображення ${campaign.productName}`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
              />
            </button>
          ) : (
            <div className="p-4 text-center">
              <div className="text-xs font-medium text-[#52565E]">{campaign.productName}</div>
              <div className="text-xs text-[#6B7078] mt-1 font-mono">1:1 Еталон</div>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between gap-4 min-w-0">
          <div className="space-y-3">
            <p className="text-sm leading-relaxed text-[#3F434A]">
              {campaign.spec?.productSummary || campaign.productDescription}
            </p>

            {campaign.spec?.consistencyLock && (
              <div className="p-3.5 bg-[#FAFAF8] border border-[#EAEAE5] rounded-lg">
                <div className="text-xs font-medium text-[#52565E] mb-1">
                  Зафіксовані інваріанти геометрії та фактур
                </div>
                <p className="text-xs font-mono leading-relaxed text-[#3F434A]">
                  {campaign.spec.consistencyLock}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#EEEEEC]">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#52565E]">
              {campaign.spec?.materials?.map((mat, idx) => (
                <React.Fragment key={mat}>
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <span>{mat}</span>
                </React.Fragment>
              ))}
            </div>

            {campaign.spec?.palette && campaign.spec.palette.length > 0 && (
              <div className="flex items-center gap-3">
                {campaign.spec.palette.map((swatch) => (
                  <div key={`${swatch.hex}-${swatch.name}`} className="flex items-center gap-1.5">
                    <span
                      className="w-3.5 h-3.5 rounded-sm border border-black/10 shrink-0"
                      style={{ backgroundColor: swatch.hex }}
                      title={`${swatch.name} (${swatch.hex})`}
                    />
                    <span className="text-xs text-[#52565E] whitespace-nowrap">{swatch.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
