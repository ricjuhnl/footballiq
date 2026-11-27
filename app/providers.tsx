'use client';

import React, { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from 'react';
import NextLink from 'next/link';
import { useTheme } from 'next-themes';
import { Theme } from '@astryxdesign/core/theme';
import { LinkProvider } from '@astryxdesign/core/Link';
import { themes, defaultThemeSlug } from '../src/astryx-themes';
import { ThemeProvider as NextThemeProvider } from '@/components/theme-provider';

export type StoredScheme = 'light' | 'dark' | null;
export type ResolvedScheme = 'light' | 'dark';

interface ColorSchemeContextValue {
  /** Stored explicit override, or null when following the OS system preference. */
  stored: StoredScheme;
  /** Currently rendered scheme ('light' | 'dark'). */
  resolved: ResolvedScheme;
  /** Toggle between current rendered scheme and its opposite; reverts to system when matching OS. */
  toggle: () => void;
}

const STORAGE_KEY = 'color-scheme';
const schemeListeners = new Set<() => void>();

function notifySchemeListeners() {
  schemeListeners.forEach((listener) => listener());
}

function readStoredScheme(): StoredScheme {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

function subscribeStoredScheme(onStoreChange: () => void) {
  schemeListeners.add(onStoreChange);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      onStoreChange();
    }
  };
  window.addEventListener('storage', handleStorage);
  return () => {
    schemeListeners.delete(onStoreChange);
    window.removeEventListener('storage', handleStorage);
  };
}

function subscribeSystemScheme(onStoreChange: () => void) {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener('change', onStoreChange);
  return () => mq.removeEventListener('change', onStoreChange);
}

function getSystemSchemeSnapshot(): ResolvedScheme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getServerStoredSnapshot(): StoredScheme {
  return null;
}

function getServerSystemSnapshot(): ResolvedScheme {
  return 'light';
}

const ColorSchemeContext = createContext<ColorSchemeContextValue>({
  stored: null,
  resolved: 'light',
  toggle: () => {},
});

export function useColorScheme(): ColorSchemeContextValue {
  return useContext(ColorSchemeContext);
}

function AstryxThemeBridge({ children }: { children: React.ReactNode }) {
  const { setTheme } = useTheme();
  const stored = useSyncExternalStore(
    subscribeStoredScheme,
    readStoredScheme,
    getServerStoredSnapshot,
  );
  const systemPref = useSyncExternalStore(
    subscribeSystemScheme,
    getSystemSchemeSnapshot,
    getServerSystemSnapshot,
  );

  const resolved: ResolvedScheme = stored ?? systemPref;

  // Keep <meta name="color-scheme"> and next-themes (for Sonner Toaster) synced.
  // Never retroactively remove a stored override when systemPref changes.
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (meta) {
      meta.content = stored ?? 'light dark';
    }
    setTheme(stored ?? 'system');
  }, [stored, setTheme]);

  const toggle = useCallback(() => {
    const currentSystem = getSystemSchemeSnapshot();
    const currentStored = readStoredScheme();
    const currentRendered: ResolvedScheme = currentStored ?? currentSystem;
    const target: ResolvedScheme = currentRendered === 'dark' ? 'light' : 'dark';

    // Modern Web Guidance (dark-mode-toggle):
    // If target matches system preference, remove stored value so the site follows OS again.
    // If target differs from system preference, persist the literal override.
    const nextStored: StoredScheme = target === currentSystem ? null : target;
    try {
      if (nextStored === null) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, nextStored);
      }
    } catch {
      // Storage may be blocked; meta update still applies in-memory
    }
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (meta) {
      meta.content = nextStored ?? 'light dark';
    }
    notifySchemeListeners();
  }, []);

  return (
    <ColorSchemeContext.Provider value={{ stored, resolved, toggle }}>
      <Theme theme={themes[defaultThemeSlug]} mode={stored ?? 'system'}>
        <LinkProvider component={NextLink}>{children}</LinkProvider>
      </Theme>
    </ColorSchemeContext.Provider>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <AstryxThemeBridge>{children}</AstryxThemeBridge>
    </NextThemeProvider>
  );
}
