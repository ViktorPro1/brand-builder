import React, { useState } from 'react';
import { Download, Maximize2, RefreshCw } from 'lucide-react';
import { FORMAT_DEFINITIONS, FORMAT_MAP } from '../constants/formats';
import { CampaignRecord, FormatId } from '../types';

interface ArtboardGridProps {
  campaign: CampaignRecord;
  activeFilter: FormatId | 'all';
  onFilterChange: (filter: FormatId | 'all') => void;
  onRegenerateFormat: (formatId: FormatId, customNote?: string) => void;
  onZoom: (imageUrl: string, title: string) => void;
  isAnyBusy: boolean;
}

const ArtboardCard: React.FC<{
  formatId: FormatId;
  campaign: CampaignRecord;
  onRegenerate: (formatId: FormatId, customNote?: string) => void;
  onZoom: (imageUrl: string, title: string) => void;
  isAnyBusy: boolean;
}> = ({ formatId, campaign, onRegenerate, onZoom, isAnyBusy }) => {
  const def = FORMAT_MAP[formatId];
  const asset = campaign.assets[formatId] ?? { formatId, status: 'idle' };
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteText, setNoteText] = useState(asset.customNote ?? '');
  const [imgFailed, setImgFailed] = useState(false);

  const handleDownload = () => {
    if (!asset.imageUrl) return;
    const link = document.createElement('a');
    link.href = asset.imageUrl;
    link.download = `${campaign.productName.toLowerCase().replace(/\s+/g, '-')}-${formatId}.png`;
    link.click();
  };

  const isWide = formatId === 'billboard' || formatId === 'magazine';

  return (
    <article
      className={`bg-white border border-[#E5E5E1] rounded-xl p-5 flex flex-col justify-between gap-4 ${
        isWide ? 'lg:col-span-2' : 'lg:col-span-1'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7078] mb-1">
            <span>{def.shortLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{def.dimensionsLabel}</span>
            <span aria-hidden="true">·</span>
            <span>Без людей</span>
          </div>
          <h3 className="text-base font-semibold tracking-tight text-[#111315] truncate">
            {def.label}
          </h3>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {asset.status === 'ready' && asset.imageUrl && (
            <>
              <button
                type="button"
                onClick={() => onZoom(asset.imageUrl!, `${campaign.productName} · ${def.label}`)}
                aria-label={`Розгорнути ${def.label}`}
                className="w-10 h-10 inline-flex items-center justify-center text-[#3F434A] hover:text-[#111315] hover:bg-[#F2F2EE] rounded-lg transition-colors cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleDownload}
                aria-label={`Завантажити ${def.label}`}
                className="w-10 h-10 inline-flex items-center justify-center text-[#3F434A] hover:text-[#111315] hover:bg-[#F2F2EE] rounded-lg transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
              </button>
            </>
          )}
          <button
            type="button"
            disabled={isAnyBusy || asset.status === 'loading'}
            onClick={() => onRegenerate(formatId, noteText.trim() || undefined)}
            className="h-10 px-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#111315] bg-[#FAFAF8] hover:bg-[#F0F0EC] border border-[#DFDFDA] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${asset.status === 'loading' ? 'animate-spin' : ''}`} />
            <span>{asset.status === 'ready' ? 'Оновити' : 'Створити'}</span>
          </button>
        </div>
      </div>

      <div
        className={`w-full ${def.aspectClass} max-h-[520px] rounded-lg overflow-hidden border border-[#E5E5E1] bg-[#F2F2EE] relative flex items-center justify-center`}
      >
        {asset.status === 'loading' && (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#F4F4F0]">
            <RefreshCw className="w-6 h-6 text-[#1D4ED8] animate-spin mb-3" />
            <div className="text-sm font-medium text-[#111315]">
              Рендер формату «{def.shortLabel}»...
            </div>
            <div className="text-xs text-[#6B7078] mt-1">
              Модель Nano-Banana узгоджує продукт із еталоном
            </div>
          </div>
        )}

        {asset.status === 'error' && (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#FEF2F2]">
            <div className="text-sm font-semibold text-[#991B1B] mb-1.5">
              Не вдалося згенерувати формат
            </div>
            <p className="text-xs leading-relaxed text-[#7F1D1D] max-w-md mb-4">
              {asset.error}
            </p>
            <button
              type="button"
              disabled={isAnyBusy}
              onClick={() => onRegenerate(formatId, noteText.trim() || undefined)}
              className="h-10 px-4 text-xs font-medium text-white bg-[#111315] hover:bg-[#272A2E] rounded-lg transition-colors cursor-pointer"
            >
              Спробувати ще раз
            </button>
          </div>
        )}

        {asset.status === 'ready' && asset.imageUrl && !imgFailed && (
          <button
            type="button"
            onClick={() => onZoom(asset.imageUrl!, `${campaign.productName} · ${def.label}`)}
            className="w-full h-full block cursor-zoom-in group focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
          >
            <img
              src={asset.imageUrl}
              alt={`${campaign.productName} — ${def.label}`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.01]"
            />
          </button>
        )}

        {(asset.status === 'idle' || (asset.status === 'ready' && imgFailed)) && (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#F4F4F0]">
            <div className="text-sm font-medium text-[#3F434A] mb-1">{def.label}</div>
            <p className="text-xs text-[#6B7078] max-w-xs mb-4">{def.description}</p>
            <button
              type="button"
              disabled={isAnyBusy}
              onClick={() => onRegenerate(formatId, noteText.trim() || undefined)}
              className="h-10 px-4 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
            >
              Згенерувати цей формат
            </button>
          </div>
        )}
      </div>

      <div className="pt-1 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-[#6B7078] truncate">{def.description}</p>
          <button
            type="button"
            onClick={() => setNoteOpen((v) => !v)}
            className="text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            {noteOpen ? 'Сховати уточнення' : 'Уточнити сцену'}
          </button>
        </div>

        {noteOpen && (
          <div className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Наприклад: тепле вечірнє світло, темніший фон..."
              className="flex-1 h-10 px-3 text-xs text-[#111315] bg-[#FAFAF8] border border-[#DFDFDA] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
            />
            <button
              type="button"
              disabled={isAnyBusy || asset.status === 'loading'}
              onClick={() => onRegenerate(formatId, noteText.trim() || undefined)}
              className="h-10 px-3.5 text-xs font-medium text-white bg-[#111315] hover:bg-[#272A2E] disabled:opacity-50 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              Застосувати
            </button>
          </div>
        )}
      </div>
    </article>
  );
};

