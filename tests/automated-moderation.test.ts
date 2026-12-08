import { describe, it, expect, beforeEach } from 'vitest';
import {
  scanContentForProhibitedMaterial,
  evaluateAndProcessSubmission,
  isIdentityBanned,
  getModerationMessagesForUser,
  resetAutomatedModerationStateForTests,
} from '@/features/trust-safety/services/automated-moderation.service';

describe('Otomatik Güvenlik Filtresi, Uyarı Mesajı ve Tekrarında Kalıcı Ban', () => {
  beforeEach(() => {
    resetAutomatedModerationStateForTests();
  });

  it('temiz bir Usta veya Market ilanını doğrudan onaylar', () => {
    const res = evaluateAndProcessSubmission({
      actor: { userId: 'u-clean', email: 'usta@ornek.com', phone: '0532 111 22 33' },
      content: {
        title: 'Kadıköy Acil Sıhhi Tesisat ve Kombi Servisi',
        shortDescription: 'Termal kamera ile su kaçağı tespiti, petek temizliği ve kombi bakımı.',
        longDescription: '15 yıllık tecrübemizle Kadıköy ve çevresinde hizmet veriyoruz.',
      },
      sourceType: 'listing',
    });

    expect(res.passed).toBe(true);
    expect(res.decision).toBe('approved');
    expect(res.isNowBanned).toBe(false);
    expect(res.profileMessage).toBeNull();
  });

  it('müstehcenlik, yasa dışı bahis ve kara para içeriklerini (harf/rakam gizlemeleri dahil) yakalar', () => {
    expect(
      scanContentForProhibitedMaterial({
        title: 'Özel Erotik ve Escort Hizmeti',
      }).passed,
    ).toBe(false);

    expect(
      scanContentForProhibitedMaterial({
        title: 'Kiralık bahis paneli ve canlı casino sitesi kurulumu',
      }).passed,
    ).toBe(false);

    expect(
      scanContentForProhibitedMaterial({
        title: 'Komisyonla papara kiralama ve kara para dönüşümü',
      }).passed,
    ).toBe(false);

    expect(
      scanContentForProhibitedMaterial({
        title: 'k4cak b4his sitesi yazılımı',
      }).passed,
    ).toBe(false);
  });

  it('1. ihlalde ilanı reddeder ve profile uyarı mesajı gönderir; 2. ihlalde profili kalıcı banlayıp e-posta ve telefonu engeller', () => {
    const actor = {
      userId: 'u-offender-1',
      email: 'ihlalci@ornek.com',
      phone: '+90 555 444 33 22',
    };

    // 1. İhlal — İlan reddedilir, uyarı mesajı profile gider, henüz banlanmaz
    const first = evaluateAndProcessSubmission({
      actor,
      content: {
        title: 'Kaçak bahis sitesi ve slot paneli satılık',
      },
      sourceType: 'listing',
    });

    expect(first.passed).toBe(false);
    expect(first.decision).toBe('rejected_warning');
    expect(first.strikeCount).toBe(1);
    expect(first.isNowBanned).toBe(false);
    expect(first.profileMessage?.severity).toBe('warning');
    expect(isIdentityBanned(actor).banned).toBe(false);

    const msgsAfterFirst = getModerationMessagesForUser(actor);
    expect(msgsAfterFirst.length).toBe(1);
    expect(msgsAfterFirst[0].severity).toBe('warning');

    // 2. İhlal (tekrar — örneğin Market üzerinden) — Kalıcı ban ve e-posta/telefon engeli
    const second = evaluateAndProcessSubmission({
      actor,
      content: {
        title: 'Kiralık banka hesabı ve naylon fatura',
      },
      sourceType: 'market',
    });

    expect(second.passed).toBe(false);
    expect(second.decision).toBe('rejected_banned');
    expect(second.strikeCount).toBe(2);
    expect(second.isNowBanned).toBe(true);
    expect(second.profileMessage?.severity).toBe('banned');

    // Aynı e-posta veya aynı telefon numarasıyla tekrar giriş/kayıt engellenir
    expect(isIdentityBanned({ email: 'IHLALCI@ORNEK.COM' }).banned).toBe(true);
    expect(isIdentityBanned({ phone: '05554443322' }).banned).toBe(true);
    expect(isIdentityBanned({ userId: 'u-offender-1' }).banned).toBe(true);

    // Farklı temiz kullanıcı etkilenmez
    expect(isIdentityBanned({ email: 'temiz@ornek.com', phone: '05329998877' }).banned).toBe(false);
  });
});
