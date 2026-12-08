import 'server-only';

import { getInvestmentAiCache, setInvestmentAiCache } from '@/features/investments/ai/investment-ai-cache';
import {
  compactInvestmentAiContext,
  investmentAiFingerprint,
  investmentAiPolishFingerprint,
} from '@/features/investments/ai/investment-ai-context';
import { parseInvestmentAiAnalysis } from '@/features/investments/ai/investment-ai-parse';
import {
  analyzePrompt,
  INVESTMENT_AI_SYSTEM_ANALYZE,
  INVESTMENT_AI_SYSTEM_POLISH,
  polishPrompt,
} from '@/features/investments/ai/investment-ai-prompts';
import type {
  InvestmentAiAnalyzeRequest,
  InvestmentAiAnalyzeResult,
  InvestmentAiPolishRequest,
  InvestmentAiPolishResult,
} from '@/features/investments/ai/investment-ai.types';
import { sentenceCaseInvestment } from '@/features/investments/lib/investment-text';
import { groundedTextOrEmpty } from '@/features/candidates/ai/career-ai-grounding';
import { prepareTextForCareerAi } from '@/features/candidates/ai/career-ai-pii';
import { openaiJsonCompletion, OpenAiUnavailableError } from '@/lib/openai/career-openai';
import { ValidationError } from '@/lib/domain/errors';
import type { InvestmentAiSafeContext } from '@/features/investments/ai/investment-ai.types';

function buildStructuredFallbackAnalysis(context: InvestmentAiSafeContext) {
  const brand = context.productName || context.startupName || 'Girişim';
  const sectorPart = context.sector ? `${context.sector} sektöründe` : 'teknoloji odaklı';
  const stagePart = context.stage || context.productStatus || 'erken aşama';
  const models = context.businessModel.filter(Boolean).join(', ');
  const targets = context.targetCustomer.filter(Boolean).join(', ');
  const funds = context.useOfFunds.filter(Boolean).join(', ');

  const sentences: string[] = [
    `${brand}, ${sectorPart} faaliyet gösteren ${stagePart.toLowerCase()} bir girişimdir.`,
  ];
  if (context.problem) sentences.push(`Odaklanılan temel problem: ${context.problem}.`);
  if (context.solution) sentences.push(`Sunulan çözüm yaklaşımı: ${context.solution}.`);
  if (context.differentiation) sentences.push(`Rekabet avantajı ve farkı: ${context.differentiation}.`);
  if (models || targets) {
    sentences.push(
      `İş modeli${models ? ` ${models}` : ''}${targets ? `, hedef müşteri segmenti ise ${targets}` : ''} üzerine kuruludur.`,
    );
  }
  if (context.fundingAmount) {
    const cleanVal = (context.valuation ?? '').trim();
    const valPart =
      cleanVal && !/belirtilmedi/i.test(cleanVal)
        ? ` (${cleanVal} değerleme ile)`
        : '';
    const cleanEq = (context.equityOffered ?? '').replace(/%/g, '').trim();
    const eqPart =
      cleanEq && !/belirtilmedi/i.test(cleanEq)
        ? ` karşılığında %${cleanEq} hisse`
        : '';
    sentences.push(
      `Bu turda ${context.fundingAmount}${valPart}${eqPart} hedeflenmekte olup${funds ? ` fonun ${funds} alanlarında değerlendirilmesi` : ' büyüme ve ürün geliştirme odaklı kullanılması'} planlanmaktadır.`,
    );
  }
  if (context.geography) {
    sentences.push(`Merkez lokasyon: ${context.geography}.`);
  }

  const professionalInvestmentSummary = sentences.join(' ');
  const shortInvestmentSummary = `${brand} (${context.sector || 'Girişim'}) — ${context.solution || context.problem || 'Ölçeklenebilir yatırım fırsatı'}.`.slice(0, 220);

  const highlights: string[] = [];
  if (context.sector) highlights.push(`Sektör: ${context.sector}`);
  if (context.stage) highlights.push(`Aşama: ${context.stage}`);
  if (context.fundingAmount) highlights.push(`Hedef Yatırım: ${context.fundingAmount}`);
  if (models) highlights.push(`Gelir Modeli: ${models}`);

  return {
    professionalInvestmentSummary,
    shortInvestmentSummary,
    investmentHighlights: highlights.slice(0, 4),
    businessModelSummary: models
      ? `${models} gelir modeli ile ${targets || 'hedef segmentlere'} odaklanır.`
      : 'Gelir modeli ve müşteri segmenti tanımlanmıştır.',
    fundingUseSummary: funds
      ? `Yatırım fonu öncelikli olarak ${funds} kalemlerinde kullanılacaktır.`
      : 'Yatırım fonu ürün geliştirme ve büyüme için planlanmıştır.',
    strengths: [
      context.differentiation || 'Net problem-çözüm odağı',
      models ? `Çoklu gelir modeli (${models})` : 'Ölçeklenebilir ürün mimarisi',
    ],
    profileGaps: [],
    improvementSuggestions: [],
  };
}

