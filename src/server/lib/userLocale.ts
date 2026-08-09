/**
 * Server-side user locale helper.
 *
 * Provides a single source of truth for resolving the locale used to
 * format dates, numbers, and currencies on the server. Currently
 * defaults to `en-US` because the user's language preference is
 * stored in the client-side Zustand store (localStorage). Server-side
 * we can either:
 *   1. Accept an explicit `locale` argument from the caller (preferred
 *      for request handlers that have access to the user's session).
 *   2. Parse the locale from the `Accept-Language` header.
 *   3. Fall back to the global default (`en-US`) for scheduled jobs
 *      and other contexts where no user is attached.
 *
 * This module keeps the surface minimal so it is easy to swap in a
 * future DB-backed preference store without changing call sites.
 */

export type ServerLocale = 'en-US' | 'zh-CN' | 'ru-RU';

export const DEFAULT_SERVER_LOCALE: ServerLocale = 'en-US';

const SUPPORTED_SERVER_LOCALES: ReadonlySet<ServerLocale> = new Set<ServerLocale>([
  'en-US',
  'zh-CN',
  'ru-RU',
]);

function isSupported(value: string | null | undefined): value is ServerLocale {
  return !!value && (SUPPORTED_SERVER_LOCALES as Set<string>).has(value);
}

/**
 * Resolve a server-side locale from explicit input or a `Request`.
 *
 * Order of resolution:
 *   1. Explicit `locale` argument.
 *   2. `Accept-Language` header from the request (if provided).
 *   3. Default (`en-US`).
 */
export function getUserLocale(input?: { locale?: string | null; request?: Request }): ServerLocale {
  if (isSupported(input?.locale)) {
    return input.locale as ServerLocale;
  }

  const header = input?.request?.headers?.get?.('accept-language');
  if (header) {
    // Parse the first language tag in the Accept-Language header.
    // Examples: "ru-RU,ru;q=0.9,en;q=0.8", "zh-CN,en;q=0.9", "ru".
    const candidates = header
      .split(',')
      .map((part) => part.trim().split(';')[0].trim())
      .filter(Boolean);

    for (const candidate of candidates) {
      if (isSupported(candidate)) {
        return candidate;
      }

      const prefix = candidate.split('-')[0].toLowerCase();
      if (prefix === 'zh') return 'zh-CN';
      if (prefix === 'ru') return 'ru-RU';
      if (prefix === 'en') return 'en-US';
    }
  }

  return DEFAULT_SERVER_LOCALE;
}
