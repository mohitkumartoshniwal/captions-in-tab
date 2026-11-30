import { FileAudio, Mic, Play, Upload, Video } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ACCEPTED_EXTENSIONS, LIMITS } from '@/shared/constants';
import { formatMiB } from '@/shared/format-size';
import { useMessages } from '@/shared/i18n/use-messages';
import { ICON_SIZE } from '@/shared/lib/icon-size';
import { MediaKind, type SelectedMedia, SourceType } from '@/shared/media/media-types';

export function MediaSourcePicker({
  media,
  onFile,
  onRecord,
  onSample,
  loadingSample,
}: {
  media?: SelectedMedia;
  onFile: (file: File) => void;
  onRecord: () => void;
  onSample: (kind: MediaKind) => void;
  loadingSample?: MediaKind;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const { t } = useMessages();
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: The Choose file button is the keyboard equivalent of dropping a file here.
    <div
      data-dragging={dragging}
      className="rounded-[10px] border border-dashed border-input px-6 pt-11 pb-7 text-center motion-safe:transition-colors data-[dragging=true]:border-primary data-[dragging=true]:bg-primary/5 max-[560px]:px-3 max-[560px]:pt-8 max-[560px]:pb-5"
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const picked = e.dataTransfer.files[0];
        if (picked) onFile(picked);
      }}
    >
      <input
        ref={input}
        hidden
        type="file"
        accept={ACCEPTED_EXTENSIONS}
        onChange={(e) => {
          const picked = e.target.files?.[0];
          if (picked) onFile(picked);
          e.currentTarget.value = '';
        }}
      />
      <div className="mx-auto mb-3.5 grid size-11 place-items-center rounded-[10px] bg-muted text-primary">
        <Upload size={ICON_SIZE.feature} />
      </div>
      <h2 className="mb-2 text-[1.05rem] font-bold">
        {media?.sourceType === SourceType.Recording
          ? t('recordingReady')
          : (media?.name ?? t('dropzone'))}
      </h2>
      <p className="mb-5 text-sm text-muted-foreground">
        {media
          ? t('mediaReady', { size: formatMiB(media.blob.size) })
          : t('mediaLimits', { audio: LIMITS.audioMiB, video: LIMITS.videoMiB })}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2 max-[560px]:flex-col max-[560px]:[&>button]:w-full">
        <Button variant="default" onClick={() => input.current?.click()}>
          <FileAudio size={ICON_SIZE.action} />
          {media ? t('replaceFile') : t('chooseFile')}
        </Button>
        <Button variant="outline" onClick={onRecord}>
          <Mic size={ICON_SIZE.action} />
          {t('recordMicrophone')}
        </Button>
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-x-3">
        <Button
          variant="plain"
          className="gap-1.5 text-sm font-semibold text-primary"
          disabled={Boolean(loadingSample)}
          onClick={() => onSample(MediaKind.Audio)}
        >
          <Play size={ICON_SIZE.compact} aria-hidden="true" />
          {loadingSample === MediaKind.Audio ? t('loadingAudio') : t('sampleAudio')}
        </Button>
        <Button
          variant="plain"
          className="gap-1.5 text-sm font-semibold text-primary"
          disabled={Boolean(loadingSample)}
          onClick={() => onSample(MediaKind.Video)}
        >
          <Video size={ICON_SIZE.compact} aria-hidden="true" />
          {loadingSample === MediaKind.Video ? t('loadingVideo') : t('sampleVideo')}
        </Button>
      </div>
    </div>
  );
}
