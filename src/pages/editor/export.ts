import { MAX_CAPTION_FILENAME_LENGTH } from '@/shared/constants';
import { AppError, ERRORS } from '@/shared/errors';
import { formatTimestamp } from '@/shared/time';
import { CaptionFormat, type Project, type Segment } from '@/shared/transcription/project-types';

function captionFilename(name: string) {
  return (
    name
      .replace(/[^a-z0-9-_]+/gi, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, MAX_CAPTION_FILENAME_LENGTH) || 'captions'
  );
}

export function isValidSegment(segment: Segment) {
  return (
    Number.isFinite(segment.start) &&
    Number.isFinite(segment.end) &&
    segment.start >= 0 &&
    segment.end > segment.start
  );
}
function timedSegments(segments: Segment[]) {
  if (!segments.every(isValidSegment)) throw new AppError(ERRORS.invalidTimestamps);
  return [...segments].sort((a, b) => a.start - b.start);
}

export function toTxt(segments: Segment[]) {
  return segments
    .map((segment) => segment.text.trim())
    .filter(Boolean)
    .join('\n\n');
}
export function toSrt(segments: Segment[]) {
  return timedSegments(segments)
    .map(
      (s, i) =>
        `${i + 1}\n${formatTimestamp(s.start)} --> ${formatTimestamp(s.end)}\n${s.text.trim()}`
    )
    .join('\n\n');
}
export function toVtt(segments: Segment[]) {
  return `WEBVTT\n\n${timedSegments(segments)
    .map(
      (s) => `${formatTimestamp(s.start, '.')} --> ${formatTimestamp(s.end, '.')}\n${s.text.trim()}`
    )
    .join('\n\n')}`;
}
export function downloadProject(project: Project, format: CaptionFormat) {
  if (!project.hasTimestamps && format !== CaptionFormat.Text)
    throw new AppError(ERRORS.noTimestamps);
  const content =
    format === CaptionFormat.Text
      ? toTxt(project.segments)
      : format === CaptionFormat.SubRip
        ? toSrt(project.segments)
        : toVtt(project.segments);
  downloadFile(
    new Blob(['\uFEFF', content], { type: 'text/plain;charset=utf-8' }),
    `${captionFilename(project.name)}.${format}`
  );
}

function downloadFile(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  // Let the browser start the download before releasing its URL.
  setTimeout(() => URL.revokeObjectURL(url));
}