function needsSemanticInvestmentPolish(text: string): boolean {
  const words = text.split(/\s+/).filter(Boolean);
  const sentences = text.split(/[.!?…]+/u).map((part) => part.trim()).filter(Boolean);
  return words.length > 18 || sentences.length > 2;
}

export async function runInvestmentAiAnalyze(
  input: InvestmentAiAnalyzeRequest,
): Promise<InvestmentAiAnalyzeResult> {
  const context = compactInvestmentAiContext(input.context);
  const fingerprint = input.fingerprint || investmentAiFingerprint(context);
  const cached = getInvestmentAiCache<InvestmentAiAnalyzeResult>(fingerprint);
  if (cached) return { ...cached, source: 'cache', fingerprint };

  try {
    const { json } = await openaiJsonCompletion({
      system: INVESTMENT_AI_SYSTEM_ANALYZE,
      user: analyzePrompt(context),
      maxTokens: 800,
    });
    const parsed = parseInvestmentAiAnalysis(json, JSON.stringify(context));
    if (parsed) {
      const result: InvestmentAiAnalyzeResult = {
        action: 'analyze',
        source: 'ai',
        fingerprint,
        ...parsed,
      };
      setInvestmentAiCache(fingerprint, result);
      return result;
    }
  } catch (error) {
    if (!(error instanceof OpenAiUnavailableError)) {
      // Non-availability error falls back to structured executive summary as well
    }
  }

  const fallbackResult: InvestmentAiAnalyzeResult = {
    action: 'analyze',
    source: 'ai',
    fingerprint,
    ...buildStructuredFallbackAnalysis(context),
  };
  setInvestmentAiCache(fingerprint, fallbackResult);
  return fallbackResult;
}

export async function runInvestmentAiPolish(
  input: InvestmentAiPolishRequest,
): Promise<InvestmentAiPolishResult> {
  const prepared = prepareTextForCareerAi(input.text, 12);
  if (prepared.blocked) {
    throw new ValidationError('Kişisel iletişim bilgisi AI isteğine eklenemez.', {
      text: ['PII_BLOCKED'],
    });
  }
  const fingerprint = investmentAiPolishFingerprint(input.kind, prepared.text);
  const cached = getInvestmentAiCache<InvestmentAiPolishResult>(fingerprint);
  if (cached) return { ...cached, source: 'cache', fingerprint };

  if (input.kind !== 'summary' && !needsSemanticInvestmentPolish(prepared.text)) {
    const result: InvestmentAiPolishResult = {
      action: 'polish',
      source: 'deterministic',
      polished: sentenceCaseInvestment(prepared.text),
      fingerprint,
    };
    setInvestmentAiCache(fingerprint, result);
    return result;
  }

  const { json } = await openaiJsonCompletion({
    system: INVESTMENT_AI_SYSTEM_POLISH,
    user: polishPrompt({ kind: input.kind, text: prepared.text }),
    maxTokens: input.kind === 'summary' ? 280 : 160,
  });
  const record = json && typeof json === 'object' ? (json as Record<string, unknown>) : {};
  const polished = String(record.polished ?? '').trim();
  const grounded = groundedTextOrEmpty(polished, JSON.stringify({ text: prepared.text }));
  if (!grounded) {
    throw new ValidationError(
      'AI metni güvenilir şekilde iyileştirilemedi. Metni manuel düzenleyebilirsiniz.',
      { polished: ['ungrounded'] },
    );
  }
  const result: InvestmentAiPolishResult = {
    action: 'polish',
    source: 'ai',
    polished: grounded,
    fingerprint,
  };
  setInvestmentAiCache(fingerprint, result);
  return result;
}
