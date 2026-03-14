export type GamePhase = 'setup' | 'playing' | 'finished';

export type JumpType = 'snake' | 'ladder';

export interface BoardJump {
  start: number;
  end: number;
  type: JumpType;
}

export interface Player {
  id: string;
  name: string;
  color: string;
  position: number;
}

export interface MoveResolution {
  roll: number;
  origin: number;
  attemptedPosition: number;
  path: number[];
  finalPosition: number;
  jumped?: BoardJump;
  overshot: boolean;
  winnerId?: string;
  nextPlayerIndex: number;
  summary: string;
}

export interface GameState {
  players: Player[];
  currentPlayerIndex: number;
  phase: GamePhase;
  lastRoll: number | null;
  lastAction: string;
  winnerId?: string;
}