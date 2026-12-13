export type FormatId = 'billboard' | 'newspaper' | 'social' | 'magazine' | 'citylight';

export type NanoBananaModel = 'gemini-3.1-flash-lite-image' | 'gemini-nano-banana-3';

export type VisualStyleId =
  | 'minimal_luxury'
  | 'architectural_industrial'
  | 'organic_botanical'
  | 'bold_editorial';

export interface ColorSwatch {
  hex: string;
  name: string;
}

export interface VisualSpec {
  productSummary: string;
  canonicalPrompt: string;
  consistencyLock: string;
  suggestedHeadline: string;
  materials: string[];
  palette: ColorSwatch[];
}

export interface FormatDefinition {
  id: FormatId;
  label: string;
  shortLabel: string;
  aspectRatio: '16:9' | '3:4' | '1:1' | '4:3' | '9:16';
  aspectClass: string;
  dimensionsLabel: string;
  description: string;
}

export interface GeneratedFormatAsset {
  formatId: FormatId;
  status: 'idle' | 'loading' | 'ready' | 'error';
  imageUrl?: string;
  error?: string;
  requiresPaidKey?: boolean;
  customNote?: string;
  updatedAt?: number;
}

export interface CampaignRecord {
  id: string;
  productName: string;
  productDescription: string;
  headline: string;
  style: VisualStyleId;
  model: NanoBananaModel;
  imageSize: '1K' | '2K';
  selectedFormats: FormatId[];
  spec: VisualSpec | null;
  anchorImageUrl: string | null;
  anchorIsUploaded: boolean;
  assets: Record<FormatId, GeneratedFormatAsset>;
  createdAt: number;
  isExample?: boolean;
}
