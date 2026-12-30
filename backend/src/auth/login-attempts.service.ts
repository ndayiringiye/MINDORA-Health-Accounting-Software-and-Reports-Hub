import { HttpException, HttpStatus, Injectable } from '@nestjs/common';

const MAX_FAILURES = 5;
const LOCK_MS = 15 * 60 * 1000;

// Kept in memory: resets on restart and is not shared between servers
@Injectable()
export class LoginAttemptsService {
  private readonly attempts = new Map<string, { count: number; until: number }>();

  assertAllowed(key: string): void {
    const entry = this.attempts.get(key);
    if (entry && entry.count >= MAX_FAILURES && entry.until > Date.now()) {
      throw new HttpException(
        'Too many failed attempts. Try again in 15 minutes.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  fail(key: string): void {
    if (this.attempts.size > 10000) this.prune();
    const entry = this.attempts.get(key);
    const count = entry && entry.until > Date.now() ? entry.count + 1 : 1;
    this.attempts.set(key, { count, until: Date.now() + LOCK_MS });
  }

  clear(key: string): void {
    this.attempts.delete(key);
  }

  private prune(): void {
    for (const [key, entry] of this.attempts) {
      if (entry.until <= Date.now()) this.attempts.delete(key);
    }
  }
}