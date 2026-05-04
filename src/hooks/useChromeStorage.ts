import { useState, useEffect, useCallback } from 'react';
import type { CatSettings, CatVariant } from '../types';
import { DEFAULT_SETTINGS } from '../types';

export function useChromeStorage() {
  const [settings, setSettings] = useState<CatSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    chrome.storage.sync.get(
      DEFAULT_SETTINGS as unknown as { [key: string]: unknown },
      (result) => {
        setSettings({
          variant: (result.variant as CatVariant) ?? DEFAULT_SETTINGS.variant,
          speedMultiplier: (result.speedMultiplier as number) ?? DEFAULT_SETTINGS.speedMultiplier,
          enabled: (result.enabled as boolean) ?? DEFAULT_SETTINGS.enabled,
        });
        setLoading(false);
      },
    );
  }, []);

  useEffect(() => {
    const listener = (changes: Record<string, chrome.storage.StorageChange>) => {
      setSettings((prev) => {
        const next = { ...prev };
        if (changes.variant) next.variant = changes.variant.newValue as CatVariant;
        if (changes.speedMultiplier) next.speedMultiplier = changes.speedMultiplier.newValue as number;
        if ('enabled' in changes) next.enabled = changes.enabled.newValue as boolean;
        return next;
      });
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, []);

  const updateSettings = useCallback((partial: Partial<CatSettings>) => {
    chrome.storage.sync.set(partial as { [key: string]: unknown });
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  return { settings, loading, updateSettings };
}
