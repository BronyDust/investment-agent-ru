## Why

Платформа уже локализована на два языка (zh-CN, en-US) и имеет готовую инфраструктуру i18n (i18next + react-i18next + Zustand persist + dayjs + SSR-инлайн скрипт). Добавление русского языка — это естественное расширение существующей capability, а не новая архитектура. Пользовательская аудитория из русскоязычных стран не имеет доступа к локализованному интерфейсу, а переключатель языка в `setting/general/page.tsx` уже готов принимать новые опции.

Существующая спецификация `openspec/specs/i18n/spec.md` уже заявляет «4 языка», но реализовано только 2 — это расхождение нужно исправить в рамках этого же change, чтобы спецификация и код снова совпадали.

## What Changes

- Расширить тип `SupportedLanguage` до `'zh-CN' | 'en-US' | 'ru-RU'` (новое значение, не ломающее существующих пользователей: `'ru-RU'` запишется только если пользователь явно выберет его)
- Добавить `'ru-RU': 'Русский'` в `SUPPORTED_LANGUAGES` (карта `код → название`)
- Добавить в `i18n/index.ts`:
  - импорт `dayjs/locale/ru`
  - регистрация `dayjsLocaleMap['ru-RU'] = 'ru'`
  - статический импорт 27 файлов `src/locales/ru-RU/*.json`
  - регистрация `resources['ru-RU'] = { common, chat, ... }`
  - настройка `pluralRule` для русского языка (one/few/many) через `i18next.options.pluralResolver` или встроенный CLDR
- Добавить `<SelectItem value="ru-RU">{t('language.ru-RU')}</SelectItem>` в переключатель языка в `setting/general/page.tsx`
- Добавить ключ `language.ru-RU: "Русский"` в `src/locales/common.json` (zh-CN, en-US)
- Создать 27 файлов переводов `src/locales/ru-RU/*.json` (машинный перевод с en-US + последующая ручная ревизия, fallback на en-US для непереведённых ключей)
- Локализовать хардкоды `toLocaleString('zh-CN')` и `Intl.NumberFormat('zh-CN')` в `src/server/` (~20 файлов) — заменить на динамическую локаль пользователя, читаемую из его `preference.language`
- Полная локализация строк в LangGraph-узлах (`src/server/core/agents/langchain/graphs/*.ts`) — вынести все видимые пользователю китайские хардкоды (`"总价值: $"`, `"当前投资组合总价值: $"`, `"总价值: $..."` и т.п.) в локализуемые ресурсы. Внутренние промпты для LLM (например, лог `[新闻分析师]`) оставляем на английском — это сервисные сообщения, не UI
- Проверить Electron-конфигурацию (`electron/main.ts`, `electron/preload.ts`, `electron-builder.yml`) на отсутствие хардкодов `'zh-CN'`/`'en-US'` и убедиться, что packaged ASAR корректно включает новые JSON-файлы

## Capabilities

### Modified Capabilities

- `i18n`: расширить требование «多语言支持» третьим языком (ru-RU), исправить расхождение в количестве поддерживаемых языков (заявлено 4, реализовано 2 → должно быть явно зафиксировано «zh-CN, en-US, ru-RU»), добавить требование про pluralRule для языков со сложными формами множественного числа, обновить fallback-политику (текущая спецификация говорит «fallback на zh-CN», реализация использует en-US — выравниваем на en-US как более универсальный дефолт)

## Impact

**Новые файлы:**
- `src/locales/ru-RU/*.json` — 27 файлов переводов

**Изменяемые файлы (~30):**
- `src/app/const/languages.ts` — добавить `ru-RU`
- `src/types/user/index.ts` — расширить `SupportedLanguage`
- `src/app/lib/i18n/index.ts` — импорты, dayjs locale, pluralRule, resources
- `src/app/(pages)/setting/general/page.tsx` — `<SelectItem>` для ru-RU
- `src/locales/{zh-CN,en-US}/common.json` — ключ `language.ru-RU`
- `src/server/lib/` — добавить хелпер для пользовательской локали (например, `getServerLocale(userId)`)
- `src/server/core/agents/langchain/graphs/*.ts` (~6 файлов) — вынести строки в локализуемые ресурсы
- `src/server/service/stockDataService/formatters/MarkdownFormatter.ts` — заменить хардкод `zh-CN`
- `src/server/service/transactionService.ts`, `src/server/service/reportService/{index.ts,reportWorkspace.ts}` — заменить хардкоды
- `src/server/core/business/{transaction.ts,scheduledJob.ts}` — заменить хардкоды
- `src/server/core/agents/claude/engine.ts`, `src/server/core/agents/claude/toolNameMapper.ts` — локализовать отображение имён инструментов
- `electron/main.ts`, `electron/preload.ts`, `electron-builder.yml` — проверить отсутствие хардкодов

**Влияние на производительность:**
- 27 дополнительных JSON-файлов в bundle (статические импорты, ~50-100 KB суммарно)
- i18next инициализируется с тремя ресурсами вместо двух — пренебрежимое влияние на время загрузки

**Влияние на UX:**
- Пользователь видит новый пункт «Русский» в переключателе языка
- После выбора ru-RU весь UI переключается на русский сразу (без перезагрузки)
- Если перевод какого-то ключа отсутствует, i18next fallback вернёт en-US

**Влияние на серверные агенты:**
- Видимые пользователю части AI Insights, рекомендаций, отчётов — на русском
- Внутренние промпты LLM — остаются на английском (минимальный риск для качества работы агентов)
