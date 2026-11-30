import { useCallback, useEffect, useRef, useState } from 'react';
import { MAX_MEDIA_DURATION_SECONDS, MILLISECONDS_PER_SECOND } from '@/shared/constants';
import { ERRORS, type ErrorKey } from '@/shared/errors';

export enum RecordingPhase {
  Idle = 'idle',
  Requesting = 'requesting',
  Recording = 'recording',
  Stopping = 'stopping',
  Ready = 'ready',
}

const CLOCK_REFRESH_INTERVAL_MS = 200;
const RECORDING_DATA_INTERVAL_MS = 250;
const DEFAULT_RECORDING_MIME = 'audio/webm';
const RECORDING_MIME_TYPES = [
  `${DEFAULT_RECORDING_MIME};codecs=opus`,
  'audio/mp4',
  DEFAULT_RECORDING_MIME,
];

export function useRecorder() {
  const [phase, setPhase] = useState(RecordingPhase.Idle);
  const [take, setTake] = useState<{ blob: Blob; duration: number }>();
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<ErrorKey>();
  const session = useRef(0);
  const recorder = useRef<MediaRecorder | undefined>(undefined);
  const stream = useRef<MediaStream | undefined>(undefined);
  const startedAt = useRef(0);
  const duration = useRef(0);

  const releaseStream = useCallback(() => {
    for (const track of stream.current?.getTracks() ?? []) track.stop();
    stream.current = undefined;
  }, []);

  useEffect(
    () => () => {
      session.current++;
      const current = recorder.current;
      if (current && current.state !== 'inactive') current.stop();
      releaseStream();
    },
    [releaseStream]
  );

  const stop = useCallback(() => {
    const current = recorder.current;
    if (current?.state !== 'recording') return;
    duration.current = Math.min(
      (performance.now() - startedAt.current) / MILLISECONDS_PER_SECOND,
      MAX_MEDIA_DURATION_SECONDS
    );
    setSeconds(Math.floor(duration.current));
    setPhase(RecordingPhase.Stopping);
    current.stop();
    releaseStream();
  }, [releaseStream]);

  useEffect(() => {
    if (phase !== RecordingPhase.Recording) return;
    const timer = setInterval(() => {
      const elapsed = Math.floor((performance.now() - startedAt.current) / MILLISECONDS_PER_SECOND);
      setSeconds(elapsed);
      if (elapsed >= MAX_MEDIA_DURATION_SECONDS) stop();
    }, CLOCK_REFRESH_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [phase, stop]);

  async function start() {
    const attempt = ++session.current;
    setTake(undefined);
    setSeconds(0);
    setError(undefined);
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setPhase(RecordingPhase.Idle);
      setError(ERRORS.microphoneUnsupported);
      return;
    }
    setPhase(RecordingPhase.Requesting);
    try {
      const source = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (attempt !== session.current) {
        for (const track of source.getTracks()) track.stop();
        return;
      }
      stream.current = source;
      const preferred = RECORDING_MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type));
      const current = new MediaRecorder(source, preferred ? { mimeType: preferred } : undefined);
      recorder.current = current;
      const chunks: Blob[] = [];
      current.ondataavailable = (event) => {
        if (attempt === session.current && event.data.size) chunks.push(event.data);
      };
      current.onstop = () => {
        if (attempt !== session.current) return;
        releaseStream();
        const blob = new Blob(chunks, { type: current.mimeType || DEFAULT_RECORDING_MIME });
        if (blob.size === 0) {
          setPhase(RecordingPhase.Idle);
          setError(ERRORS.emptyRecording);
          return;
        }
        setTake({ blob, duration: duration.current });
        setPhase(RecordingPhase.Ready);
      };
      current.onerror = () => {
        if (attempt !== session.current) return;
        session.current++;
        releaseStream();
        setPhase(RecordingPhase.Idle);
        setError(ERRORS.interruptedRecording);
      };
      duration.current = 0;
      current.start(RECORDING_DATA_INTERVAL_MS);
      startedAt.current = performance.now();
      setPhase(RecordingPhase.Recording);
    } catch (reason) {
      if (attempt !== session.current) return;
      releaseStream();
      setPhase(RecordingPhase.Idle);
      setError(
        reason instanceof DOMException && reason.name === 'NotAllowedError'
          ? ERRORS.microphoneDenied
          : ERRORS.microphoneMissing
      );
    }
  }

  return { phase, take, seconds, error, start, stop };
}
