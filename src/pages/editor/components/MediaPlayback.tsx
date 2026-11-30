import type { RefCallback } from 'react';
import { useMessages } from '@/shared/i18n/use-messages';
import { MediaKind } from '@/shared/media/media-types';

export function MediaPlayback({
  url,
  kind,
  caption,
  showCaption,
  attach,
  onTime,
}: {
  url: string;
  kind: MediaKind;
  caption?: string;
  showCaption: boolean;
  attach: RefCallback<HTMLMediaElement>;
  onTime: (seconds: number) => void;
}) {
  const video = kind === MediaKind.Video;
  const { t } = useMessages();
  return (
    <section
      className={
        video
          ? 'min-w-0 self-start bg-zinc-950'
          : 'flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border px-4 py-2'
      }
      aria-label={t('mediaPlayback')}
    >
      {video ? (
        // biome-ignore lint/a11y/useMediaCaption: The editor displays its synchronized caption preview below the player.
        <video
          className="block max-h-[520px] w-full"
          ref={attach}
          src={url}
          controls
          onTimeUpdate={(event) => onTime(event.currentTarget.currentTime)}
        />
      ) : (
        // biome-ignore lint/a11y/useMediaCaption: The editor displays synchronized captions alongside the player.
        <audio
          className="w-[min(100%,360px)]"
          ref={attach}
          src={url}
          controls
          onTimeUpdate={(event) => onTime(event.currentTarget.currentTime)}
        />
      )}
      {showCaption && (
        <div
          className={
            video
              ? 'border-t border-zinc-700 bg-zinc-900 px-4 py-2.5 text-center font-semibold text-white'
              : 'min-w-[min(100%,220px)] flex-1 rounded border-l-2 border-primary bg-muted px-2.5 py-1.5'
          }
        >
          <span
            className={
              video
                ? 'text-xs font-semibold text-zinc-300'
                : 'text-xs font-semibold text-muted-foreground'
            }
          >
            {t('captionPlayhead')}
          </span>
          <p data-testid="caption-preview" dir="auto" className="mt-0.5 text-sm wrap-anywhere">
            {caption || t('noCurrentCaption')}
          </p>
        </div>
      )}
    </section>
  );
}
