import { Database, HardDrive, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatMiB } from '@/shared/format-size';
import { useMessages } from '@/shared/i18n/use-messages';
import { ICON_SIZE } from '@/shared/lib/icon-size';
import { DestructiveConfirmation } from './DestructiveConfirmation';
import { useStorageSettings } from './use-storage-settings';

export function StorageSettings({ open, busy }: { open: boolean; busy: boolean }) {
  const {
    storage,
    modelCacheExists,
    canRequestPersistence,
    persistencePending,
    persistenceMessage,
    requestPersistence,
    clearModels,
    clearing,
    error,
  } = useStorageSettings(open);
  const { t } = useMessages();
  const bytes = (size: number) =>
    size ? t('storageMB', { size: formatMiB(size) }) : t('unavailable');
  return (
    <>
      <section>
        <h3 className="mb-3 text-sm font-bold">{t('modelCache')}</h3>
        <div className="flex items-center gap-3 rounded-lg border border-border p-3.5 max-[560px]:flex-wrap max-[560px]:items-start max-[560px]:[&>button]:w-full [&>svg]:shrink-0 [&>svg]:text-primary">
          <Database />
          <div className="min-w-0 flex-1 text-sm">
            <strong>{modelCacheExists ? t('cacheAvailable') : t('cacheMissing')}</strong>
            <p className="mt-1 text-xs text-muted-foreground">{t('cacheDescription')}</p>
          </div>
          <DestructiveConfirmation
            trigger={
              <Button variant="destructiveOutline" disabled={busy || clearing || !modelCacheExists}>
                <Trash2 size={ICON_SIZE.destructive} />
                {t('clearModels')}
              </Button>
            }
            title={t('clearModelsTitle')}
            description={t('clearModelsDescription')}
            action={t('clearModels')}
            onConfirm={clearModels}
          />
        </div>
      </section>
      <section>
        <h3 className="mb-3 text-sm font-bold">{t('browserStorage')}</h3>
        <div className="flex items-center gap-3 rounded-lg border border-border p-3.5 max-[560px]:flex-wrap max-[560px]:items-start max-[560px]:[&>button]:w-full [&>svg]:shrink-0 [&>svg]:text-primary">
          <HardDrive />
          <div className="min-w-0 flex-1 text-sm">
            <strong>
              {t('storageEstimate', { usage: bytes(storage.usage), quota: bytes(storage.quota) })}
            </strong>
            <p className="mt-1 text-xs text-muted-foreground">
              {storage.persisted
                ? t('persistenceEnabled')
                : canRequestPersistence
                  ? t('storageEviction')
                  : t('persistenceUnsupported')}
            </p>
          </div>
          {!storage.persisted && canRequestPersistence && (
            <Button variant="outline" disabled={persistencePending} onClick={requestPersistence}>
              {persistencePending ? t('requestingStorage') : t('requestStorage')}
            </Button>
          )}
        </div>
        <p className="mt-2 text-xs text-muted-foreground" role="status">
          {persistenceMessage && t(persistenceMessage)}
        </p>
        <p className="mt-2 text-xs text-muted-foreground">{t('storageFinePrint')}</p>
      </section>
      {error && (
        <p className="mt-2 text-xs text-muted-foreground" role="alert">
          {t(error)}
        </p>
      )}
    </>
  );
}
