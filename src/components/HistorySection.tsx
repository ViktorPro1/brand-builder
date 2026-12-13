import React from 'react';
import { Trash2 } from 'lucide-react';
import { CampaignRecord } from '../types';

interface HistorySectionProps {
  campaigns: CampaignRecord[];
  activeCampaignId: string;
  onSelectCampaign: (id: string) => void;
  onDeleteCampaign: (id: string) => void;
}

export const HistorySection: React.FC<HistorySectionProps> = ({
  campaigns,
  activeCampaignId,
  onSelectCampaign,
  onDeleteCampaign,
}) => {
  return (
    <section
      id="history"
      className="pt-8 border-t border-[#E5E5E1] space-y-4"
      aria-labelledby="history-heading"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 id="history-heading" className="text-lg font-semibold tracking-tight text-[#111315]">
            Збережені кампанії
          </h2>
          <p className="text-xs text-[#6B7078] mt-0.5">
            Швидке перемикання між створеними візуальними кампаніями та прикладом студії
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {campaigns.map((item) => {
          const isActive = item.id === activeCampaignId;
          const readyCount = item.selectedFormats.filter(
            (f) => item.assets[f]?.status === 'ready'
          ).length;

          return (
            <div
              key={item.id}
              className={`bg-white border rounded-xl p-4 flex items-center gap-3.5 transition-colors ${
                isActive ? 'border-[#1D4ED8]' : 'border-[#E5E5E1] hover:border-[#C9C9C3]'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectCampaign(item.id)}
                className="flex items-center gap-3.5 flex-1 min-w-0 text-left cursor-pointer"
              >
                <div className="w-14 h-14 rounded-lg overflow-hidden border border-[#E5E5E1] bg-[#F2F2EE] shrink-0 flex items-center justify-center">
                  {item.anchorImageUrl ? (
                    <img
                      src={item.anchorImageUrl}
                      alt={item.productName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xs font-medium text-[#6B7078]">
                      {item.productName.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-[#111315] truncate">
                    {item.productName}
                  </div>
                  <div className="text-xs text-[#6B7078] truncate mt-0.5">
                    {item.headline || item.spec?.suggestedHeadline || 'Без заголовка'}
                  </div>
                  <div className="text-xs text-[#6B7078] font-mono tabular-nums mt-1">
                    {item.isExample ? 'Демо-приклад' : 'Локально'} · {readyCount}/{item.selectedFormats.length}
                  </div>
                </div>
              </button>

              {!item.isExample && (
                <button
                  type="button"
                  onClick={() => onDeleteCampaign(item.id)}
                  aria-label={`Видалити кампанію ${item.productName}`}
                  className="w-9 h-9 inline-flex items-center justify-center text-[#6B7078] hover:text-[#991B1B] hover:bg-[#FEF2F2] rounded-lg transition-colors shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
