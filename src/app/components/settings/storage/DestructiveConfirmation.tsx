import { AlertDialog } from '@base-ui/react/alert-dialog';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { useMessages } from '@/shared/i18n/use-messages';

export function DestructiveConfirmation({
  trigger,
  title,
  description,
  action,
  onConfirm,
}: {
  trigger: ReactElement;
  title: string;
  description: string;
  action: string;
  onConfirm: () => void | Promise<void>;
}) {
  const { t } = useMessages();
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger render={trigger} />
      <AlertDialog.Portal>
        <AlertDialog.Backdrop
          className="fixed inset-0 z-50 bg-[var(--dialog-overlay)]"
          data-slot="alert-dialog-overlay"
        />
        <AlertDialog.Popup
          className="fixed top-1/2 left-1/2 z-[51] max-h-[85dvh] w-[min(520px,calc(100%-28px))] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-xl border border-[var(--dialog-border)] bg-[var(--dialog-surface)] p-5 shadow-2xl max-[560px]:p-4"
          data-slot="alert-dialog-content"
        >
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <AlertDialog.Title className="mb-1 text-lg font-semibold">{title}</AlertDialog.Title>
              <AlertDialog.Description className="text-sm text-muted-foreground">
                {description}
              </AlertDialog.Description>
            </div>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <AlertDialog.Close render={<Button variant="outline" />}>
              {t('cancel')}
            </AlertDialog.Close>
            <AlertDialog.Close
              render={<Button variant="destructive" />}
              onClick={() => void onConfirm()}
            >
              {action}
            </AlertDialog.Close>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
