'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@renderer/components/ui/card';
import { Button } from '@renderer/components/ui/button';
import { Input } from '@renderer/components/ui/input';
import { Label } from '@renderer/components/ui/label';
import { PasswordInput } from '../components/password-input';
import { Alert } from '@renderer/components/ui/alert';
import { useAuthStore } from '@renderer/store/auth/store';
import type { RegisterInput } from '@/types/auth';

interface RegisterFormData extends RegisterInput {
  passwordConfirm: string;
}

export function RegisterForm() {
  const { t } = useTranslation('auth');
  const router = useRouter();
  const { setAuth, setLoading, loading, error, setError, setToken } = useAuthStore();

  const [formData, setFormData] = useState<RegisterFormData>({
    username: '',
    password: '',
    passwordConfirm: '',
  });

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    // 验证用户名
    if (formData.username.length < 3) {
      errors.username = t('register.validation.usernameMin');
    } else if (formData.username.length > 30) {
      errors.username = t('register.validation.usernameMax');
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      errors.username = t('register.validation.usernameCharset');
    }

    // 验证密码
    if (formData.password.length < 6) {
      errors.password = t('register.validation.passwordMin');
    }

    // 验证密码确认
    if (formData.password !== formData.passwordConfirm) {
      errors.passwordConfirm = t('register.validation.passwordMismatch');
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: formData.username,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (data.success) {
        // 设置认证状态
        setAuth(data.data.user, data.data.token);

        // 将 token 保存到 cookie(用于 middleware 验证)
        const maxAge = 7 * 24 * 60 * 60; // 7天
        // 在开发环境中不使用 secure 属性(HTTP),生产环境使用 secure(HTTPS)
        const isSecure = window.location.protocol === 'https:';
        const securePart = isSecure ? '; secure' : '';
        document.cookie = `auth_token=${data.data.token}; path=/; max-age=${maxAge}${securePart}; samesite=lax`;

        // 注册成功后跳转到资产页面
        router.push('/asset');
      } else {
        setError(data.message || t('register.failed'));
      }
    } catch (err) {
      setError(t('register.networkError'));
    } finally {
      setLoading(false);
    }
  };

  const isWeakPassword = formData.password.length > 0 && formData.password.length < 6;
  const isMediumPassword = formData.password.length >= 6 && formData.password.length < 10;
  const isStrongPassword = formData.password.length >= 10;

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl">{t('register.title')}</CardTitle>
        <CardDescription>{t('register.description')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <div className="text-sm">{error}</div>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="username">{t('common.username')}</Label>
            <Input
              id="username"
              type="text"
              placeholder={t('common.placeholder.username')}
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              disabled={loading}
            />
            {validationErrors.username && (
              <p className="text-sm text-destructive">{validationErrors.username}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">{t('common.password')}</Label>
            <PasswordInput
              id="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder={t('common.placeholder.password')}
              disabled={loading}
            />
            {formData.password && (
              <div className="space-y-1">
                <div className="flex gap-1">
                  <div
                    className={`h-1 flex-1 rounded ${
                      isWeakPassword
                        ? 'bg-destructive'
                        : isMediumPassword
                          ? 'bg-yellow-500'
                          : 'bg-green-500'
                    }`}
                  />
                  <div
                    className={`h-1 flex-1 rounded ${isMediumPassword || isStrongPassword ? 'bg-yellow-500' : 'bg-muted'}`}
                  />
                  <div
                    className={`h-1 flex-1 rounded ${isStrongPassword ? 'bg-green-500' : 'bg-muted'}`}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {isWeakPassword && t('register.passwordStrength.weak')}
                  {isMediumPassword && t('register.passwordStrength.medium')}
                  {isStrongPassword && t('register.passwordStrength.strong')}
                </p>
              </div>
            )}
            {validationErrors.password && (
              <p className="text-sm text-destructive">{validationErrors.password}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="passwordConfirm">{t('common.passwordConfirm')}</Label>
            <PasswordInput
              id="passwordConfirm"
              value={formData.passwordConfirm}
              onChange={(e) => setFormData({ ...formData, passwordConfirm: e.target.value })}
              placeholder={t('common.placeholder.passwordConfirm')}
              disabled={loading}
            />
            {validationErrors.passwordConfirm && (
              <p className="text-sm text-destructive">{validationErrors.passwordConfirm}</p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? t('register.submitting') : t('register.submit')}
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            注册即表示您同意我们的服务条款和隐私政策
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
