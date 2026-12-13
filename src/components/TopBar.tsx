import React from 'react';

interface TopBarProps {
  onNewCampaign: () => void;
  historyCount: number;
}

export const TopBar: React.FC<TopBarProps> = ({ onNewCampaign, historyCount }) => {
  return (
    <header className="sticky top-0 z-30 bg-[#F7F7F5]/95 backdrop-blur-sm border-b border-[#E5E5E1]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
        <a
          href="#studio"
          className="text-lg font-bold tracking-tight text-[#111315] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
        >
          Brand Builder
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#52565E]">
          <a
            href="#studio"
            className="hover:text-[#111315] transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-4"
          >
            Студія
          </a>
          <a
            href="#anchor"
            className="hover:text-[#111315] transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-4"
          >
            Еталон
          </a>
          <a
            href="#formats"
            className="hover:text-[#111315] transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-4"
          >
            Формати
          </a>
          <a
            href="#history"
            className="hover:text-[#111315] transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-4"
          >
            Кампанії ({historyCount})
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onNewCampaign}
            className="px-4 py-2 text-sm font-medium text-white bg-[#111315] rounded-lg hover:bg-[#272A2E] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            Нова кампанія
          </button>
        </div>
      </div>
    </header>
  );
};
