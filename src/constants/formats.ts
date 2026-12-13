import { CampaignRecord, FormatDefinition, FormatId, VisualStyleId } from '../types';

export const FORMAT_DEFINITIONS: FormatDefinition[] = [
  {
    id: 'billboard',
    label: 'Зовнішній білборд',
    shortLabel: 'Білборд',
    aspectRatio: '16:9',
    aspectClass: 'aspect-video',
    dimensionsLabel: '16:9 · 1920×1080',
    description: 'Архітектурний носій на магістралі або фасаді у сутінковому освітленні без людей.',
  },
  {
    id: 'newspaper',
    label: 'Газетна шпальта',
    shortLabel: 'Газета',
    aspectRatio: '3:4',
    aspectClass: 'aspect-[3/4]',
    dimensionsLabel: '3:4 · Широкоформат',
    description: 'Друкована реклама на фактурному газетному папері у студійній розкладці.',
  },
  {
    id: 'social',
    label: 'Публікація в соцмережах',
    shortLabel: 'Соцмережі',
    aspectRatio: '1:1',
    aspectClass: 'aspect-square',
    dimensionsLabel: '1:1 · Стрічка',
    description: 'Предметна студійна композиція для стрічки бренду з геометричними тінями.',
  },
  {
    id: 'magazine',
    label: 'Журнальний розворот',
    shortLabel: 'Журнал',
    aspectRatio: '4:3',
    aspectClass: 'aspect-[4/3]',
    dimensionsLabel: '4:3 · Глянець',
    description: 'Преміальний розворот арт-журналу на кам’яній поверхні без моделей.',
  },
  {
    id: 'citylight',
    label: 'Вуличний сітілайт',
    shortLabel: 'Сітілайт',
    aspectRatio: '9:16',
    aspectClass: 'aspect-[9/16]',
    dimensionsLabel: '9:16 · Вертикаль',
    description: 'Підсвічена скляна вітрина на порожній бетонній площі у вечірній час.',
  },
];

export const FORMAT_MAP: Record<FormatId, FormatDefinition> = FORMAT_DEFINITIONS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<FormatId, FormatDefinition>
);

export const VISUAL_STYLES: Array<{
  id: VisualStyleId;
  label: string;
  hint: string;
}> = [
  {
    id: 'minimal_luxury',
    label: 'Мінімалістичний люкс',
    hint: 'Травертин, м’яке студійне світло, спокійні тіні',
  },
  {
    id: 'architectural_industrial',
    label: 'Архітектурний індастріал',
    hint: 'Бетон, анодований метал, контрастне контурне світло',
  },
  {
    id: 'organic_botanical',
    label: 'Природна фактура',
    hint: 'Необроблений камінь, дерево, тепле денне світло',
  },
  {
    id: 'bold_editorial',
    label: 'Швейцарський едиторіал',
    hint: 'Чітка геометрія, чисті кольорові блоки, графіка',
  },
];

export interface ProductPreset {
  id: string;
  label: string;
  productName: string;
  productDescription: string;
  headline: string;
  style: VisualStyleId;
}

export const PRODUCT_PRESETS: ProductPreset[] = [
  {
    id: 'kora',
    label: 'Термофляга KORA',
    productName: 'KORA',
    productDescription:
      'Циліндрична термофляга з матового обсидіаново-чорного металу з тонкими вертикальними ребрами, широким кільцем із брашованої міді під кришкою та пласкою мідною кришкою зверху.',
    headline: 'Тиша чистої форми',
    style: 'minimal_luxury',
  },
  {
    id: 'verre',
    label: 'Парфум VERRE 04',
    productName: 'VERRE 04',
    productDescription:
      'Масивний прямокутний скляний флакон парфумів димчасто-бурштинового відтінку з важким трапецієподібним ковпачком із темного горіха та мінімалістичною кремовою паперовою етикеткою з чорним шрифтом VERRE 04.',
    headline: 'Екстракт сухого кедра',
    style: 'organic_botanical',
  },
  {
    id: 'monolith',
    label: 'Акустика MONOLITH',
    productName: 'MONOLITH',
    productDescription:
      'Бездротова настільна колонка у формі заокругленого вертикального моноліту з перфорованого графітового алюмінію, тонкою матовою латунною панеллю регулювання зверху та тканинною решіткою кольору теплого сланцю.',
    headline: 'Точність звукового простору',
    style: 'architectural_industrial',
  },
];

export const DEFAULT_EXAMPLE_CAMPAIGN: CampaignRecord = {
  id: 'example-kora-campaign',
  productName: 'KORA',
  productDescription:
    'Циліндрична термофляга з матового обсидіаново-чорного металу з тонкими вертикальними ребрами, широким кільцем із брашованої міді під кришкою та пласкою мідною кришкою.',
  headline: 'Тиша чистої форми',
  style: 'minimal_luxury',
  model: 'gemini-3.1-flash-lite-image',
  imageSize: '1K',
  selectedFormats: ['billboard', 'newspaper', 'social'],
  spec: {
    productSummary:
      'Архітектурна термофляга преміального сегмента у поєднанні матового чорного алюмінію та брашованої міді.',
    canonicalPrompt:
      'Sleek matte obsidian black cylindrical thermal flask with subtle vertical fluted ribs, a brushed copper collar ring, and flat brushed copper cap.',
    consistencyLock:
      'Matte obsidian black fluted cylindrical body, brushed copper neck collar ring, matching black-and-copper cap, minimalist embossed wordmark near base.',
    suggestedHeadline: 'Тиша чистої форми',
    materials: ['Матовий обсидіан', 'Брашована мідь', 'Рельєфні грані'],
    palette: [
      { hex: '#18181B', name: 'Обсидіан' },
      { hex: '#B4744F', name: 'Брашована мідь' },
      { hex: '#E6E2DA', name: 'Вапняк' },
      { hex: '#64748B', name: 'Сланцевий сірий' },
    ],
  },
  anchorImageUrl: '/src/assets/images/showcase_anchor_1797147840128.jpg',
  anchorIsUploaded: false,
  assets: {
    billboard: {
      formatId: 'billboard',
      status: 'ready',
      imageUrl: '/src/assets/images/showcase_billboard_1797147840920.jpg',
      updatedAt: 1797147840920,
    },
    newspaper: {
      formatId: 'newspaper',
      status: 'ready',
      imageUrl: '/src/assets/images/showcase_newspaper_1797147842147.jpg',
      updatedAt: 1797147842147,
    },
    social: {
      formatId: 'social',
      status: 'ready',
      imageUrl: '/src/assets/images/showcase_social_1797147843228.jpg',
      updatedAt: 1797147843228,
    },
    magazine: {
      formatId: 'magazine',
      status: 'idle',
    },
    citylight: {
      formatId: 'citylight',
      status: 'idle',
    },
  },
  createdAt: 1797147840128,
  isExample: true,
};
