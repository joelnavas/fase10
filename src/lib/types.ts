export type GameMode = 'points' | 'no_points';

export type Player = {
  id: string;
  name: string;
};

export type RoundProgress = {
  roundNumber: number;
  phase: number;
  score: number;
  advanced: boolean;
};

export type PlayerState = {
  playerId: string;
  name: string;
  currentPhase: number;
  totalScore: number;
  progress: RoundProgress[];
};

export type Game = {
  id: string;
  gameMode: GameMode;
  players: Player[];
  playerStates: PlayerState[];
  roundHistory: {
    roundNumber: number;
    closer?: { playerId: string; name: string };
    advancements: { playerId: string; order: number }[];
    duration?: number; // duration in milliseconds
  }[];
  currentRound: number;
  currentPlayerTurnId: string;
  status: 'setup' | 'ongoing' | 'finished';
  winner?: PlayerState;
  createdAt: string;
  finishedAt: string | null;
  roundStartTime?: string;
};