export enum SourceType {
  Audio = 'audio',
  Video = 'video',
  Recording = 'recording',
  Sample = 'sample',
}

export enum MediaKind {
  Audio = 'audio',
  Video = 'video',
}

export interface SelectedMedia {
  blob: Blob;
  name: string;
  sourceType: SourceType;
  duration: number;
}
