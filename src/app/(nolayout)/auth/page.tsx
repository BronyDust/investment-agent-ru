'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RegisterForm } from './auth-forms/RegisterForm';
import { LoginForm } from './auth-forms/LoginForm';
import { Alert } from '@renderer/components/ui/alert';
import { LanguageSwitcher } from '@renderer/components/language-switcher';

export default function AuthPage() {
  const { t } = useTranslation('auth');
  const [hasUsers, setHasUsers] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => {
    const checkUsers = async () => {
      try {
        const response = await fetch('/api/auth/has-users');
        const data = await response.json();
        if (data.success) {
          setHasUsers(data.data.hasUsers);
          setShowLogin(data.data.hasUsers);
        }
      } catch (err) {
        setError(t('checkUsersFailed'));
      } finally {
        setLoading(false);
      }
    };

    checkUsers();
  }, [t]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-muted-foreground">{t('loading')}</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Alert>
          <div className="text-sm">{error}</div>
        </Alert>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col p-4">
      <div className="flex justify-end">
        <LanguageSwitcher />
      </div>
      <div className="flex flex-1 items-center justify-center">
        {showLogin ? (
          <div className="w-full max-w-md">
            <LoginForm />
            <p className="text-center mt-4 text-sm text-muted-foreground">
              {t('register.switchToRegister')}{' '}
              <button
                type="button"
                onClick={() => setShowLogin(false)}
                className="text-primary hover:underline"
              >
                {t('register.switchToRegisterLink')}
              </button>
            </p>
          </div>
        ) : (
          <div className="w-full max-w-md">
            <RegisterForm />
            {!hasUsers && (
              <p className="text-center mt-4 text-sm text-muted-foreground">
                {t('register.firstAccountHint')}
              </p>
            )}
            {hasUsers && (
              <p className="text-center mt-4 text-sm text-muted-foreground">
                {t('register.switchToLogin')}{' '}
                <button
                  type="button"
                  onClick={() => setShowLogin(true)}
                  className="text-primary hover:underline"
                >
                  {t('register.switchToLoginLink')}
                </button>
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
