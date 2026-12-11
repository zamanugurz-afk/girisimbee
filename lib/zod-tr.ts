/**
 * Zod doğrulama mesajlarını Türkçeleştirir.
 * Ham İngilizce mesajlar ("Invalid input", "Number must be less than...")
 * kullanıcıya gösterilmemeli.
 */
import { z } from 'zod';

export function applyTurkishZodErrorMap(): void {
  z.setErrorMap((issue, ctx) => {
    switch (issue.code) {
      case z.ZodIssueCode.invalid_type:
        if (issue.received === 'undefined' || issue.received === 'null') {
          return { message: 'Bu alan zorunludur' };
        }
        if (issue.expected === 'number') return { message: 'Geçerli bir sayı girin' };
        if (issue.expected === 'string') return { message: 'Geçerli bir metin girin' };
        if (issue.expected === 'boolean') return { message: 'Geçersiz seçim' };
        return { message: 'Geçersiz değer' };
      case z.ZodIssueCode.too_small:
        if (issue.type === 'string') {
          return {
            message:
              Number(issue.minimum) <= 1
                ? 'Bu alan zorunludur'
                : `En az ${issue.minimum} karakter olmalı`,
          };
        }
        if (issue.type === 'number') {
          return { message: `${issue.minimum} veya daha büyük bir değer girin` };
        }
        if (issue.type === 'array') return { message: `En az ${issue.minimum} seçim yapın` };
        if (issue.type === 'date') return { message: 'Daha ileri bir tarih seçin' };
        return { message: 'Değer çok küçük' };
      case z.ZodIssueCode.too_big:
        if (issue.type === 'number') return { message: `En fazla ${issue.maximum} olabilir` };
        if (issue.type === 'string') {
          return { message: `En fazla ${issue.maximum} karakter olabilir` };
        }
        if (issue.type === 'array') return { message: `En fazla ${issue.maximum} seçim yapılabilir` };
        return { message: 'Değer çok büyük' };
      case z.ZodIssueCode.invalid_string:
        if (issue.validation === 'email') return { message: 'Geçerli bir e-posta adresi girin' };
        if (issue.validation === 'url') return { message: 'Geçerli bir bağlantı (URL) girin' };
        if (issue.validation === 'regex') return { message: 'Geçersiz biçim' };
        return { message: 'Geçersiz biçim' };
      case z.ZodIssueCode.invalid_enum_value:
        return { message: 'Listeden geçerli bir seçenek seçin' };
      case z.ZodIssueCode.invalid_date:
        return { message: 'Geçerli bir tarih girin' };
      case z.ZodIssueCode.custom:
        return { message: issue.message ?? ctx.defaultError };
      default:
        return { message: ctx.defaultError };
    }
  });
}

// Modül import edildiğinde otomatik uygulanır.
applyTurkishZodErrorMap();
