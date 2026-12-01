import { z } from 'zod';
import { emailSchema } from '@/lib/domain/validation';
import { SLUG_REGEX } from '@/lib/domain/base';
import {
  isReservedUsername,
  isValidTurkishMobilePhone,
  normalizeTurkishPhone,
} from '@/lib/domain/phone';

const requiredConsent = (message: string) =>
  z.boolean().refine((value) => value === true, { message });

const usernameField = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'Kullanıcı adı en az 3 karakter olmalı.')
  .max(30, 'Kullanıcı adı en fazla 30 karakter olabilir.')
  .regex(SLUG_REGEX, 'Kullanıcı adı yalnızca küçük harf, rakam ve tire içerebilir.')
  .refine((value) => !isReservedUsername(value), {
    message: 'Bu kullanıcı adı sistem tarafından ayrılmıştır. Lütfen farklı bir kullanıcı adı seçin.',
  });

const turkishMobilePhoneField = z
  .string()
  .trim()
  .refine((value) => isValidTurkishMobilePhone(value), {
    message: 'Geçerli bir Türkiye cep telefonu numarası girin. (örn. 05XX XXX XX XX)',
  })
  .transform((value) => normalizeTurkishPhone(value));

export const registerSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(2, 'Ad en az 2 karakter olmalı.')
      .max(50, 'Ad en fazla 50 karakter olabilir.'),
    lastName: z
      .string()
      .trim()
      .min(2, 'Soyad en az 2 karakter olmalı.')
      .max(50, 'Soyad en fazla 50 karakter olabilir.'),
    username: usernameField,
    phone: turkishMobilePhoneField,
    email: emailSchema.transform((value) => value.trim().toLowerCase()),
    password: z
      .string()
      .min(8, 'Şifre en az 8 karakter olmalı.')
      .max(128, 'Şifre en fazla 128 karakter olabilir.'),
    confirmPassword: z.string(),
    acceptTerms: requiredConsent('Kullanıcı sözleşmesini ve gizlilik politikasını kabul etmelisiniz.'),
    acceptKvkk: z.boolean().default(true),
    acceptPrivacy: z.boolean().default(true),
    acceptCookies: z.boolean().default(true),
    consentCommercial: z.boolean().default(false),
    consentSms: z.boolean().default(false),
    consentEmail: z.boolean().default(false),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Şifreler eşleşmiyor.',
    path: ['confirmPassword'],
  });

export const corporateRegisterSchema = z
  .object({
    companyName: z
      .string()
      .trim()
      .min(2, 'Şirket/Ticari Unvan en az 2 karakter olmalıdır.')
      .max(120, 'Şirket unvanı en fazla 120 karakter olabilir.'),
    companyType: z
      .string()
      .trim()
      .min(1, 'Şirket türü seçiniz.'),
    taxNumber: z
      .string()
      .trim()
      .min(10, 'Vergi numarası en az 10 haneli VKN veya 11 haneli TCKN olmalıdır.')
      .max(11, 'Vergi numarası en fazla 11 hane olabilir.')
      .regex(/^[0-9]+$/, 'Vergi numarası yalnızca rakamlardan oluşmalıdır.'),
    taxOffice: z
      .string()
      .trim()
      .min(2, 'Vergi dairesi belirtilmelidir.')
      .max(60, 'Vergi dairesi en fazla 60 karakter olabilir.'),
    industry: z
      .string()
      .trim()
      .min(2, 'Sektör seçiniz.'),
    city: z
      .string()
      .trim()
      .min(2, 'Şirket merkez ili seçiniz.'),
    firstName: z
      .string()
      .trim()
      .min(2, 'Yetkili adı en az 2 karakter olmalı.')
      .max(50, 'Yetkili adı en fazla 50 karakter olabilir.'),
    lastName: z
      .string()
      .trim()
      .min(2, 'Yetkili soyadı en az 2 karakter olmalı.')
      .max(50, 'Yetkili soyadı en fazla 50 karakter olabilir.'),
    username: usernameField,
    phone: turkishMobilePhoneField,
    email: emailSchema.transform((value) => value.trim().toLowerCase()),
    password: z
      .string()
      .min(8, 'Şifre en az 8 karakter olmalı.')
      .max(128, 'Şifre en fazla 128 karakter olabilir.'),
    confirmPassword: z.string(),
    acceptTerms: requiredConsent('Kurumsal üyelik sözleşmesini ve gizlilik politikasını kabul etmelisiniz.'),
    acceptKvkk: z.boolean().default(true),
    acceptPrivacy: z.boolean().default(true),
    acceptCookies: z.boolean().default(true),
    consentCommercial: z.boolean().default(false),
    consentSms: z.boolean().default(false),
    consentEmail: z.boolean().default(false),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Şifreler eşleşmiyor.',
    path: ['confirmPassword'],
  });

export type CorporateRegisterSchema = z.infer<typeof corporateRegisterSchema>;

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const newPasswordSchema = z
  .object({
    password: z.string().min(8, 'Şifre en az 8 karakter olmalı.').max(128),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Şifreler eşleşmiyor.',
    path: ['confirmPassword'],
  });

export type RegisterSchema = z.infer<typeof registerSchema>;
export type ForgotPasswordSchema = z.infer<typeof forgotPasswordSchema>;
export type NewPasswordSchema = z.infer<typeof newPasswordSchema>;
