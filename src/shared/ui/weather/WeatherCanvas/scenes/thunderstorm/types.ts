export interface RainDrop {
  x: number;
  y: number;
  speed: number;
  length: number;
}

export interface LightningPoint {
  x: number;
  y: number;
}

export interface Lightning {
  points: LightningPoint[];
  opacity: number;
}

export interface ThunderstormState {
  lightning: Lightning | null;
  nextStrike: number;
  flashUntil: number;
}
