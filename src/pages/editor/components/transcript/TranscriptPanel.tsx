import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Alert } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { useMessages } from '@/shared/i18n/use-messages';
import { ICON_SIZE } from '@/shared/lib/icon-size';
import { cn } from '@/shared/lib/utils';
import type { Segment } from '@/shared/transcription/project-types';
import { CaptionRow } from './CaptionRow';

export function TranscriptPanel({
  video,
  segments,
  timed,
  activeId,
  onSeek,
  onChange,
}: {
  video: boolean;
  segments: Segment[];
  timed: boolean;
  activeId?: string;
  onSeek: (seconds: number) => void;
  onChange: (id: string, patch: Partial<Segment>) => void;
}) {
  const [query, setQuery] = useState('');
  const searchTerm = query.trim().toLowerCase();
  const visible = useMemo(
    () => segments.filter((segment) => segment.text.toLowerCase().includes(searchTerm)),
    [segments, searchTerm]
  );

  const { t } = useMessages();
  return (
    <section
      className={cn(
        'flex h-[640px] min-w-0 flex-col max-[800px]:h-[620px]',
        video && 'max-[800px]:border-t min-[801px]:border-l'
      )}
    >
      <div className="flex min-h-[70px] items-center justify-between gap-3 border-b border-border px-4 py-3 max-[560px]:flex-col max-[560px]:items-start">
        <div>
          <h2 className="text-base font-bold">
            {timed ? t('subtitleEditor') : t('transcriptEditor')}
          </h2>
          <span className="text-xs text-muted-foreground" aria-live="polite">
            {searchTerm
              ? t('segmentMatches', { visible: visible.length, total: segments.length })
              : t(segments.length === 1 ? 'singleSegment' : 'segmentCount', {
                  count: segments.length,
                })}
          </span>
        </div>
        <label
          data-testid="transcript-search-field"
          className="flex h-9 items-center gap-2 rounded-lg border border-border px-2.5 text-muted-foreground focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20 max-[560px]:w-full"
          htmlFor="transcript-search"
        >
          <Search className="shrink-0" size={ICON_SIZE.action} aria-hidden="true" />
          <Input
            className="h-auto min-h-0 w-[130px] border-0 bg-transparent p-0 dark:bg-transparent max-[560px]:w-full"
            id="transcript-search"
            focusRing={false}
            aria-label={t('searchTranscript')}
            placeholder={t('searchTranscript')}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>
      {!timed && (
        <Alert className="mx-4 mt-3 border-primary/25 bg-primary/10" role="status">
          {t('withoutTimestamps')}
        </Alert>
      )}
      <div className="flex-1 overflow-auto p-2.5">
        {visible.map((segment) => (
          <CaptionRow
            key={segment.id}
            segment={segment}
            active={activeId === segment.id}
            timed={timed}
            onSeek={onSeek}
            onChange={(patch) => onChange(segment.id, patch)}
          />
        ))}
        {visible.length === 0 && (
          <div className="p-10 text-center text-muted-foreground">{t('noMatches')}</div>
        )}
      </div>
    </section>
  );
}
