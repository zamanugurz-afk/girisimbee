import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import type { NextRequest } from 'next/server';
import { isClientIpAllowlisted, ipMatchesAllowlistEntry } from './site-ip-allowlist';

function mockRequestWithIp(ip: string): NextRequest {
  return {
    headers: new Headers({ 'x-forwarded-for': ip }),
  } as unknown as NextRequest;
}

describe('site-ip-allowlist', () => {
  const prevVercel = process.env.VERCEL;

  beforeEach(() => {
    process.env.VERCEL = '1';
  });

  afterEach(() => {
    process.env.VERCEL = prevVercel;
  });

  it('allows authorized test user IP 5.176.95.43 and its /24 mobile range', () => {
    expect(isClientIpAllowlisted(mockRequestWithIp('5.176.95.43'))).toBe(true);
    expect(isClientIpAllowlisted(mockRequestWithIp('5.176.95.120'))).toBe(true);
    expect(ipMatchesAllowlistEntry('5.176.95.43', '5.176.95.43')).toBe(true);
  });

  it('allows owner IP 81.215.239.228', () => {
    expect(isClientIpAllowlisted(mockRequestWithIp('81.215.239.228'))).toBe(true);
  });

  it('blocks unauthorized public internet IPs', () => {
    expect(isClientIpAllowlisted(mockRequestWithIp('203.0.113.55'))).toBe(false);
    expect(isClientIpAllowlisted(mockRequestWithIp('198.51.100.12'))).toBe(false);
  });
});
