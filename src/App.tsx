import { useCallback, useEffect, useRef, useState } from 'react';
import { AnchorCard } from './components/AnchorCard';
import { ArtboardGrid } from './components/ArtboardGrid';
import { BriefPanel } from './components/BriefPanel';
import { HistorySection } from './components/HistorySection';
import { LightboxModal } from './components/LightboxModal';
import { TopBar } from './components/TopBar';
import {
  DEFAULT_EXAMPLE_CAMPAIGN,
  PRODUCT_PRESETS,
} from './constants/formats';
import {
  CampaignRecord,
  FormatId,
  GeneratedFormatAsset,
  NanoBananaModel,
  VisualSpec,
  VisualStyleId,
} from './types';

const STORAGE_KEY = 'brand_builder_campaigns_v1';

function createEmptyAssets(): Record<FormatId, GeneratedFormatAsset> {
  return {
    billboard: { formatId: 'billboard', status: 'idle' },
    newspaper: { formatId: 'newspaper', status: 'idle' },
    social: { formatId: 'social', status: 'idle' },
    magazine: { formatId: 'magazine', status: 'idle' },
    citylight: { formatId: 'citylight', status: 'idle' },
  };
}

function loadSavedCampaigns(): CampaignRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [DEFAULT_EXAMPLE_CAMPAIGN];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [DEFAULT_EXAMPLE_CAMPAIGN];
    const userCampaigns = parsed.filter(
      (item): item is CampaignRecord => Boolean(item && item.id && !item.isExample)
    );
    return [...userCampaigns, DEFAULT_EXAMPLE_CAMPAIGN];
  } catch {
    return [DEFAULT_EXAMPLE_CAMPAIGN];
  }
}

function persistCampaigns(campaigns: CampaignRecord[]) {
  const userOnly = campaigns.filter((c) => !c.isExample).slice(0, 4);
  for (let limit = userOnly.length; limit >= 0; limit--) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userOnly.slice(0, limit)));
      return;
    } catch {
      // QuotaExceededError: drop oldest campaign and retry
    }
  }
}

async function resolveImageAsDataUrl(urlOrDataUrl: string): Promise<string> {
  if (urlOrDataUrl.startsWith('data:image/')) {
    return urlOrDataUrl;
  }
  const response = await fetch(urlOrDataUrl);
  if (!response.ok) {
    throw new Error('Не вдалося завантажити еталонне зображення.');
  }
  const blob = await response.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Помилка читання зображення.'));
      }
    };
    reader.onerror = () => reject(new Error('Помилка читання зображення.'));
    reader.readAsDataURL(blob);
  });
}

