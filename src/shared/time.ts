import {
  DIGITS_PER_CLOCK_FIELD,
  DIGITS_PER_MILLISECOND_FIELD,
  MILLISECONDS_PER_SECOND,
  MINUTES_PER_HOUR,
  SECONDS_PER_MINUTE,
} from './constants';

const MILLISECONDS_PER_MINUTE = MILLISECONDS_PER_SECOND * SECONDS_PER_MINUTE;
const MILLISECONDS_PER_HOUR = MILLISECONDS_PER_MINUTE * MINUTES_PER_HOUR;
const pad = (value: number, width = DIGITS_PER_CLOCK_FIELD) => String(value).padStart(width, '0');

export function formatTimestamp(seconds: number, separator: ',' | '.' = ',') {
  const ms = Math.round(seconds * MILLISECONDS_PER_SECOND);
  const hours = Math.floor(ms / MILLISECONDS_PER_HOUR);
  const minutes = Math.floor((ms % MILLISECONDS_PER_HOUR) / MILLISECONDS_PER_MINUTE);
  const secs = Math.floor((ms % MILLISECONDS_PER_MINUTE) / MILLISECONDS_PER_SECOND);
  const fraction = pad(ms % MILLISECONDS_PER_SECOND, DIGITS_PER_MILLISECOND_FIELD);
  return `${pad(hours)}:${pad(minutes)}:${pad(secs)}${separator}${fraction}`;
}

export function formatElapsedTime(seconds: number) {
  return `${pad(Math.floor(seconds / SECONDS_PER_MINUTE))}:${pad(seconds % SECONDS_PER_MINUTE)}`;
}

export function formatPlaybackTime(seconds: number) {
  const [hours, minutes, fullSeconds] = formatTimestamp(seconds, '.').split(':');
  const displaySeconds = fullSeconds.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
  return `${Number(hours) === 0 ? Number(minutes) : `${Number(hours)}:${minutes}`}:${displaySeconds}`;
}
