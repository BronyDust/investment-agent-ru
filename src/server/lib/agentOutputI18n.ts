/**
 * Server-side i18n helper for agent output strings.
 *
 * Used by LangGraph nodes to localize user-facing strings (e.g.
 * portfolio summaries) without depending on `react-i18next`. The
 * translation resources are statically imported so they are available
 * at the time LangGraph nodes execute.
 */
import i18next, { type Resource } from 'i18next';

import enUS from '@server/locales/en-US/agent-output.json';
import zhCN from '@server/locales/zh-CN/agent-output.json';
import ruRU from '@server/locales/ru-RU/agent-output.json';

const resources: Resource = {
  'en-US': { agentOutput: enUS },
  'zh-CN': { agentOutput: zhCN },
  'ru-RU': { agentOutput: ruRU },
};

let initialized = false;

function ensureInitialized() {
  if (initialized) return;
  i18next.init({
    resources,
    lng: 'en-US',
    fallbackLng: 'en-US',
    defaultNS: 'agentOutput',
    ns: ['agentOutput'],
    interpolation: { escapeValue: false },
    initImmediate: false,
  });
  initialized = true;
}

export type AgentOutputLocale = 'en-US' | 'zh-CN' | 'ru-RU';

export function tAgentOutput(
  key: string,
  locale: AgentOutputLocale = 'en-US',
  vars?: Record<string, string | number>,
): string {
  ensureInitialized();
  // Cast through unknown to bypass i18next's overloaded signature inference
  // (which expects either a single options arg or specific positional args).
  return (i18next.t as unknown as (k: string, opts?: Record<string, unknown>) => string)(key, {
    lng: locale,
    ...(vars ?? {}),
  });
}
