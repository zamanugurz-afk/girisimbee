import { describe, it, expect, beforeEach } from 'vitest';
import { proposalCrmService } from '@/features/merchant-proposals/services/proposal-crm.service';
import { getDynamicProposalFormConfig } from '@/features/merchant-proposals/services/dynamic-proposal-form.config';

describe('Proposal CRM Service ve Store', () => {
  beforeEach(() => {
    proposalCrmService.resetToDefaults();
  });
  it('should return initial jobs with leads, quoted, and won jobs', () => {
    const jobs = proposalCrmService.getAllJobs();
    expect(jobs.length).toBeGreaterThanOrEqual(5);

    // Maltepe Avukat Lead kontrolü
    const maltepeLead = jobs.find(
      (j) => j.district === 'Maltepe' && j.professionId === 'avukat',
    );
    expect(maltepeLead).toBeDefined();
    expect(maltepeLead?.stage).toBe('lead');
    expect(maltepeLead?.officialFloorFeeTRY).toBe(48000);

    // Kadıköy Tesisatçı Lead kontrolü
    const kadikoyLead = jobs.find(
      (j) => j.district === 'Kadıköy' && j.professionId === 'tesisatci',
    );
    expect(kadikoyLead).toBeDefined();
    expect(kadikoyLead?.stage).toBe('lead');
  });

  it('should filter jobs correctly by stage', () => {
    const all = proposalCrmService.getJobsByStage('all');
    const leads = proposalCrmService.getJobsByStage('lead');
    const quoted = proposalCrmService.getJobsByStage('quoted');
    const inProgress = proposalCrmService.getJobsByStage('in_progress');
    const completed = proposalCrmService.getJobsByStage('completed');

    expect(all.length).toBeGreaterThanOrEqual(5);
    expect(leads.length).toBeGreaterThanOrEqual(1);
    expect(quoted.length).toBeGreaterThanOrEqual(1);
    expect(inProgress.length).toBeGreaterThanOrEqual(1);
    expect(completed.length).toBeGreaterThanOrEqual(1);

    expect(leads.every((j) => j.stage === 'lead')).toBe(true);
    expect(quoted.every((j) => j.stage === 'quoted')).toBe(true);
    expect(inProgress.every((j) => j.stage === 'in_progress')).toBe(true);
    expect(completed.every((j) => j.stage === 'completed')).toBe(true);
  });

  it('should calculate accurate CRM stats and KPI metrics', () => {
    const stats = proposalCrmService.getCrmStats();

    expect(stats.openLeadsCount).toBeGreaterThanOrEqual(1);
    expect(stats.activeQuotedCount).toBeGreaterThanOrEqual(1);
    expect(stats.activeQuotedVolumeTRY).toBeGreaterThan(0);
    expect(stats.wonProjectsCount).toBeGreaterThanOrEqual(1);
    expect(stats.wonProjectsVolumeTRY).toBeGreaterThan(0);
    expect(stats.completedCount).toBeGreaterThanOrEqual(1);
    expect(stats.completedVolumeTRY).toBeGreaterThan(0);
    expect(stats.winRatePercent).toBeGreaterThanOrEqual(50);
    expect(stats.ratingScore).toBe(4.9);
  });

  describe('Yasal Taban Fiyat Kalkanı (Legal Floor Shield)', () => {
    it('should reject quotes below the official legal floor fee', () => {
      const jobs = proposalCrmService.getJobsByStage('lead');
      const targetJob = jobs[0];
      expect(targetJob).toBeDefined();

      const floor = targetJob.officialFloorFeeTRY;
      const invalidAmount = floor - 500;

      const result = proposalCrmService.submitQuote({
        jobId: targetJob.id,
        amountTRY: invalidAmount,
        availabilityText: 'Hemen',
        warrantyMonths: 12,
        note: 'Düşük fiyat denemesi',
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain('yasal asgari tabanın');
      expect(result.error).toContain(`${floor.toLocaleString('tr-TR')} ₺`);
    });

    it('should accept quotes equal to or higher than the official floor fee and advance to quoted stage', () => {
      // Yeni bir test lead oluşturalım
      const testLead = proposalCrmService.createNewLead({
        jobTitle: 'Özel Hukuk Davası Danışmanlığı',
        district: 'Maltepe',
        officialFloorFeeTRY: 30000,
        avgMarketRateTRY: 60000,
      });

      const validAmount = 45000;
      const result = proposalCrmService.submitQuote({
        jobId: testLead.id,
        amountTRY: validAmount,
        availabilityText: 'Pazartesi sabah 09:00',
        warrantyMonths: 24,
        note: 'Resmi sözleşmeli ve garantili vekalet hizmeti.',
      });

      expect(result.success).toBe(true);
      expect(result.job?.stage).toBe('quoted');
      expect(result.job?.myOffer?.amountTRY).toBe(validAmount);
      expect(result.job?.myOffer?.status).toBe('pending');
      expect(result.job?.myOffer?.warrantyMonths).toBe(24);
    });

    it('should decrement openLeadsCount immediately when a lead receives a quote', () => {
      const initialStats = proposalCrmService.getCrmStats();
      const initialOpenLeads = initialStats.openLeadsCount;
      expect(initialOpenLeads).toBe(2);

      const targetJob = proposalCrmService.getJobsByStage('lead')[0];
      const result = proposalCrmService.submitQuote({
        jobId: targetJob.id,
        amountTRY: targetJob.avgMarketRateTRY || 50000,
        availabilityText: 'Hemen',
        warrantyMonths: 12,
        note: 'Hemen hizmete hazırız.',
      });

      expect(result.success).toBe(true);

      const updatedStats = proposalCrmService.getCrmStats();
      expect(updatedStats.openLeadsCount).toBe(initialOpenLeads - 1);
      expect(updatedStats.openLeadsCount).toBe(1);

      const updatedJob = proposalCrmService.getAllJobs().find((j) => j.id === targetJob.id);
      expect(updatedJob?.stage).toBe('quoted');
    });
  });

  describe('Stage Transitions ve Lifecycle', () => {
    it('should update stage to in_progress when customer accepts offer', () => {
      const quotedJobs = proposalCrmService.getJobsByStage('quoted');
      const job = quotedJobs[0];
      expect(job).toBeDefined();

      const updated = proposalCrmService.updateJobStage(job.id, 'in_progress');
      expect(updated).toBe(true);

      const target = proposalCrmService.getAllJobs().find((j) => j.id === job.id);
      expect(target?.stage).toBe('in_progress');
      expect(target?.myOffer?.status).toBe('accepted');
    });

    it('should update stage to completed when job finishes', () => {
      const inProgressJobs = proposalCrmService.getJobsByStage('in_progress');
      const job = inProgressJobs[0];
      expect(job).toBeDefined();

      const updated = proposalCrmService.updateJobStage(job.id, 'completed');
      expect(updated).toBe(true);

      const target = proposalCrmService.getAllJobs().find((j) => j.id === job.id);
      expect(target?.stage).toBe('completed');
    });
  });

  describe('WhatsApp Integration Link Generator', () => {
    it('should generate valid wa.me URL with customer phone and pre-filled message', () => {
      const jobs = proposalCrmService.getAllJobs();
      const job = jobs[0];

      const url = proposalCrmService.generateCustomerWhatsAppUrl(job, 'Girişimbee Avukatı');
      expect(url).toContain('https://wa.me/');
      expect(url).toContain('text=');
      expect(url).toContain(encodeURIComponent(job.referenceCode));
    });
  });

  describe('Dynamic Proposal Form Config (Mesleğe Göre Özelleşen Alanlar)', () => {
    it('should customize form fields for lawyers (no "işçilik", use vekalet ve duruşma)', () => {
      const lawyerConfig = getDynamicProposalFormConfig('avukat');
      expect(lawyerConfig.badgeTitle).toContain('TBB');
      expect(lawyerConfig.scopeLabel).toBe('Vekalet ve Duruşma Temsil Kapsamı');
      expect(lawyerConfig.scopeLabel).not.toContain('İşçilik');
      expect(lawyerConfig.availabilityLabel).toContain('Dosya İnceleme');
      expect(lawyerConfig.scopeOptions.some((o) => o.label.includes('İlk Derece Mahkemesi'))).toBe(true);
      expect(lawyerConfig.includedServicesPresets.some((p) => p.label.includes('Duruşma Temsili'))).toBe(true);
      expect(lawyerConfig.noteLabel).toContain('Vekalet');
    });

    it('should customize form fields for accountants (SMMM / TÜRMOB)', () => {
      const smmmConfig = getDynamicProposalFormConfig('mali-musavir');
      expect(smmmConfig.badgeTitle).toContain('TÜRMOB');
      expect(smmmConfig.scopeLabel).toBe('Müşavirlik Sözleşmesi ve Hizmet Süresi');
      expect(smmmConfig.availabilityLabel).toContain('MERSİS');
      expect(smmmConfig.includedServicesPresets.some((p) => p.label.includes('Beyannameleri'))).toBe(true);
    });

    it('should customize form fields for moving/logistics (nakliyat)', () => {
      const nakliyatConfig = getDynamicProposalFormConfig('nakliyat');
      expect(nakliyatConfig.badgeTitle).toContain('Sigortalı Taşıma');
      expect(nakliyatConfig.scopeLabel).toBe('Taşıma Güvencesi ve Sigorta Kapsamı');
      expect(nakliyatConfig.includedServicesPresets.some((p) => p.label.includes('Marangoz'))).toBe(true);
      expect(nakliyatConfig.includedServicesPresets.some((p) => p.label.includes('Patpat Naylon'))).toBe(true);
    });

    it('should use craftsman defaults with workmanship warranty for plumbers/electricians', () => {
      const plumberConfig = getDynamicProposalFormConfig('tesisatci');
      expect(plumberConfig.scopeLabel).toBe('İşçilik ve Malzeme Garanti Süresi');
      expect(plumberConfig.availabilityLabel).toContain('Adrese Ulaşım');
      expect(plumberConfig.includedServicesPresets.some((p) => p.label.includes('TSE Belgeli'))).toBe(true);
    });
  });
});
