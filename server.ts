import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

type FormatId = 'billboard' | 'newspaper' | 'social' | 'magazine' | 'citylight';
type NanoBananaModel = 'gemini-3.1-flash-lite-image' | 'gemini-nano-banana-3';
type VisualStyleId =
  | 'minimal_luxury'
  | 'architectural_industrial'
  | 'organic_botanical'
  | 'bold_editorial';

const ALLOWED_MODELS = new Set<string>([
  'gemini-3.1-flash-lite-image',
  'gemini-nano-banana-3',
]);

const FORMAT_CONFIG: Record<
  FormatId,
  {
    aspectRatio: '16:9' | '3:4' | '1:1' | '4:3' | '9:16';
    buildPrompt: (params: {
      productName: string;
      headline: string;
      styleDesc: string;
      consistencyLock: string;
      customNote?: string;
    }) => string;
  }
> = {
  billboard: {
    aspectRatio: '16:9',
    buildPrompt: ({ productName, headline, styleDesc, consistencyLock, customNote }) =>
      [
        `Wide-angle architectural photograph of a monumental modern outdoor roadside/urban billboard at twilight displaying a high-impact commercial advertisement for "${productName}".`,
        `The billboard artwork MUST prominently feature the EXACT product shown in the attached reference image, preserving 100% identical geometry, proportions, surface finish, colors, hardware details, and label placement: ${consistencyLock}.`,
        `Include crisp, minimal outdoor campaign typography on the billboard reading "${productName}"${headline ? ` and "${headline}"` : ''}.`,
        `Set in an empty, sleek concrete architectural avenue with glass buildings and moody blue-hour sky. Art direction: ${styleDesc}.`,
        customNote ? `Additional adjustment: ${customNote}.` : '',
        `CRITICAL MANDATORY CONSTRAINT: ZERO people, ZERO pedestrians, ZERO drivers, ZERO crowds, ZERO hands, ZERO faces, ZERO human silhouettes anywhere in the scene or on the billboard.`,
      ]
        .filter(Boolean)
        .join(' '),
  },
  newspaper: {
    aspectRatio: '3:4',
    buildPrompt: ({ productName, headline, styleDesc, consistencyLock, customNote }) =>
      [
        `Overhead flat-lay studio photograph of an open classic broadsheet newspaper lying flat on a honed dark slate architectural desk, showcasing a full-page print advertisement for "${productName}".`,
        `The printed newspaper ad MUST depict the EXACT product from the attached reference image with 100% visual consistency in silhouette, colors, materials, and branding: ${consistencyLock}.`,
        `Authentic uncoated newsprint paper grain, subtle ink halftone print texture, crisp editorial layout with bold serif headline "${productName}"${headline ? ` — "${headline}"` : ''} and clean columns of printed ad copy.`,
        `Soft directional natural window light casting gentle shadows across the paper fold. Art direction: ${styleDesc}.`,
        customNote ? `Additional adjustment: ${customNote}.` : '',
        `CRITICAL MANDATORY CONSTRAINT: ZERO people, ZERO hands, ZERO fingers, ZERO faces, ZERO human silhouettes anywhere in the photograph or printed inside the newspaper.`,
      ]
        .filter(Boolean)
        .join(' '),
  },
  social: {
    aspectRatio: '1:1',
    buildPrompt: ({ productName, headline, styleDesc, consistencyLock, customNote }) =>
      [
        `Square commercial still-life photograph curated for a premium social media brand post featuring "${productName}".`,
        `The hero object MUST be the EXACT product shown in the attached reference image, maintaining 100% identical proportions, colors, surface textures, cap/collar details, and label design: ${consistencyLock}.`,
        `Placed on an architectural stone, brushed metal, or travertine plinth with sculptural geometric props and crisp directional sunlight shadows. Subtle clean minimalist aesthetic suitable for an Instagram brand feed${headline ? ` evoking "${headline}"` : ''}. Art direction: ${styleDesc}.`,
        customNote ? `Additional adjustment: ${customNote}.` : '',
        `CRITICAL MANDATORY CONSTRAINT: ZERO people, ZERO hands, ZERO models, ZERO faces, ZERO body parts anywhere in the frame.`,
      ]
        .filter(Boolean)
        .join(' '),
  },
  magazine: {
    aspectRatio: '4:3',
    buildPrompt: ({ productName, headline, styleDesc, consistencyLock, customNote }) =>
      [
        `Overhead angled editorial photograph of a thick luxury design magazine lying open to a full-bleed double-page print spread advertisement on a pale limestone table, featuring "${productName}".`,
        `The magazine page advertisement MUST display the EXACT product from the attached reference image with 100% visual fidelity in shape, colors, materials, and markings: ${consistencyLock}.`,
        `Crisp glossy paper sheen, refined layout with bold editorial title "${productName}"${headline ? ` and subtitle "${headline}"` : ''}. Soft gallery lighting. Art direction: ${styleDesc}.`,
        customNote ? `Additional adjustment: ${customNote}.` : '',
        `CRITICAL MANDATORY CONSTRAINT: ZERO people, ZERO hands, ZERO readers, ZERO faces, ZERO human silhouettes anywhere in the scene or printed on the pages.`,
      ]
        .filter(Boolean)
        .join(' '),
  },
  citylight: {
    aspectRatio: '9:16',
    buildPrompt: ({ productName, headline, styleDesc, consistencyLock, customNote }) =>
      [
        `Vertical architectural photograph of an illuminated modern street-level glass citylight poster kiosk standing on a clean empty minimalist concrete plaza at dusk, featuring a vertical campaign poster for "${productName}".`,
        `The illuminated poster MUST show the EXACT product from the attached reference image with 100% identical shape, colors, finish, and details: ${consistencyLock}.`,
        `Crisp vertical poster typography reading "${productName}"${headline ? ` — "${headline}"` : ''}, subtle realistic glass reflections and warm evening architectural ambient lighting. Art direction: ${styleDesc}.`,
        customNote ? `Additional adjustment: ${customNote}.` : '',
        `CRITICAL MANDATORY CONSTRAINT: ZERO people, ZERO pedestrians, ZERO reflections of people, ZERO faces, ZERO silhouettes anywhere in the plaza or poster.`,
      ]
        .filter(Boolean)
        .join(' '),
  },
};

