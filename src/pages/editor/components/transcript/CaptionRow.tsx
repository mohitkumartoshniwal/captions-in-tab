import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { isValidSegment } from '@/pages/editor/export';
import { TIME_INPUT_STEP_SECONDS } from '@/shared/constants';
import { useMessages } from '@/shared/i18n/use-messages';
import { formatPlaybackTime } from '@/shared/time';
import type { Segment } from '@/shared/transcription/project-types';

const TIMESTAMP_FIELDS = [
  { name: 'start', label: 'timestampStart' },
  { name: 'end', label: 'timestampEnd' },
] as const;

export function CaptionRow({
  segment,
  active,
  timed,
  onSeek,
  onChange,
}: {
  segment: Segment;
  active: boolean;
  timed: boolean;
  onSeek: (seconds: number) => void;
  onChange: (patch: Partial<Segment>) => void;
}) {
  const valid = isValidSegment(segment);
  const { t } = useMessages();
  return (
    <article
      data-active={active}
      data-timed={timed}
      className="grid gap-2.5 rounded-lg border border-transparent border-b-border p-2.5 hover:bg-muted data-[active=true]:border-primary/25 data-[active=true]:bg-primary/10 min-[561px]:data-[timed=true]:grid-cols-[136px_minmax(0,1fr)]"
    >
      {timed && (
        <div className="grid grid-cols-2 gap-1.5">
          <Button
            variant="outline"
            size="sm"
            className="col-span-full justify-self-start"
            disabled={!Number.isFinite(segment.start) || segment.start < 0}
            aria-label={t('jumpToSeconds', { seconds: segment.start })}
            title={t('jumpTitle')}
            onClick={() => onSeek(segment.start)}
          >
            {t('jumpToTime', { time: formatPlaybackTime(segment.start) })}
          </Button>
          {TIMESTAMP_FIELDS.map(({ name, label }) => (
            <label
              className="text-xs text-muted-foreground"
              key={name}
              htmlFor={`${name}-${segment.id}`}
            >
              {t(label)}
              <Input
                id={`${name}-${segment.id}`}
                type="number"
                className="mt-1 h-[34px] px-1.5 text-xs tabular-nums"
                min={0}
                step={TIME_INPUT_STEP_SECONDS}
                value={segment[name]}
                aria-invalid={!valid}
                onChange={(event) => onChange({ [name]: Number(event.target.value) })}
              />
            </label>
          ))}
        </div>
      )}
      <Textarea
        dir="auto"
        className="min-h-16 resize-y border-transparent bg-transparent p-2 leading-normal shadow-none hover:border-border dark:bg-transparent"
        aria-label={t('captionText')}
        value={segment.text}
        onChange={(event) => onChange({ text: event.target.value })}
      />
    </article>
  );
}
