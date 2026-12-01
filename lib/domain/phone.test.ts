import { describe, it, expect } from 'vitest';
import {
  isReservedUsername,
  isValidTurkishMobilePhone,
  normalizeTurkishPhone,
  normalizeUsername,
} from './phone';
import {
  registerSchema,
  corporateRegisterSchema,
} from '@/features/authentication/validation/auth.schema';

describe('Turkish phone normalization & validation', () => {
  it('collapses all Turkish mobile formats to canonical +905XXXXXXXXX', () => {
    const variants = [
      '5527132986',
      '05527132986',
      '0552 713 29 86',
      '0(552) 713-29-86',
      '+905527132986',
      '+90 552 713 29 86',
      '905527132986',
      '00905527132986',
    ];
    for (const v of variants) {
      expect(normalizeTurkishPhone(v)).toBe('+905527132986');
      expect(isValidTurkishMobilePhone(v)).toBe(true);
    }
  });

  it('rejects non-mobile, short, malformed, and all-identical dummy phone numbers', () => {
    expect(isValidTurkishMobilePhone('02121234567')).toBe(false); // landline
    expect(isValidTurkishMobilePhone('055512345')).toBe(false); // too short
    expect(isValidTurkishMobilePhone('055512345678')).toBe(false); // too long
    expect(isValidTurkishMobilePhone('05555555555')).toBe(false); // all 5s
    expect(isValidTurkishMobilePhone('05000000000')).toBe(false); // all 0s
    expect(isValidTurkishMobilePhone('05111111111')).toBe(false); // all 1s
    expect(isValidTurkishMobilePhone('abc5527132986')).toBe(false);
    expect(isValidTurkishMobilePhone('')).toBe(false);
  });

  it('blocks reserved system usernames regardless of case/whitespace', () => {
    expect(isReservedUsername('admin')).toBe(true);
    expect(isReservedUsername('  Girisimbee  ')).toBe(true);
    expect(isReservedUsername('Destek')).toBe(true);
    expect(isReservedUsername('dorukhan')).toBe(false);
    expect(normalizeUsername('  Dorukhan ')).toBe('dorukhan');
  });
});

describe('Registration Zod schemas', () => {
  const baseIndividual = {
    firstName: 'Dorukhan',
    lastName: 'Şengel',
    username: '  Dorukhan ',
    phone: '0552 713 29 86',
    email: '  SengelDorukhan@gmail.com ',
    password: 'StrongPassword123',
    confirmPassword: 'StrongPassword123',
    acceptTerms: true,
    acceptKvkk: true,
    acceptPrivacy: true,
    acceptCookies: true,
    consentCommercial: false,
    consentSms: false,
    consentEmail: false,
  };

  it('normalizes phone, email, and username on valid individual registration', () => {
    const parsed = registerSchema.parse(baseIndividual);
    expect(parsed.phone).toBe('+905527132986');
    expect(parsed.email).toBe('sengeldorukhan@gmail.com');
    expect(parsed.username).toBe('dorukhan');
  });

  it('rejects reserved username and fake phone in individual registration', () => {
    const resReserved = registerSchema.safeParse({ ...baseIndividual, username: 'admin' });
    expect(resReserved.success).toBe(false);

    const resFakePhone = registerSchema.safeParse({ ...baseIndividual, phone: '05555555555' });
    expect(resFakePhone.success).toBe(false);
  });

  it('normalizes corporate registration fields cleanly', () => {
    const parsed = corporateRegisterSchema.parse({
      ...baseIndividual,
      companyName: 'Girişimbee Teknoloji A.Ş.',
      companyType: 'as',
      taxNumber: '1234567890',
      taxOffice: 'Kadıköy',
      industry: 'Yazılım, Bilişim ve Yapay Zeka',
      city: 'İstanbul',
    });
    expect(parsed.phone).toBe('+905527132986');
    expect(parsed.username).toBe('dorukhan');
    expect(parsed.taxNumber).toBe('1234567890');
  });
});