export const ArtboardGrid: React.FC<ArtboardGridProps> = ({
  campaign,
  activeFilter,
  onFilterChange,
  onRegenerateFormat,
  onZoom,
  isAnyBusy,
}) => {
  const visibleFormats =
    activeFilter === 'all'
      ? campaign.selectedFormats
      : campaign.selectedFormats.filter((id) => id === activeFilter);

  const readyCount = campaign.selectedFormats.filter(
    (id) => campaign.assets[id]?.status === 'ready'
  ).length;

  return (
    <section id="formats" className="space-y-5" aria-labelledby="formats-heading">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="formats-heading" className="text-xl font-semibold tracking-tight text-[#111315]">
            Візуалізації у форматах
          </h2>
          <p className="text-xs text-[#6B7078] mt-0.5 font-mono tabular-nums">
            Готово {readyCount} з {campaign.selectedFormats.length} макетів
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#ECECE8] rounded-lg">
          <button
            type="button"
            onClick={() => onFilterChange('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-white text-[#111315] shadow-xs'
                : 'text-[#52565E] hover:text-[#111315]'
            }`}
          >
            Усі ({campaign.selectedFormats.length})
          </button>
          {FORMAT_DEFINITIONS.filter((f) => campaign.selectedFormats.includes(f.id)).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => onFilterChange(f.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeFilter === f.id
                  ? 'bg-white text-[#111315] shadow-xs'
                  : 'text-[#52565E] hover:text-[#111315]'
              }`}
            >
              {f.shortLabel}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {visibleFormats.map((formatId) => (
          <ArtboardCard
            key={`${campaign.id}-${formatId}`}
            formatId={formatId}
            campaign={campaign}
            onRegenerate={onRegenerateFormat}
            onZoom={onZoom}
            isAnyBusy={isAnyBusy}
          />
        ))}
      </div>
    </section>
  );
};
