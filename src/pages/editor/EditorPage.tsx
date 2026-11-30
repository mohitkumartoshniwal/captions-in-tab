import { cn } from '@/shared/lib/utils';
import { isVideoType } from '@/shared/media/media';
import { MediaKind } from '@/shared/media/media-types';
import type { Project, Segment } from '@/shared/transcription/project-types';
import { EditorHeader } from './components/EditorHeader';
import { MediaPlayback } from './components/MediaPlayback';
import { TranscriptPanel } from './components/transcript/TranscriptPanel';
import { usePlayback } from './use-playback';

export function EditorPage({
  project,
  mediaUrl,
  mediaType,
  onBack,
  onChange,
  onDownload,
}: {
  project: Project;
  mediaUrl: string;
  mediaType: string;
  onBack: () => void;
  onChange: (project: Project) => void;
  onDownload: () => void;
}) {
  const playback = usePlayback(project.segments);
  const video = isVideoType(mediaType);

  function updateSegment(id: string, patch: Partial<Segment>) {
    onChange({
      ...project,
      segments: project.segments.map((segment) =>
        segment.id === id ? { ...segment, ...patch } : segment
      ),
    });
  }

  return (
    <main className="mx-auto w-[min(1120px,calc(100%-40px))] flex-1 pt-6 pb-12 max-[800px]:pt-3 max-[560px]:w-[calc(100%-24px)]">
      <EditorHeader
        project={project}
        onBack={onBack}
        onRename={(name) => onChange({ ...project, name })}
        onDownload={onDownload}
      />
      <div
        className={cn(
          'grid min-h-[640px] grid-cols-[minmax(0,1fr)] overflow-hidden rounded-xl border border-border bg-card',
          video && 'min-[801px]:grid-cols-[minmax(320px,42%)_minmax(0,1fr)]'
        )}
      >
        <MediaPlayback
          url={mediaUrl}
          kind={video ? MediaKind.Video : MediaKind.Audio}
          caption={playback.active?.text}
          showCaption={project.hasTimestamps}
          attach={playback.attach}
          onTime={playback.setTime}
        />
        <TranscriptPanel
          video={video}
          segments={project.segments}
          timed={project.hasTimestamps}
          activeId={playback.active?.id}
          onSeek={playback.seek}
          onChange={updateSegment}
        />
      </div>
    </main>
  );
}
