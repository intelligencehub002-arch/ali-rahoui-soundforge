export type Genre = 'rock' | 'pop' | 'electronic';

export interface AppState {
  isPlaying: boolean;
  bpm: number;
  genre: Genre;
  isRecording: boolean;
  recordingUrl: string | null;
  masterVolume: number;
  fx: {
    delay: number;
    reverb: number;
    distortion: number;
  };
}
