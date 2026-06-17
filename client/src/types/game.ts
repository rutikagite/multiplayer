export interface Vector2D {
  x: number;
  y: number;
}

export interface CarStats {
  acceleration: number;
  topSpeed: number;
  handling: number;
  boostPower: number;
}

export interface CarDef {
  id: string;
  name: string;
  color: string;
  glowColor: string;
  stats: CarStats;
}

export interface PlayerState {
  id: string;
  name: string;
  carId: string;
  isHost: boolean;
  isReady: boolean;
  position: Vector2D;
  velocity: Vector2D;
  angle: number;
  speed: number;
  isBoosting: boolean;
  isDrifting: boolean;
  lap: number;
  currentCheckpoint: number;
  finishTime: number | null;
}

export interface TrackDef {
  id: string;
  name: string;
  width: number;
  height: number;
  path: Vector2D[];
  checkpoints: { position: Vector2D; radius: number }[];
  startLine: { p1: Vector2D; p2: Vector2D, angle: number };
  laps: number;
  bgColors: [string, string]; // gradient colors
}

export type GamePhase = 'LOBBY' | 'COUNTDOWN' | 'RACING' | 'FINISHED';

export interface GameState {
  phase: GamePhase;
  countdownTimer: number;
  raceStartTime: number;
  players: Record<string, PlayerState>;
  trackId: string;
}
