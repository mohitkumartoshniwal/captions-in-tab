export enum CaptionFormat {
  Text = 'txt',
  SubRip = 'srt',
  WebVtt = 'vtt',
}

export interface Segment {
  id: string;
  start: number;
  end: number;
  text: string;
}

export interface Project {
  id: string;
  name: string;
  segments: Segment[];
  hasTimestamps: boolean;
}
