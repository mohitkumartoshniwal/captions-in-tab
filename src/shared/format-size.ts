import { BYTES_PER_MEBIBYTE } from './constants';

const DISPLAY_DECIMAL_PLACES = 1;
export const formatMiB = (bytes: number) =>
  (bytes / BYTES_PER_MEBIBYTE).toFixed(DISPLAY_DECIMAL_PLACES);
