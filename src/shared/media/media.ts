import {
  BYTES_PER_MEBIBYTE,
  LIMITS,
  SUPPORTED_TYPES,
  WHISPER_SAMPLE_RATE_HZ,
} from '@/shared/constants';
import { AppError, ERRORS, type ErrorKey } from '@/shared/errors';
import { MediaKind } from './media-types';

export const isVideoType = (mimeType: string) => mimeType.startsWith(`${MediaKind.Video}/`);

export function validateMediaFile(file: File): ErrorKey | null {
  if (!SUPPORTED_TYPES.includes(file.type as (typeof SUPPORTED_TYPES)[number]))
    return ERRORS.unsupportedFile;
  const isVideo = isVideoType(file.type);
  const maxMiB = isVideo ? LIMITS.videoMiB : LIMITS.audioMiB;
  if (file.size > maxMiB * BYTES_PER_MEBIBYTE) return ERRORS.fileSize(isVideo);
  return null;
}

export async function getMediaDuration(file: Blob): Promise<number> {
  return new Promise((resolve, reject) => {
    const media = document.createElement(
      isVideoType(file.type) ? MediaKind.Video : MediaKind.Audio
    );
    const url = URL.createObjectURL(file);
    media.preload = 'metadata';
    media.onloadedmetadata = () => {
      const duration = media.duration;
      URL.revokeObjectURL(url);
      resolve(duration);
    };
    media.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new AppError(ERRORS.unreadableCodec));
    };
    media.src = url;
  });
}

export async function decodeAudio(blob: Blob): Promise<Float32Array> {
  const AudioContextClass = window.AudioContext;
  if (!AudioContextClass) throw new AppError(ERRORS.audioDecodingUnsupported);
  const context = new AudioContextClass({ sampleRate: WHISPER_SAMPLE_RATE_HZ });
  try {
    const decoded = await context.decodeAudioData(await blob.arrayBuffer());
    const length = Math.ceil(decoded.duration * WHISPER_SAMPLE_RATE_HZ);
    const output = new Float32Array(length);
    const ratio = decoded.sampleRate / WHISPER_SAMPLE_RATE_HZ;
    for (let channel = 0; channel < decoded.numberOfChannels; channel++) {
      const data = decoded.getChannelData(channel);
      for (let i = 0; i < length; i++)
        output[i] +=
          (data[Math.min(Math.floor(i * ratio), data.length - 1)] ?? 0) / decoded.numberOfChannels;
    }
    return output;
  } finally {
    await context.close();
  }
}
