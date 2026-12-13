import React, { useRef } from 'react';
import { ImagePlus, RefreshCw, X } from 'lucide-react';
import { FORMAT_DEFINITIONS, PRODUCT_PRESETS, VISUAL_STYLES } from '../constants/formats';
import { FormatId, NanoBananaModel, VisualStyleId } from '../types';

interface BriefPanelProps {
  productName: string;
  onProductNameChange: (v: string) => void;
  productDescription: string;
  onProductDescriptionChange: (v: string) => void;
  headline: string;
  onHeadlineChange: (v: string) => void;
  style: VisualStyleId;
  onStyleChange: (v: VisualStyleId) => void;
  model: NanoBananaModel;
  onModelChange: (v: NanoBananaModel) => void;
  imageSize: '1K' | '2K';
  onImageSizeChange: (v: '1K' | '2K') => void;
  selectedFormats: FormatId[];
  onToggleFormat: (id: FormatId) => void;
  uploadedReferenceUrl: string | null;
  onUploadReference: (dataUrl: string | null) => void;
  isGenerating: boolean;
  generationStage: string | null;
  formError: string | null;
  onGenerate: () => void;
  onApplyPreset: (presetId: string) => void;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

export const BriefPanel: React.FC<BriefPanelProps> = ({
  productName,
  onProductNameChange,
  productDescription,
  onProductDescriptionChange,
  headline,
  onHeadlineChange,
  style,
  onStyleChange,
  model,
  onModelChange,
  imageSize,
  onImageSizeChange,
  selectedFormats,
  onToggleFormat,
  uploadedReferenceUrl,
  onUploadReference,
  isGenerating,
  generationStage,
  formError,
  onGenerate,
  onApplyPreset,
  inputRef,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUploadReference(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <aside className="bg-white border border-[#E5E5E1] rounded-xl p-6 space-y-6">
      <div className="space-y-3 pb-5 border-b border-[#EEEEEC]">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold tracking-tight text-[#111315]">
            Бриф продукту
          </h2>
          <span className="text-xs text-[#6B7078] font-mono tabular-nums">
            Без людей у кадрі
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PRODUCT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              disabled={isGenerating}
              onClick={() => onApplyPreset(preset.id)}
              className="px-2.5 py-1.5 text-xs font-medium text-[#3F434A] bg-[#F4F4F1] hover:bg-[#EAEAE5] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label
            htmlFor="product-name"
            className="block text-sm font-medium text-[#111315] mb-1.5"
          >
            Назва продукту
          </label>
          <input
            ref={inputRef}
            id="product-name"
            type="text"
            value={productName}
            disabled={isGenerating}
            onChange={(e) => onProductNameChange(e.target.value)}
            placeholder="Наприклад: KORA, AURA, MONOLITH"
            className="w-full h-11 px-3.5 text-sm text-[#111315] bg-[#FAFAF8] border border-[#DFDFDA] rounded-lg focus:outline-none focus:border-[#1D4ED8] focus:bg-white transition-colors"
          />
        </div>

        <div>
          <label
            htmlFor="product-description"
            className="block text-sm font-medium text-[#111315] mb-1.5"
          >
            Візуальний опис продукту
          </label>
          <textarea
            id="product-description"
            rows={4}
            value={productDescription}
            disabled={isGenerating}
            onChange={(e) => onProductDescriptionChange(e.target.value)}
            placeholder="Детально опишіть форму, матеріали, кольори, етикетку та конструктивні деталі — це забезпечить точну узгодженість на всіх макетах."
            className="w-full px-3.5 py-2.5 text-sm leading-relaxed text-[#111315] bg-[#FAFAF8] border border-[#DFDFDA] rounded-lg focus:outline-none focus:border-[#1D4ED8] focus:bg-white transition-colors resize-y"
          />
        </div>

        <div>
          <label
            htmlFor="campaign-headline"
            className="block text-sm font-medium text-[#111315] mb-1.5"
          >
            Заголовок кампанії <span className="text-[#6B7078] font-normal">(необов’язково)</span>
          </label>
          <input
            id="campaign-headline"
            type="text"
            value={headline}
            disabled={isGenerating}
            onChange={(e) => onHeadlineChange(e.target.value)}
            placeholder="Наприклад: Тиша чистої форми"
            className="w-full h-11 px-3.5 text-sm text-[#111315] bg-[#FAFAF8] border border-[#DFDFDA] rounded-lg focus:outline-none focus:border-[#1D4ED8] focus:bg-white transition-colors"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-medium text-[#111315]">
              Власне фото-еталон <span className="text-[#6B7078] font-normal">(опційно)</span>
            </span>
            {uploadedReferenceUrl && (
              <button
                type="button"
                disabled={isGenerating}
                onClick={() => onUploadReference(null)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#6B7078] hover:text-[#111315] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Прибрати
              </button>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileSelect}
            className="hidden"
          />
          {uploadedReferenceUrl ? (
            <div className="flex items-center gap-3 p-2.5 bg-[#FAFAF8] border border-[#DFDFDA] rounded-lg">
              <img
                src={uploadedReferenceUrl}
                alt="Завантажений референс продукту"
                referrerPolicy="no-referrer"
                className="w-12 h-12 object-cover rounded border border-[#E5E5E1] shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-[#111315] truncate">
                  Фото-референс завантажено
                </p>
                <p className="text-xs text-[#6B7078]">
                  Усі формати наслідуватимуть цей об’єкт
                </p>
              </div>
              <button
                type="button"
                disabled={isGenerating}
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 py-1.5 text-xs font-medium text-[#111315] border border-[#DFDFDA] bg-white rounded-md hover:bg-[#F4F4F1] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Змінити
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-11 px-3.5 flex items-center justify-center gap-2 text-xs font-medium text-[#3F434A] bg-[#FAFAF8] hover:bg-[#F2F2EE] border border-dashed border-[#D2D2CC] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              <ImagePlus className="w-4 h-4 text-[#6B7078]" />
              <span>Завантажити фото продукту або створити еталон автоматично</span>
            </button>
          )}
        </div>
      </div>

      <div className="space-y-3 pt-4 border-t border-[#EEEEEC]">
        <span className="block text-sm font-medium text-[#111315]">Візуальний напрям</span>
        <div className="grid grid-cols-1 gap-2">
          {VISUAL_STYLES.map((item) => {
            const active = style === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={isGenerating}
                onClick={() => onStyleChange(item.id)}
                className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer disabled:opacity-60 ${
                  active
                    ? 'bg-[#F0F4FF] border-[#1D4ED8] text-[#111315]'
                    : 'bg-[#FAFAF8] border-[#E5E5E1] text-[#3F434A] hover:border-[#C9C9C3]'
                }`}
              >
                <div className="text-sm font-medium">{item.label}</div>
                <div className="text-xs text-[#6B7078] mt-0.5">{item.hint}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3 pt-4 border-t border-[#EEEEEC]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-[#111315]">Модель Nano-Banana</span>
          {model === 'gemini-nano-banana-3' && (
            <div className="flex items-center gap-1 p-0.5 bg-[#F2F2EE] rounded-md">
              {(['1K', '2K'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => onImageSizeChange(sz)}
                  className={`px-2 py-1 text-xs font-mono rounded transition-colors cursor-pointer ${
                    imageSize === sz
                      ? 'bg-white text-[#111315] shadow-xs font-medium'
                      : 'text-[#6B7078] hover:text-[#111315]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 bg-[#F2F2EE] rounded-lg">
          <button
            type="button"
            disabled={isGenerating}
            onClick={() => onModelChange('gemini-3.1-flash-lite-image')}
            className={`h-9 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
              model === 'gemini-3.1-flash-lite-image'
                ? 'bg-white text-[#111315] shadow-xs'
                : 'text-[#52565E] hover:text-[#111315]'
            }`}
          >
            Nano-Banana
          </button>
          <button
            type="button"
            disabled={isGenerating}
            onClick={() => onModelChange('gemini-nano-banana-3')}
            className={`h-9 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
              model === 'gemini-nano-banana-3'
                ? 'bg-white text-[#111315] shadow-xs'
                : 'text-[#52565E] hover:text-[#111315]'
            }`}
          >
            Nano-Banana 3
          </button>
        </div>
      </div>

      <div className="space-y-3 pt-4 border-t border-[#EEEEEC]">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-[#111315]">Формати носіїв</span>
          <span className="text-xs font-mono tabular-nums text-[#6B7078]">
            {selectedFormats.length} з {FORMAT_DEFINITIONS.length}
          </span>
        </div>
        <div className="space-y-2">
          {FORMAT_DEFINITIONS.map((fmt) => {
            const checked = selectedFormats.includes(fmt.id);
            return (
              <button
                key={fmt.id}
                type="button"
                disabled={isGenerating}
                onClick={() => onToggleFormat(fmt.id)}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border text-left transition-colors cursor-pointer disabled:opacity-60 ${
                  checked
                    ? 'bg-white border-[#111315] text-[#111315]'
                    : 'bg-[#FAFAF8] border-[#E5E5E1] text-[#6B7078] hover:border-[#C9C9C3]'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">{fmt.label}</div>
                  <div className="text-xs text-[#6B7078] font-mono tabular-nums">
                    {fmt.dimensionsLabel}
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className={`w-5 h-5 rounded flex items-center justify-center border text-xs shrink-0 ${
                    checked
                      ? 'bg-[#111315] border-[#111315] text-white'
                      : 'bg-white border-[#D2D2CC] text-transparent'
                  }`}
                >
                  ✓
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {formError && (
        <div
          role="alert"
          className="p-3.5 text-xs leading-relaxed text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg"
        >
          {formError}
        </div>
      )}

      <div className="pt-2">
        <button
          type="button"
          disabled={isGenerating}
          onClick={onGenerate}
          className="w-full h-12 px-5 flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:bg-[#93A8E8] rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
        >
          {isGenerating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>{generationStage || 'Генерація кампанії...'}</span>
            </>
          ) : (
            <span>Створити візуалізації</span>
          )}
        </button>
      </div>
    </aside>
  );
};
