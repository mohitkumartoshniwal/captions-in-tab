import { useCallback, useRef, useState } from 'react';
import type { Segment } from '@/shared/transcription/project-types';

export function usePlayback(segments: Segment[]) {
  const media = useRef<HTMLMediaElement | null>(null);
  const [time, setTime] = useState(0);
  const attach = useCallback((element: HTMLMediaElement | null) => {
    media.current = element;
  }, []);
  const active = segments.find((segment) => time >= segment.start && time < segment.end);

  function seek(seconds: number) {
    if (media.current) media.current.currentTime = seconds;
  }

  return { active, attach, seek, setTime };
}
