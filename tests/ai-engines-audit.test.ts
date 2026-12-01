import { describe, it, expect } from 'vitest';
import { AIEngine, type AIAnalysisInput } from '@/lib/engines/ai-engine';
import {
  CAREER_AI_SYSTEM_ANALYZE,
  CAREER_AI_SYSTEM_POLISH,
  CAREER_AI_SYSTEM_OCCUPATIONAL,
} from '@/features/candidates/ai/career-ai-prompts';
import {
  INVESTMENT_AI_SYSTEM_ANALYZE,
  INVESTMENT_AI_SYSTEM_POLISH,
} from '@/features/investments/ai/investment-ai-prompts';
import {
  INVESTOR_AI_SYSTEM_ANALYZE,
  INVESTOR_AI_SYSTEM_POLISH,
} from '@/features/investors/ai/investor-ai-prompts';

describe('AI Engines, Draft Generators ve Analyzers Audit Suite', () => {
  it('ensures all Candidate AI system prompts strictly enforce zero-hallucination and Turkish output', () => {
    expect(CAREER_AI_SYSTEM_ANALYZE).toContain('ASLA uydurma');
    expect(CAREER_AI_SYSTEM_ANALYZE).toContain('Türkçe');
    expect(CAREER_AI_SYSTEM_POLISH).toContain('ASLA yeni bilgi uydurma');
    expect(CAREER_AI_SYSTEM_POLISH).toContain('Türkçe');
    expect(CAREER_AI_SYSTEM_OCCUPATIONAL).toContain('Yeni yetkinlik, araç veya meslek uydurma');
  });

  it('ensures all Investment AI system prompts strictly enforce zero-hallucination and Turkish output', () => {
    expect(INVESTMENT_AI_SYSTEM_ANALYZE).toContain('ASLA uydurma');
    expect(INVESTMENT_AI_SYSTEM_ANALYZE).toContain('Türkçe');
    expect(INVESTMENT_AI_SYSTEM_POLISH).toContain('ASLA yeni bilgi');
    expect(INVESTMENT_AI_SYSTEM_POLISH).toContain('Türkçe');
  });

  it('ensures all Investor AI system prompts strictly enforce zero-hallucination and Turkish output', () => {
    expect(INVESTOR_AI_SYSTEM_ANALYZE).toContain('ASLA yeni kriter uydurma');
    expect(INVESTOR_AI_SYSTEM_ANALYZE).toContain('Türkçe');
    expect(INVESTOR_AI_SYSTEM_POLISH).toContain('ASLA yeni sektör');
    expect(INVESTOR_AI_SYSTEM_POLISH).toContain('Türkçe');
  });

  it('generates fully localized Turkish AI analyses and decision summaries without English text leakage', () => {
    const aiEngine = new AIEngine();

    const input: AIAnalysisInput = {
      listing: {
        id: 'list-101',
        title: 'Kadıköy Moda Devren Kafe ve Tatlıcı',
        description: 'Aktif müşteri kitlesi, faturalı sanayi tipi espresso makinesi, garantili soğutucu dolaplar ve kurulu ruhsatlı mekan.',
        price: 950000,
        condition: 'İyi durumda',
        image_urls: ['https://example.com/img1.jpg', 'https://example.com/img2.jpg'],
        first_seen_at: new Date(Date.now() - 3600000).toISOString(),
        updated_at: new Date().toISOString(),
      },
      seller: {
        id: 'seller-1',
        name: 'Ahmet Yılmaz',
        rating: 4.9,
        reviews_count: 18,
        is_verified: true,
        phone_verified: true,
        id_verified: true,
        response_rate: 98,
        response_time_minutes: 12,
        successful_deals: 15,
        cancelled_deals: 0,
        member_since: '2022-01-15',
        badges: ['verified', 'trusted'],
        joined_at: '2022-01-15',
      },
      marketMedian: 1200000,
      marketAverage: 1250000,
      lowestPrice: 900000,
      highestPrice: 1500000,
      allPrices: [950000, 1100000, 1200000, 1300000, 1500000],
      priceHistory: [1000000, 980000, 950000],
    };

    const result = aiEngine.analyze(input);

    expect(result.summary).toBeDefined();
    expect(result.summary.length).toBeGreaterThan(10);
    // Verifies Turkish recommendation label
    expect(['HEMEN DEĞERLENDİR', 'GÜÇLÜ FIRSAT', 'PAZARLIK YAPILABİLİR', 'BEKLE / TAKİP ET', 'DİKKAT / UZAK DUR']).toContain(result.recommendationLabel);
    expect(result.explanation).toBeDefined();
    expect(result.reasons.length).toBeGreaterThan(0);

    // Verifies there are no English leakage phrases
    const fullText = JSON.stringify(result);
    expect(fullText).not.toContain('Price is');
    expect(fullText).not.toContain('Recommended action:');
    expect(fullText).not.toContain('Seller looks');
    expect(fullText).not.toContain('Good seller rating');
    expect(fullText).not.toContain('High market price');
  });
});
