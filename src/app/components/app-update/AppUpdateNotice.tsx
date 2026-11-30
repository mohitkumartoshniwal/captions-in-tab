import { Button } from '@/components/ui/button';
import { useMessages } from '@/shared/i18n/use-messages';
import { useAppUpdate } from './use-app-update';

export function AppUpdateNotice({ allowed }: { allowed: boolean }) {
  const update = useAppUpdate();
  const { t } = useMessages();
  if (!update.available || !allowed) return null;
  return (
    <div className="mx-auto mt-3 flex w-[min(1120px,calc(100%-40px))] flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg border border-border bg-card px-3 py-2.5 text-sm max-[560px]:w-[calc(100%-24px)]">
      <span role="status">{t('updateNotice')}</span>
      <Button variant="outline" size="sm" disabled={update.updating} onClick={update.apply}>
        {update.updating ? t('updating') : t('reloadUpdate')}
      </Button>
    </div>
  );
}
