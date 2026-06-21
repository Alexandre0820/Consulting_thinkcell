'use client';

import { ChartType, Theme } from '@/types';
import { themes } from '@/lib/themes';
import { getChartTypeLabel } from '@/lib/chartRecommend';

interface ChartControlsProps {
  selectedType: ChartType;
  selectedTheme: Theme;
  onTypeChange: (type: ChartType) => void;
  onThemeChange: (theme: Theme) => void;
  title: string;
  subtitle: string;
  onTitleChange: (title: string) => void;
  onSubtitleChange: (subtitle: string) => void;
}

const chartTypes: ChartType[] = ['line', 'bar', 'pie', 'stacked', 'waterfall', 'bubble', 'mekko'];

export default function ChartControls({
  selectedType,
  selectedTheme,
  onTypeChange,
  onThemeChange,
  title,
  subtitle,
  onTitleChange,
  onSubtitleChange,
}: ChartControlsProps) {
  return (
    <div className="space-y-5">
      {/* Title */}
      <div>
        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">
          Chart Title
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#00A8F3]/30 focus:border-[#00A8F3] transition-all"
          placeholder="Enter chart title..."
        />
      </div>

      {/* Subtitle */}
      <div>
        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">
          Subtitle
        </label>
        <input
          type="text"
          value={subtitle}
          onChange={(e) => onSubtitleChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#00A8F3]/30 focus:border-[#00A8F3] transition-all"
          placeholder="Enter subtitle..."
        />
      </div>

      {/* Chart Type */}
      <div>
        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
          Chart Type
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {chartTypes.map((type) => (
            <button
              key={type}
              onClick={() => onTypeChange(type)}
              className={`
                px-2.5 py-2 text-[11px] font-semibold rounded-lg transition-all text-left
                ${selectedType === type
                  ? 'bg-[#0B1F33] text-white shadow-sm'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-100'
                }
              `}
            >
              {getChartTypeLabel(type)}
            </button>
          ))}
        </div>
      </div>

      {/* Theme */}
      <div>
        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
          Theme
        </label>
        <div className="space-y-1">
          {themes.map((t) => (
            <button
              key={t.id}
              onClick={() => onThemeChange(t)}
              className={`
                w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left transition-all
                ${selectedTheme.id === t.id
                  ? 'bg-gray-100 border-2 border-gray-300'
                  : 'border border-transparent hover:bg-gray-50'
                }
              `}
            >
              <div className="flex gap-0.5">
                {t.series.slice(0, 3).map((c, i) => (
                  <div
                    key={i}
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-gray-700 truncate">{t.name}</div>
                {t.firm && (
                  <div className="text-[9px] text-gray-400 truncate">{t.firm}</div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
