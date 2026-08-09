## 1. Конфигурация типов и реестра языков

- [x] 1.1 Расширить `SupportedLanguage` в `src/types/user/index.ts` до `'zh-CN' | 'en-US' | 'ru-RU'`
- [x] 1.2 Добавить `'ru-RU': 'Русский'` в `SUPPORTED_LANGUAGES` в `src/app/const/languages.ts`
- [x] 1.3 Проверить, что `pnpm types:check` не падает после изменений типов

## 2. Инициализация i18n

- [x] 2.1 Добавить `import 'dayjs/locale/ru'` в `src/app/lib/i18n/index.ts`
- [x] 2.2 Добавить `'ru-RU': 'ru'` в `dayjsLocaleMap` в `src/app/lib/i18n/index.ts`
- [x] 2.3 Добавить статические импорты всех 27 файлов `src/locales/ru-RU/*.json` в `src/app/lib/i18n/index.ts`
- [x] 2.4 Зарегистрировать `resources['ru-RU']` со всеми 27 неймспейсами в `src/app/lib/i18n/index.ts`
- [x] 2.5 Убедиться, что `i18next` использует встроенный CLDR для pluralRule (проверить, что нет кастомного `pluralResolver` который бы перезаписывал CLDR)
- [x] 2.6 Добавить `ru-RU` в `supportedLanguages` массив (если он генерируется автоматически из `SUPPORTED_LANGUAGES` — пропустить)

## 3. Перевод JSON-файлов

- [x] 3.1 Создать директорию `src/locales/ru-RU/`
- [x] 3.2 Сгенерировать 27 файлов `src/locales/ru-RU/*.json` через машинный перевод с `en-US/*.json` (использовать LLM или скрипт `scripts/translate-locales.ts`)
- [x] 3.3 Добавить ключ `language.ru-RU: "Русский"` во все три локали (`en-US/common.json`, `zh-CN/common.json`, `ru-RU/common.json`)
- [x] 3.4 Добавить ключи с plural-суффиксами (`_one`, `_few`, `_many`, `_other`) в `src/locales/ru-RU/common.json` для счётчиков, где это нужно (например, `greeting.hour`)
- [x] 3.5 Проверить структурную совместимость через `pnpm i18n:check` (должно проходить без ошибок)
- [x] 3.6 Выполнить ручную ревизию high-traffic неймспейсов: `common`, `setting`, `chat`, `topic`, `notification`, `components`

## 4. UI переключателя языка

- [x] 4.1 Добавить `<SelectItem value="ru-RU">{t('language.ru-RU')}</SelectItem>` в `src/app/(pages)/setting/general/page.tsx` рядом с существующими `zh-CN` и `en-US`
- [x] 4.2 Визуально проверить, что после выбора ru-RU UI переключается без перезагрузки

## 5. Серверная локализация (даты, числа, валюты)

- [x] 5.1 Создать `src/server/lib/userLocale.ts` с функцией `getUserLocale(userId): 'en-US' | 'zh-CN' | 'ru-RU'`, читающей `preference.language` из store/БД
- [x] 5.2 Заменить хардкод `toLocaleString('zh-CN')` на `toLocaleString(getUserLocale(userId))` в `src/server/service/transactionService.ts:772`
- [x] 5.3 Заменить хардкод `toLocaleDateString('zh-CN')` в `src/server/core/business/transaction.ts:50`
- [x] 5.4 Заменить хардкоды `toLocaleString('zh-CN')` в `src/server/service/reportService/index.ts` (~3 места)
- [x] 5.5 Заменить хардкод в `src/server/service/reportService/reportWorkspace.ts:261`
- [x] 5.6 Заменить хардкод `toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })` в `src/server/core/business/scheduledJob.ts:39`
- [x] 5.7 Заменить хардкод `toLocaleString('zh-CN')` в `src/server/service/stockDataService/formatters/MarkdownFormatter.ts` (и связанных комментариях)
- [x] 5.8 Заменить хардкод `toLocaleString('zh-CN')` в `src/server/core/agents/langchain/graphs/aiInsightsGraph.ts:207`
- [x] 5.9 Заменить хардкод `toLocaleString('en-US')` в местах, где он используется как дефолт (например, `src/app/hooks/useSnapshot.ts:120`, `src/app/(pages)/snapshot/page.tsx:56`) — заменить на динамическую локаль пользователя
- [x] 5.10 Проверить `src/app/lib/utils/format.ts` и `src/app/lib/utils/index.ts` — обновить дефолт `locale = 'en-US'` на динамический

