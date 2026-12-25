import { randomToken, safeEqual } from './crypto.js';
import type { Store } from './store.js';

/**
 * One-time code for creating the first administrator in the web UI. It is only written to the
 * server log, so that nobody else who can reach the server can claim an instance without users.
 */
export class SetupCode {
  private code?: string;

  constructor(
    private readonly store: Store,
    private readonly setupUrl: string,
  ) {}

  /**
   * Whether the server has no user yet. Creates and logs a code when it is needed, also if the last
   * user was deleted while the server is running, and forgets it as soon as a user exists.
   */
  required(): boolean {
    if (this.store.countUsers() > 0) {
      this.code = undefined;
      return false;
    }
    if (!this.code) {
      this.code = randomToken(15);
      process.stderr.write(
        `[mcp-imap] No users yet. Open ${this.setupUrl} to create the administrator account.\n` +
          `[mcp-imap] Setup code: ${this.code}\n`,
      );
    }
    return true;
  }

  matches(value: string): boolean {
    return this.code !== undefined && safeEqual(this.code, value);
  }
}
