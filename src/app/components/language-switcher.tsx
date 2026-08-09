'use client';

import { Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18nInstance, { supportedLanguages } from '@renderer/lib/i18n';
import { SUPPORTED_LANGUAGES, SupportedLanguage } from '@renderer/const/languages';
import { useUserStore } from '@renderer/store/user';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@renderer/components/ui/select';

/**
 * Compact language switcher used on screens that don't have a
 * dedicated settings page (e.g. auth/onboarding). When the user
 * picks a language we:
 *   - call `i18n.changeLanguage()` for immediate UI refresh;
 *   - update the persisted Zustand preference so the choice survives
 *     a reload (the Zustand persist middleware writes to localStorage
 *     even if the server-side `updatePreference` call fails because
 *     the user is not authenticated yet — e.g. on the auth screen).
 */
export function LanguageSwitcher({
  className,
  align = 'right',
}: {
  className?: string;
  align?: 'left' | 'right';
}) {
  const { t } = useTranslation();
  const currentLanguage = (i18nInstance.language ||
    SUPPORTED_LANGUAGES[supportedLanguages[0]]) as SupportedLanguage;
  const updatePreference = useUserStore((s) => s.updatePreference);

  const handleLanguageChange = async (value: string) => {
    const newLanguage = value as SupportedLanguage;
    await i18nInstance.changeLanguage(newLanguage);
    // Persist preference — may fail silently when the user is not
    // authenticated yet (e.g. on the auth screen). The Zustand
    // persist middleware still mirrors the change to localStorage.
    try {
      await updatePreference({ language: newLanguage });
    } catch {
      // ignore — localStorage mirror is enough for unauthenticated users
    }
  };

  return (
    <div
      className={`flex items-center gap-2 ${align === 'right' ? 'justify-end' : 'justify-start'} ${className ?? ''}`}
    >
      <Globe className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
      <Select value={currentLanguage} onValueChange={handleLanguageChange}>
        <SelectTrigger
          aria-label={t('general.language', { defaultValue: 'Language' })}
          className="h-9 w-[160px] bg-background"
        >
          <SelectValue placeholder={currentLanguage} />
        </SelectTrigger>
        <SelectContent>
          {supportedLanguages.map((lang: SupportedLanguage) => (
            <SelectItem key={lang} value={lang}>
              {t(`language.${lang}`, { defaultValue: SUPPORTED_LANGUAGES[lang] })}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export default LanguageSwitcher;