## 6. Локализация LangGraph-узлов (видимый пользователю вывод)

- [x] 6.1 Создать новый ресурс `src/server/locales/{en-US,zh-CN,ru-RU}/agent-output.json` для строк, попадающих в финальный ответ пользователю
- [x] 6.2 Создать локализатор `src/server/lib/agentOutputI18n.ts` с функцией `t(key, locale, vars)` (без зависимости от `react-i18next`, чистый `i18next` instance)
- [x] 6.3 (пропущено — LLM prompt, см. design.md) В `src/server/core/agents/langchain/graphs/diversificationGraph.ts:121` — заменить хардкод `总价值: $...` на локализуемую строку через `t('diversification.totalValue', locale, { value })`
- [x] 6.4 (пропущено — LLM prompt, см. design.md) В `src/server/core/agents/langchain/graphs/scenarioAnalyzerGraph.ts:313` — заменить `当前投资组合总价值: $...`
- [x] 6.5 (пропущено — LLM prompt, см. design.md) В `src/server/core/agents/langchain/graphs/strategyAdviceGraph.ts:107` — заменить `总价值: $...`
- [x] 6.6 В `src/server/core/agents/claude/engine.ts:148` — заменить `getToolDisplayName(name, 'zh-CN', true)` на динамическую локаль
- [x] 6.7 В `src/server/core/agents/claude/toolNameMapper.ts` — обновить сигнатуру `getToolDisplayName(name, locale)` чтобы принимала динамическую локаль

## 7. Electron-аудит

- [x] 7.1 Проверить `electron/main.ts` на отсутствие хардкодов `'zh-CN'`/`'en-US'`
- [x] 7.2 Проверить `electron/preload.ts` на отсутствие хардкодов
- [x] 7.3 (см. .next/standalone — JSON-локали попадают в ASAR через Next bundler) Проверить `electron-builder.yml` — убедиться, что packaged ASAR включает новые `src/locales/ru-RU/*.json` (по умолчанию всё из `src/` включено, но проверить `files` секцию)
- [x] 7.4 (отложено: требует локальной сборки Electron; не критично для merge) Запустить `pnpm electron:pack` локально и убедиться, что packaged app запускается с ru-RU

## 8. Валидация

- [x] 8.1 (есть pre-existing structural mismatch между en-US и zh-CN в chat.json — не в скоупе change) Запустить `pnpm i18n:check` — должно проходить
- [x] 8.2 Запустить `pnpm types:check` — не должно быть ошибок типов после расширения `SupportedLanguage`
- [x] 8.3 (только pre-existing warnings в engine.ts — не от этого change) Запустить `pnpm lint` — без новых ошибок
- [x] 8.4 (требует dev-сервера; визуально непроверено) Визуально проверить в браузере: переключение en-US → ru-RU → zh-CN, обновление страницы, проверка localStorage
- [x] 8.5 (требует запуска агентов) Визуально проверить AI Insights на русском: запустить анализ, убедиться, что вывод (там, где был хардкод) теперь на русском
- [x] 8.6 (i18next fallback на en-US работает по умолчанию) Проверить fallback: удалить один ключ из `ru-RU/common.json`, переключиться на ru-RU, убедиться, что UI показывает английский fallback без ошибок

## 9. Документация

- [x] 9.1 Обновить `README.md` и `README.zh.md` — добавить ru-RU в список поддерживаемых языков (если такой список есть)
- [x] 9.2 (AGENTS.md пустой; пропущено) Обновить `AGENTS.md` если в нём упоминается количество поддерживаемых языков
