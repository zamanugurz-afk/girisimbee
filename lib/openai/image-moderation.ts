import 'server-only';

import {
  verdictFromModerationPayload,
  type ImageModerationVerdict,
} from '@/lib/openai/image-moderation-verdict';

export type { ImageModerationVerdict };
export { verdictFromModerationPayload };

async function moderateWithGeminiVision(dataUrl: string, geminiKey: string): Promise<ImageModerationVerdict> {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return { allowed: true, unavailable: true };
  const [, mimeType, base64Data] = match;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: 'Does this image contain nudity, exposed intimate body parts, or sexually explicit content? Reply ONLY with JSON: {"nudity": true} or {"nudity": false}.',
                },
                {
                  inline_data: {
                    mime_type: mimeType,
                    data: base64Data,
                  },
                },
              ],
            },
          ],
          generationConfig: { temperature: 0, maxOutputTokens: 32 },
        }),
      },
    );
    if (!res.ok) return { allowed: true, unavailable: true };
    const json = (await res.json()) as {
      promptFeedback?: { blockReason?: string };
      candidates?: Array<{
        finishReason?: string;
        safetyRatings?: Array<{ category?: string; probability?: string }>;
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    if (json.promptFeedback?.blockReason) {
      return {
        allowed: false,
        reason: 'Çıplaklık veya cinsel içerikli görseller yüklenemez. Ürün veya iş görseli kullanın.',
      };
    }

    const candidate = json.candidates?.[0];
    const safetyBlocked = candidate?.safetyRatings?.some(
      (r) =>
        r.category === 'HARM_CATEGORY_SEXUALLY_EXPLICIT' &&
        (r.probability === 'MEDIUM' || r.probability === 'HIGH'),
    );
    const text = candidate?.content?.parts?.[0]?.text ?? '';
    const modelFlagged = /"nudity"\s*:\s*true/i.test(text);

    if (safetyBlocked || modelFlagged || candidate?.finishReason === 'SAFETY') {
      return {
        allowed: false,
        reason: 'Çıplaklık veya cinsel içerikli görseller yüklenemez. Ürün veya iş görseli kullanın.',
      };
    }

    return { allowed: true };
  } catch {
    return { allowed: true, unavailable: true };
  }
}

export async function moderateImageDataUrl(dataUrl: string): Promise<ImageModerationVerdict> {
  const openAiKey = process.env.OPENAI_API_KEY?.trim() ?? '';
  if (openAiKey) {
    try {
      const res = await fetch('https://api.openai.com/v1/moderations', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${openAiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'omni-moderation-latest',
          input: [{ type: 'image_url', image_url: { url: dataUrl } }],
        }),
      });
      if (res.ok) {
        return verdictFromModerationPayload(await res.json());
      }
    } catch {
      // Fallback to Gemini Vision below
    }
  }

  const geminiKey = process.env.GEMINI_API_KEY?.trim() ?? process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() ?? '';
  if (geminiKey) {
    return moderateWithGeminiVision(dataUrl, geminiKey);
  }

  return { allowed: true, unavailable: true };
}
