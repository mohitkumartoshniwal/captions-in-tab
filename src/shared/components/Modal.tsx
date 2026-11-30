import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { useMessages } from '@/shared/i18n/use-messages';
import { ICON_SIZE } from '@/shared/lib/icon-size';
import { cn } from '@/shared/lib/utils';
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  wide = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  const { t } = useMessages();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn('flex flex-col overflow-hidden', wide && 'w-[min(720px,calc(100%-28px))]')}
      >
        <div className="mb-4 flex shrink-0 items-start justify-between gap-4">
          <div>
            <DialogTitle>{title}</DialogTitle>
            {description && <DialogDescription>{description}</DialogDescription>}
          </div>
          <DialogClose render={<Button variant="icon" />} aria-label={t('close')}>
            <X size={ICON_SIZE.dialog} />
          </DialogClose>
        </div>
        <div data-slot="modal-body" className="min-h-0 overflow-y-auto overscroll-contain">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}
