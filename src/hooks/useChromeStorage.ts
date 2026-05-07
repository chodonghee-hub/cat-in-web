import { useState, useEffect, useCallback } from 'react';
import type { CatSettings, CatVariant, CatMode } from '../types';
import { DEFAULT_SETTINGS } from '../types';

export function useChromeStorage() {
  const [settings, setSettings] = useState<CatSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      chrome.storage.sync.get(
        DEFAULT_SETTINGS as unknown as { [key: string]: unknown },
        (result) => {
          if (chrome.runtime.lastError) { setLoading(false); return; }
          setSettings({
            variant: (result.variant as CatVariant) ?? DEFAULT_SETTINGS.variant,
            speedMultiplier: (result.speedMultiplier as number) ?? DEFAULT_SETTINGS.speedMultiplier,
            enabled: (result.enabled as boolean) ?? DEFAULT_SETTINGS.enabled,
            catMode: (result.catMode as CatMode) ?? DEFAULT_SETTINGS.catMode,
          });
          setLoading(false);
        },
      );
    } catch {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const listener = (changes: Record<string, chrome.storage.StorageChange>) => {
      try {
        setSettings((prev) => {
          const next = { ...prev };
          if (changes.variant) next.variant = changes.variant.newValue as CatVariant;
          if (changes.speedMultiplier) next.speedMultiplier = changes.speedMultiplier.newValue as number;
          if ('enabled' in changes) next.enabled = changes.enabled.newValue as boolean;
          if (changes.catMode) next.catMode = changes.catMode.newValue as CatMode;
          return next;
        });
      } catch { /* context invalidated — ignore */ }
    };
    try {
      chrome.storage.onChanged.addListener(listener);
      return () => { try { chrome.storage.onChanged.removeListener(listener); } catch { /* ignore */ } };
    } catch {
      return () => {};
    }
  }, []);

  const updateSettings = useCallback((partial: Partial<CatSettings>) => {
    try { chrome.storage.sync.set(partial as { [key: string]: unknown }); } catch { /* ignore */ }
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  return { settings, loading, updateSettings };
}