export default function App() {
  const [campaigns, setCampaigns] = useState<CampaignRecord[]>(() => loadSavedCampaigns());
  const [activeCampaignId, setActiveCampaignId] = useState<string>(() => {
    const initial = loadSavedCampaigns();
    return initial[0]?.id ?? DEFAULT_EXAMPLE_CAMPAIGN.id;
  });

  const activeCampaign =
    campaigns.find((c) => c.id === activeCampaignId) ?? DEFAULT_EXAMPLE_CAMPAIGN;

  // Brief form state
  const [productName, setProductName] = useState<string>(activeCampaign.productName);
  const [productDescription, setProductDescription] = useState<string>(
    activeCampaign.productDescription
  );
  const [headline, setHeadline] = useState<string>(activeCampaign.headline);
  const [style, setStyle] = useState<VisualStyleId>(activeCampaign.style);
  const [model, setModel] = useState<NanoBananaModel>(activeCampaign.model);
  const [imageSize, setImageSize] = useState<'1K' | '2K'>(activeCampaign.imageSize);
  const [selectedFormats, setSelectedFormats] = useState<FormatId[]>(
    activeCampaign.selectedFormats
  );
  const [uploadedReferenceUrl, setUploadedReferenceUrl] = useState<string | null>(null);

  const [activeFilter, setActiveFilter] = useState<FormatId | 'all'>('all');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStage, setGenerationStage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{ imageUrl: string; title: string } | null>(null);

  const productNameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    persistCampaigns(campaigns);
  }, [campaigns]);

  const updateCampaignById = useCallback(
    (id: string, updater: (prev: CampaignRecord) => CampaignRecord) => {
      setCampaigns((prev) => prev.map((c) => (c.id === id ? updater(c) : c)));
    },
    []
  );

  const handleSelectCampaign = (id: string) => {
    const found = campaigns.find((c) => c.id === id);
    if (!found) return;
    setActiveCampaignId(id);
    setProductName(found.productName);
    setProductDescription(found.productDescription);
    setHeadline(found.headline);
    setStyle(found.style);
    setModel(found.model);
    setImageSize(found.imageSize);
    setSelectedFormats(found.selectedFormats);
    setUploadedReferenceUrl(found.anchorIsUploaded ? found.anchorImageUrl : null);
    setActiveFilter('all');
    setFormError(null);
  };

  const handleDeleteCampaign = (id: string) => {
    setCampaigns((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (activeCampaignId === id && next[0]) {
        const fallback = next[0];
        setActiveCampaignId(fallback.id);
        setProductName(fallback.productName);
        setProductDescription(fallback.productDescription);
        setHeadline(fallback.headline);
        setStyle(fallback.style);
        setModel(fallback.model);
        setImageSize(fallback.imageSize);
        setSelectedFormats(fallback.selectedFormats);
        setUploadedReferenceUrl(fallback.anchorIsUploaded ? fallback.anchorImageUrl : null);
      }
      return next;
    });
  };

  const handleNewCampaign = () => {
    setProductName('');
    setProductDescription('');
    setHeadline('');
    setStyle('minimal_luxury');
    setSelectedFormats(['billboard', 'newspaper', 'social']);
    setUploadedReferenceUrl(null);
    setFormError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => productNameInputRef.current?.focus(), 200);
  };

  const handleApplyPreset = (presetId: string) => {
    const preset = PRODUCT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setProductName(preset.productName);
    setProductDescription(preset.productDescription);
    setHeadline(preset.headline);
    setStyle(preset.style);
    setUploadedReferenceUrl(null);
    setFormError(null);
  };

  const handleToggleFormat = (id: FormatId) => {
    setSelectedFormats((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== id);
      }
      return [...prev, id];
    });
  };

  const generateSingleFormat = useCallback(
    async (
      campaignSnapshot: {
        id: string;
        productName: string;
        headline: string;
        style: VisualStyleId;
        model: NanoBananaModel;
        imageSize: '1K' | '2K';
        consistencyLock: string;
        anchorImageDataUrl: string;
      },
      formatId: FormatId,
      customNote?: string
    ) => {
      updateCampaignById(campaignSnapshot.id, (prev) => ({
        ...prev,
        assets: {
          ...prev.assets,
          [formatId]: {
            formatId,
            status: 'loading',
            customNote,
          },
        },
      }));

      try {
        const res = await fetch('/api/brand/visualize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            formatId,
            productName: campaignSnapshot.productName,
            headline: campaignSnapshot.headline,
            style: campaignSnapshot.style,
            consistencyLock: campaignSnapshot.consistencyLock,
            anchorImageDataUrl: campaignSnapshot.anchorImageDataUrl,
            model: campaignSnapshot.model,
            imageSize: campaignSnapshot.imageSize,
            customNote,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          updateCampaignById(campaignSnapshot.id, (prev) => ({
            ...prev,
            assets: {
              ...prev.assets,
              [formatId]: {
                formatId,
                status: 'error',
                error: data.error || 'Не вдалося згенерувати формат.',
                requiresPaidKey: Boolean(data.requiresPaidKey),
                customNote,
              },
            },
          }));
          return;
        }

        updateCampaignById(campaignSnapshot.id, (prev) => ({
          ...prev,
          assets: {
            ...prev.assets,
            [formatId]: {
              formatId,
              status: 'ready',
              imageUrl: data.imageUrl,
              customNote,
              updatedAt: Date.now(),
            },
          },
        }));
      } catch (err) {
        updateCampaignById(campaignSnapshot.id, (prev) => ({
          ...prev,
          assets: {
            ...prev.assets,
            [formatId]: {
              formatId,
              status: 'error',
              error: err instanceof Error ? err.message : 'Мережева помилка під час генерації.',
              customNote,
            },
          },
        }));
      }
    },
    [updateCampaignById]
  );

  const handleGenerateCampaign = async () => {
    setFormError(null);
    if (!productName.trim()) {
      setFormError('Вкажіть назву продукту.');
      return;
    }
    if (!productDescription.trim()) {
      setFormError('Опишіть продукт, його форму, матеріали та кольори.');
      return;
    }

    setIsGenerating(true);
    setGenerationStage('1/3 · Аналіз візуальної ДНК...');

    try {
      const analyzeRes = await fetch('/api/brand/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: productName.trim(),
          productDescription: productDescription.trim(),
          headline: headline.trim(),
          style,
          referenceImageDataUrl: uploadedReferenceUrl ?? undefined,
        }),
      });

      const analyzeData = await analyzeRes.json();
      if (!analyzeRes.ok) {
        setFormError(analyzeData.error || 'Не вдалося проаналізувати опис продукту.');
        setIsGenerating(false);
        setGenerationStage(null);
        return;
      }

      const spec = analyzeData.spec as VisualSpec;
      const effectiveHeadline = headline.trim() || spec.suggestedHeadline || '';

      setGenerationStage('2/3 · Створення еталона (Nano-Banana)...');

      let anchorImageUrl = uploadedReferenceUrl;
      if (!anchorImageUrl) {
        const anchorRes = await fetch('/api/brand/anchor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            canonicalPrompt: spec.canonicalPrompt,
            productName: productName.trim(),
            style,
            model,
            imageSize,
          }),
        });
        const anchorData = await anchorRes.json();
        if (!anchorRes.ok) {
          setFormError(anchorData.error || 'Не вдалося згенерувати еталон продукту.');
          setIsGenerating(false);
          setGenerationStage(null);
          return;
        }
        anchorImageUrl = anchorData.imageUrl;
      }

      if (!anchorImageUrl) {
        setFormError('Еталонне зображення недоступне.');
        setIsGenerating(false);
        setGenerationStage(null);
        return;
      }

      const newCampaignId = `campaign-${Date.now()}`;
      const assets = createEmptyAssets();
      for (const fmt of selectedFormats) {
        assets[fmt] = { formatId: fmt, status: 'loading' };
      }

      const newCampaign: CampaignRecord = {
        id: newCampaignId,
        productName: productName.trim(),
        productDescription: productDescription.trim(),
        headline: effectiveHeadline,
        style,
        model,
        imageSize,
        selectedFormats: [...selectedFormats],
        spec,
        anchorImageUrl,
        anchorIsUploaded: Boolean(uploadedReferenceUrl),
        assets,
        createdAt: Date.now(),
        isExample: false,
      };

      setCampaigns((prev) => [newCampaign, ...prev]);
      setActiveCampaignId(newCampaignId);
      setActiveFilter('all');
      if (!headline.trim() && effectiveHeadline) {
        setHeadline(effectiveHeadline);
      }

      setGenerationStage(`3/3 · Візуалізація форматів (0/${selectedFormats.length})...`);

      let completed = 0;
      await Promise.all(
        selectedFormats.map(async (fmtId) => {
          await generateSingleFormat(
            {
              id: newCampaignId,
              productName: newCampaign.productName,
              headline: effectiveHeadline,
              style,
              model,
              imageSize,
              consistencyLock: spec.consistencyLock || spec.canonicalPrompt,
              anchorImageDataUrl: anchorImageUrl!,
            },
            fmtId
          );
          completed += 1;
          setGenerationStage(`3/3 · Візуалізація форматів (${completed}/${selectedFormats.length})...`);
        })
      );
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Виникла помилка під час створення кампанії.'
      );
    } finally {
      setIsGenerating(false);
      setGenerationStage(null);
    }
  };

  const handleRegenerateAnchor = async () => {
    if (!activeCampaign.spec) return;
    setIsGenerating(true);
    setGenerationStage('Оновлення еталона...');
    setFormError(null);

    try {
      const refDataUrl = uploadedReferenceUrl
        ? uploadedReferenceUrl
        : activeCampaign.anchorImageUrl
        ? await resolveImageAsDataUrl(activeCampaign.anchorImageUrl)
        : undefined;

      const anchorRes = await fetch('/api/brand/anchor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          canonicalPrompt: activeCampaign.spec.canonicalPrompt,
          productName: activeCampaign.productName,
          style: activeCampaign.style,
          model: activeCampaign.model,
          imageSize: activeCampaign.imageSize,
          referenceImageDataUrl: refDataUrl,
        }),
      });
      const anchorData = await anchorRes.json();
      if (!anchorRes.ok) {
        setFormError(anchorData.error || 'Не вдалося оновити еталон.');
        return;
      }

      updateCampaignById(activeCampaign.id, (prev) => ({
        ...prev,
        anchorImageUrl: anchorData.imageUrl,
        anchorIsUploaded: false,
      }));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Помилка оновлення еталона.');
    } finally {
      setIsGenerating(false);
      setGenerationStage(null);
    }
  };

  const handleRegenerateSingleFormat = async (formatId: FormatId, customNote?: string) => {
    if (!activeCampaign.anchorImageUrl) {
      setFormError('Спочатку створіть або завантажте еталон продукту.');
      return;
    }

    try {
      const anchorDataUrl = await resolveImageAsDataUrl(activeCampaign.anchorImageUrl);
      await generateSingleFormat(
        {
          id: activeCampaign.id,
          productName: activeCampaign.productName,
          headline: activeCampaign.headline,
          style: activeCampaign.style,
          model: activeCampaign.model,
          imageSize: activeCampaign.imageSize,
          consistencyLock:
            activeCampaign.spec?.consistencyLock || activeCampaign.productDescription,
          anchorImageDataUrl: anchorDataUrl,
        },
        formatId,
        customNote
      );
    } catch (err) {
      updateCampaignById(activeCampaign.id, (prev) => ({
        ...prev,
        assets: {
          ...prev.assets,
          [formatId]: {
            formatId,
            status: 'error',
            error: err instanceof Error ? err.message : 'Помилка підготовки еталона.',
          },
        },
      }));
    }
  };

  const isAnyFormatLoading = Object.values(activeCampaign.assets).some(
    (a) => a.status === 'loading'
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#111315]">
      <TopBar onNewCampaign={handleNewCampaign} historyCount={campaigns.length} />

      <main id="studio" className="flex-1 max-w-[1440px] w-full mx-auto px-6 lg:px-10 py-8 space-y-10">
        <section className="max-w-3xl space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-medium text-[#52565E]">
            <span>Продуктова візуалізація</span>
            <span aria-hidden="true">·</span>
            <span>Nano-Banana</span>
            <span aria-hidden="true">·</span>
            <span>Без людей на зображеннях</span>
          </div>
          <h1 className="text-[clamp(2rem,3.5vw,3rem)] font-bold tracking-tight leading-[1.12] text-[#111315]">
            Єдиний образ продукту для всіх рекламних носіїв
          </h1>
          <p className="text-base leading-relaxed text-[#52565E] max-w-2xl">
            Опишіть ваш продукт або додайте фото-зразок. Студія зафіксує його форму, матеріали та кольори в еталонному зображенні й перенесе його без спотворень на білборди, газетні шпальти та пости для соцмереж.
          </p>
        </section>

        <div className="grid grid-cols-1 xl:grid-cols-[400px_1fr] gap-8 items-start">
          <BriefPanel
            productName={productName}
            onProductNameChange={setProductName}
            productDescription={productDescription}
            onProductDescriptionChange={setProductDescription}
            headline={headline}
            onHeadlineChange={setHeadline}
            style={style}
            onStyleChange={setStyle}
            model={model}
            onModelChange={setModel}
            imageSize={imageSize}
            onImageSizeChange={setImageSize}
            selectedFormats={selectedFormats}
            onToggleFormat={handleToggleFormat}
            uploadedReferenceUrl={uploadedReferenceUrl}
            onUploadReference={setUploadedReferenceUrl}
            isGenerating={isGenerating}
            generationStage={generationStage}
            formError={formError}
            onGenerate={handleGenerateCampaign}
            onApplyPreset={handleApplyPreset}
            inputRef={productNameInputRef}
          />

          <div className="space-y-8 min-w-0">
            <AnchorCard
              campaign={activeCampaign}
              isBusy={isGenerating || isAnyFormatLoading}
              onRegenerateAnchor={handleRegenerateAnchor}
              onZoom={(imageUrl, title) => setLightbox({ imageUrl, title })}
            />

            <ArtboardGrid
              campaign={activeCampaign}
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              onRegenerateFormat={handleRegenerateSingleFormat}
              onZoom={(imageUrl, title) => setLightbox({ imageUrl, title })}
              isAnyBusy={isGenerating}
            />

            <HistorySection
              campaigns={campaigns}
              activeCampaignId={activeCampaign.id}
              onSelectCampaign={handleSelectCampaign}
              onDeleteCampaign={handleDeleteCampaign}
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-[#E5E5E1] bg-white">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#6B7078]">
          <span>Brand Builder · Студія візуальної узгодженості</span>
          <span>Усі зображення генеруються моделлю Nano-Banana без людей у кадрі</span>
        </div>
      </footer>

      <LightboxModal
        imageUrl={lightbox?.imageUrl ?? null}
        title={lightbox?.title ?? ''}
        onClose={() => setLightbox(null)}
      />
    </div>
  );
}
