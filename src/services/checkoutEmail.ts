import { orderAPI } from './api';
import { ApiResult } from './apiTypes';

/** Proof from the server that the customer owns this email. Sent with the order. */
export interface VerifiedEmail {
  email: string;
  emailToken: string;
  expiresAt: string;
}

/** Shape the API client rejects with. */
export interface ApiFailure {
  message?: string;
  status?: number;
  data?: { code?: string; data?: { retryAfter?: number } };
}

const STORAGE_KEY = 'recyclemydevice_checkout_email';

/** Kept for this browser tab only, so a refresh does not ask for a new code. */
export function loadVerifiedEmail(): VerifiedEmail | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null') as VerifiedEmail | null;
    return saved?.emailToken && new Date(saved.expiresAt).getTime() > Date.now() ? saved : null;
  } catch {
    return null;
  }
}

export function saveVerifiedEmail(verified: VerifiedEmail | null) {
  try {
    if (verified) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(verified));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be blocked; checkout still works without it.
  }
}

/** Emails a code and returns how many seconds to wait before another can be sent. */
export async function sendCheckoutCode(email: string): Promise<number> {
  const response = (await orderAPI.sendEmailCode(email)) as unknown as ApiResult<{ retryAfter: number }>;
  return response.data?.retryAfter ?? 45;
}

export async function verifyCheckoutCode(email: string, code: string): Promise<VerifiedEmail> {
  const response = (await orderAPI.verifyEmailCode(email, code)) as unknown as ApiResult<VerifiedEmail>;
  if (!response.data?.emailToken) throw { message: response.message } as ApiFailure;
  return response.data;
}