const STYLE_DIRECTIONS: Record<VisualStyleId, string> = {
  minimal_luxury:
    'Minimalist luxury design studio, pale limestone and travertine surfaces, soft architectural shadows, refined neutral palette, crisp editorial composition.',
  architectural_industrial:
    'Architectural brutalism and industrial precision, raw concrete, anodized metal, dramatic directional rim light, high-contrast neutral tones.',
  organic_botanical:
    'Warm natural craftsmanship, unpolished stone, raw wood, muted earthy daylight, soft organic shadow patterns from foliage silhouettes without any people.',
  bold_editorial:
    'High-contrast contemporary Swiss graphic design studio, crisp studio color blocking, razor-sharp geometric lighting, bold editorial contrast.',
};

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'Ключ GEMINI_API_KEY не налаштовано. Додайте або оберіть ключ у Settings > Secrets.'
    ) as Error & { statusCode?: number; code?: string };
    err.statusCode = 401;
    err.code = 'MISSING_API_KEY';
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function parseDataUrl(dataUrl: string): { mimeType: string; data: string } | null {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl.trim());
  if (!match) return null;
  return { mimeType: match[1], data: match[2] };
}

function extractImageDataUrl(response: unknown): string | null {
  const res = response as {
    candidates?: Array<{
      content?: {
        parts?: Array<{
          thought?: boolean;
          inlineData?: { data?: string; mimeType?: string };
        }>;
      };
    }>;
  };

  for (const part of res.candidates?.[0]?.content?.parts ?? []) {
    if (part.thought) continue;
    if (part.inlineData?.data) {
      const mime = part.inlineData.mimeType ?? 'image/png';
      return `data:${mime};base64,${part.inlineData.data}`;
    }
  }
  return null;
}

function mapGeminiError(error: unknown): {
  status: number;
  message: string;
  requiresPaidKey: boolean;
} {
  const errObj = error as { status?: number; statusCode?: number; message?: string; code?: string };
  const rawMessage = errObj?.message ?? String(error);
  const status = errObj?.statusCode ?? errObj?.status ?? 500;

  if (errObj?.code === 'MISSING_API_KEY') {
    return {
      status: 401,
      message: rawMessage,
      requiresPaidKey: true,
    };
  }

  if (
    status === 403 ||
    rawMessage.includes('PERMISSION_DENIED') ||
    rawMessage.includes('API_KEY_INVALID') ||
    status === 401
  ) {
    return {
      status: 403,
      message:
        'Доступ відхилено або недійсний ключ API. Перевірте GEMINI_API_KEY у Settings > Secrets (для моделей Nano-Banana потрібен платний ключ із увімкненим білінгом).',
      requiresPaidKey: true,
    };
  }

  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('quota')) {
    return {
      status: 429,
      message:
        'Вичерпано ліміт запитів або потрібен платний тариф для моделі Nano-Banana. Перевірте або оновіть ключ із білінгом у Settings > Secrets.',
      requiresPaidKey: true,
    };
  }

  if (status === 404 || rawMessage.includes('NOT_FOUND')) {
    return {
      status: 404,
      message: 'Обрана модель недоступна або не знайдена. Спробуйте стандартну модель Nano-Banana.',
      requiresPaidKey: false,
    };
  }

  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: `Помилка генерації: ${rawMessage}`,
    requiresPaidKey: false,
  };
}

