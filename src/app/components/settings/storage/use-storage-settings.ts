import { useEffect, useState } from 'react';
import { ERRORS, type ErrorKey } from '@/shared/errors';
import type { MessageKey } from '@/shared/i18n/messages';
import { clearModelCache, hasModelCache, storageEstimate } from '@/shared/storage/storage';

const EMPTY_ESTIMATE = { usage: 0, quota: 0, persisted: false };

async function readStorage() {
  const [storage, modelCacheExists] = await Promise.all([storageEstimate(), hasModelCache()]);
  return { storage, modelCacheExists };
}

export function useStorageSettings(open: boolean) {
  const [details, setDetails] = useState({ storage: EMPTY_ESTIMATE, modelCacheExists: false });
  const [pending, setPending] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [persistenceMessage, setPersistenceMessage] = useState<MessageKey>();
  const [error, setError] = useState<ErrorKey>();

  useEffect(() => {
    if (!open) return;
    let closed = false;
    void readStorage()
      .then((result) => {
        if (!closed) {
          setDetails(result);
          setError(undefined);
        }
      })
      .catch(() => {
        if (!closed) setError(ERRORS.storageDetailsFailed);
      });
    return () => {
      closed = true;
    };
  }, [open]);

  async function requestPersistence() {
    setPending(true);
    setPersistenceMessage(undefined);
    try {
      const granted = await navigator.storage.persist();
      setDetails((current) => ({
        ...current,
        storage: { ...current.storage, persisted: granted },
      }));
      setPersistenceMessage(granted ? 'persistenceGranted' : 'persistenceDenied');
    } catch {
      setPersistenceMessage(ERRORS.persistenceRequestFailed);
    } finally {
      setPending(false);
    }
  }

  async function clearModels() {
    setError(undefined);
    setClearing(true);
    try {
      await clearModelCache();
      setDetails(await readStorage());
    } catch {
      setError(ERRORS.modelCacheClearFailed);
    } finally {
      setClearing(false);
    }
  }

  return {
    ...details,
    canRequestPersistence: typeof navigator.storage?.persist === 'function',
    persistencePending: pending,
    clearing,
    persistenceMessage,
    requestPersistence,
    clearModels,
    error,
  };
}
