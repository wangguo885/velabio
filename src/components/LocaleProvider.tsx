'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Locale, UnitSystem } from '@/lib/clinical/types';

export interface LicenseStatus {
  active: boolean;
  tier: 'free' | 'pro_annual' | 'pro_lifetime' | 'clinic';
  email?: string;
  brand?: string;
  expiresAt?: string | null;
}

interface AppContextValue {
  locale: Locale;
  unitSystem: UnitSystem;
  setLocale: (next: Locale) => void;
  setUnitSystem: (next: UnitSystem) => void;
  license: LicenseStatus;
  refreshLicense: () => Promise<void>;
}

const AppContext = createContext<AppContextValue>({
  locale: 'zh',
  unitSystem: 'SI',
  setLocale: () => {},
  setUnitSystem: () => {},
  license: { active: false, tier: 'free' },
  refreshLicense: async () => {},
});

const LOCALE_KEY = 'velabio.locale.v1';
const UNIT_KEY = 'velabio.units.v1';

export function LocaleProvider({ children }: { children: ReactNode }) {
  // Deterministic SSR default avoids React hydration mismatch warnings
  const [locale, setLocaleState] = useState<Locale>('zh');
  const [unitSystem, setUnitSystemState] = useState<UnitSystem>('SI');
  const [license, setLicense] = useState<LicenseStatus>({ active: false, tier: 'free' });

  const refreshLicense = async () => {
    try {
      const res = await fetch('/api/license/status', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as LicenseStatus;
        setLicense({
          active: Boolean(data.active),
          tier: data.active ? data.tier : 'free',
          email: data.email,
          brand: data.brand,
          expiresAt: data.expiresAt,
        });
      }
    } catch {
      // Keep free fallback cleanly
    }
  };

  useEffect(() => {
    // Priority: ?lang=en|zh -> localStorage -> navigator.language
    const params = new URLSearchParams(window.location.search);
    const urlLang = params.get('lang');
    let nextLocale: Locale | null = null;

    if (urlLang === 'en' || urlLang === 'zh') {
      nextLocale = urlLang;
    } else {
      try {
        const saved = window.localStorage.getItem(LOCALE_KEY);
        if (saved === 'en' || saved === 'zh') nextLocale = saved;
      } catch {}
    }

    if (!nextLocale) {
      const navLang = navigator.language || 'zh-CN';
      nextLocale = /^zh/i.test(navLang) ? 'zh' : 'en';
    }

    setLocaleState(nextLocale);

    let nextUnit: UnitSystem | null = null;
    try {
      const savedUnit = window.localStorage.getItem(UNIT_KEY);
      if (savedUnit === 'SI' || savedUnit === 'US') nextUnit = savedUnit;
    } catch {}
    setUnitSystemState(nextUnit ?? (nextLocale === 'zh' ? 'SI' : 'US'));

    void refreshLicense();
  }, []);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_KEY, next);
    } catch {}
  };

  const setUnitSystem = (next: UnitSystem) => {
    setUnitSystemState(next);
    try {
      window.localStorage.setItem(UNIT_KEY, next);
    } catch {}
  };

  return (
    <AppContext.Provider value={{ locale, unitSystem, setLocale, setUnitSystem, license, refreshLicense }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  return useContext(AppContext);
}