async function withRetry<T>(fn: () => Promise<T>, retries = 1): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient = msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('timeout');
      if (!isTransient || attempt === retries) break;
      await new Promise((resolve) => setTimeout(resolve, 900 * (attempt + 1)));
    }
  }
  throw lastError;
}

function createApp() {
  const app = express();
  app.use(express.json({ limit: '20mb' }));

  app.post('/api/brand/analyze', async (req, res) => {
    try {
      const { productName, productDescription, headline, style, referenceImageDataUrl } = req.body ?? {};

      if (typeof productName !== 'string' || !productName.trim()) {
        res.status(400).json({ error: 'Вкажіть назву продукту.' });
        return;
      }
      if (typeof productDescription !== 'string' || !productDescription.trim()) {
        res.status(400).json({ error: 'Опишіть продукт, його форму, матеріали та кольори.' });
        return;
      }

      const ai = getAiClient();
      const styleKey: VisualStyleId =
        style && style in STYLE_DIRECTIONS ? (style as VisualStyleId) : 'minimal_luxury';
      const styleDesc = STYLE_DIRECTIONS[styleKey];

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      const parsedImage =
        typeof referenceImageDataUrl === 'string' ? parseDataUrl(referenceImageDataUrl) : null;

      if (parsedImage) {
        parts.push({
          inlineData: {
            mimeType: parsedImage.mimeType,
            data: parsedImage.data,
          },
        });
      }

      parts.push({
        text: [
          `Product Name: ${productName.trim()}`,
          `User Description: ${productDescription.trim()}`,
          headline ? `Campaign Headline: ${String(headline).trim()}` : 'Campaign Headline: (not specified, please invent a short 2-4 word editorial headline in Ukrainian)',
          `Visual Direction: ${styleDesc}`,
          parsedImage
            ? 'A reference photo of the product is attached. Describe its exact visible silhouette, materials, colors, markings, and proportions accurately.'
            : 'No reference photo attached; synthesize concrete, unmistakable physical geometry, colors, and materials from the description.',
        ].join('\n'),
      });

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: { parts },
          config: {
            systemInstruction:
              'You are a Senior Brand Art Director. Convert a product brief into a strict Visual Consistency Specification so an image generation model keeps the exact same product appearance across all ad formats. Output valid JSON matching the schema. Write productSummary, suggestedHeadline, palette names, and materials in Ukrainian. Write canonicalPrompt and consistencyLock in precise visual English. NEVER include any people, hands, faces, or humans in canonicalPrompt or consistencyLock.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                productSummary: {
                  type: Type.STRING,
                  description: 'One-sentence concise Ukrainian summary of the product positioning.',
                },
                canonicalPrompt: {
                  type: Type.STRING,
                  description:
                    'Detailed English studio product photography prompt describing exact shape, materials, finishes, colors, label, and studio lighting on a clean neutral plinth, with zero people.',
                },
                consistencyLock: {
                  type: Type.STRING,
                  description:
                    'Strict invariant physical descriptors in English (exact form factor, material finish, color tones, cap/trim, label typography) to preserve identically across every ad format.',
                },
                suggestedHeadline: {
                  type: Type.STRING,
                  description: 'Short 2-5 word Ukrainian campaign headline.',
                },
                materials: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '2 to 4 short material/finish labels in Ukrainian.',
                },
                palette: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      hex: { type: Type.STRING, description: 'Valid #RRGGBB hex color.' },
                      name: { type: Type.STRING, description: 'Short Ukrainian color name.' },
                    },
                  },
                  description: '3 to 4 brand color swatches.',
                },
              },
            },
          },
        })
      );

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson);
      res.json({ spec: parsed });
    } catch (error) {
      const mapped = mapGeminiError(error);
      res.status(mapped.status).json({
        error: mapped.message,
        requiresPaidKey: mapped.requiresPaidKey,
      });
    }
  });

  app.post('/api/brand/anchor', async (req, res) => {
    try {
      const { canonicalPrompt, productName, style, model, imageSize, referenceImageDataUrl } =
        req.body ?? {};

      if (typeof canonicalPrompt !== 'string' || !canonicalPrompt.trim()) {
        res.status(400).json({ error: 'Відсутній опис еталона продукту.' });
        return;
      }

      const selectedModel: NanoBananaModel = ALLOWED_MODELS.has(model)
        ? (model as NanoBananaModel)
        : 'gemini-3.1-flash-lite-image';

      const styleKey: VisualStyleId =
        style && style in STYLE_DIRECTIONS ? (style as VisualStyleId) : 'minimal_luxury';
      const styleDesc = STYLE_DIRECTIONS[styleKey];

      const ai = getAiClient();
      const parsedRef =
        typeof referenceImageDataUrl === 'string' ? parseDataUrl(referenceImageDataUrl) : null;

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      if (parsedRef) {
        parts.push({
          inlineData: {
            mimeType: parsedRef.mimeType,
            data: parsedRef.data,
          },
        });
      }

      const anchorText = parsedRef
        ? `Create a clean, centered 1:1 commercial studio reference photograph of the EXACT product shown in the attached image ("${String(productName ?? '').trim()}"). Place it centered on a clean minimalist neutral stone plinth with soft directional studio lighting. Preserve 100% of the product's exact shape, colors, logo, and proportions. ${styleDesc} CRITICAL STRICT RULE: ZERO people, ZERO hands, ZERO fingers, ZERO faces, ZERO humans anywhere.`
        : `Clean centered 1:1 commercial studio product photograph of "${String(productName ?? '').trim()}": ${canonicalPrompt.trim()}. Centered on a clean minimalist neutral plinth, soft diffused studio lighting, crisp architectural shadows, ultra-sharp commercial packshot. ${styleDesc} CRITICAL STRICT RULE: ZERO people, ZERO hands, ZERO fingers, ZERO faces, ZERO humans anywhere.`;

      parts.push({ text: anchorText });

      const imageConfig: { aspectRatio: string; imageSize?: string } = {
        aspectRatio: '1:1',
      };
      if (selectedModel === 'gemini-nano-banana-3') {
        imageConfig.imageSize = imageSize === '2K' ? '2K' : '1K';
      }

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: selectedModel,
          contents: { parts },
          config: {
            imageConfig,
          },
        })
      );

      const imageUrl = extractImageDataUrl(response);
      if (!imageUrl) {
        res.status(502).json({
          error: 'Модель Nano-Banana не повернула зображення еталона. Спробуйте уточнити опис продукту.',
        });
        return;
      }

      res.json({ imageUrl, model: selectedModel });
    } catch (error) {
      const mapped = mapGeminiError(error);
      res.status(mapped.status).json({
        error: mapped.message,
        requiresPaidKey: mapped.requiresPaidKey,
      });
    }
  });

  app.post('/api/brand/visualize', async (req, res) => {
    try {
      const {
        formatId,
        productName,
        headline,
        style,
        consistencyLock,
        anchorImageDataUrl,
        model,
        imageSize,
        customNote,
      } = req.body ?? {};

      if (typeof formatId !== 'string' || !(formatId in FORMAT_CONFIG)) {
        res.status(400).json({ error: 'Невідомий формат візуалізації.' });
        return;
      }
      if (typeof anchorImageDataUrl !== 'string') {
        res.status(400).json({ error: 'Відсутнє еталонне зображення продукту.' });
        return;
      }

      const parsedAnchor = parseDataUrl(anchorImageDataUrl);
      if (!parsedAnchor) {
        res.status(400).json({ error: 'Некоректний формат еталонного зображення.' });
        return;
      }

      const selectedModel: NanoBananaModel = ALLOWED_MODELS.has(model)
        ? (model as NanoBananaModel)
        : 'gemini-3.1-flash-lite-image';

      const styleKey: VisualStyleId =
        style && style in STYLE_DIRECTIONS ? (style as VisualStyleId) : 'minimal_luxury';
      const styleDesc = STYLE_DIRECTIONS[styleKey];
      const cfg = FORMAT_CONFIG[formatId as FormatId];

      const prompt = cfg.buildPrompt({
        productName: String(productName ?? 'Product').trim(),
        headline: String(headline ?? '').trim(),
        styleDesc,
        consistencyLock: String(consistencyLock ?? '').trim(),
        customNote: typeof customNote === 'string' ? customNote.trim() : undefined,
      });

      const ai = getAiClient();
      const imageConfig: { aspectRatio: string; imageSize?: string } = {
        aspectRatio: cfg.aspectRatio,
      };
      if (selectedModel === 'gemini-nano-banana-3') {
        imageConfig.imageSize = imageSize === '2K' ? '2K' : '1K';
      }

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: selectedModel,
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: parsedAnchor.mimeType,
                  data: parsedAnchor.data,
                },
              },
              {
                text: prompt,
              },
            ],
          },
          config: {
            imageConfig,
          },
        })
      );

      const imageUrl = extractImageDataUrl(response);
      if (!imageUrl) {
        res.status(502).json({
          error: 'Модель Nano-Banana не повернула зображення для цього формату.',
        });
        return;
      }

      res.json({ formatId, imageUrl, model: selectedModel });
    } catch (error) {
      const mapped = mapGeminiError(error);
      res.status(mapped.status).json({
        error: mapped.message,
        requiresPaidKey: mapped.requiresPaidKey,
      });
    }
  });

  return app;
}

async function startServer() {
  const app = createApp();

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Brand Builder server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Brand Builder server:', err);
  process.exit(1);
});
