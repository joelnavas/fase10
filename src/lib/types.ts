export enum GameMode {
    WITH_POINTS = 'WITH_POINTS',
    WITHOUT_POINTS = 'WITHOUT_POINTS',
}

export type Player = {
    id: string;
    name: string;
    score: number;
    currentPhase: number;
    completedPhases: number[];
};

export type RoundScore = {
    playerId: string;
    points: number | null;
    phaseAchieved: boolean;
    phase: number;
};

export type Round = {
    roundNumber: number;
    closingPlayerId: string | null;
    scores: RoundScore[];
    duration: number; // in seconds
    finalistsAdvancementOrder: string[]; // Array of player IDs, for tie-breaking
};

export type RoundState = {
    roundNumber: number;
    startTime: string; // ISO string
    activePlayerId: string;
    closingPlayerId: string | null;
    finalistsAdvancementOrder: string[]; // Array of player IDs, for tie-breaking
    playerData: {
        [playerId: string]: {
            phase: number;
            completed: boolean;
            points: number | null;
        }
    }
}

export type Game = {
    id: string;
    players: Player[];
    gameMode: GameMode;
    currentRound: number;
    startingPlayerIndex: number;
    roundHistory: Round[];
    status: 'ongoing' | 'finished';
    winner?: Player | null;
    createdAt: string;
    updatedAt: string;
    finishedAt?: string;
    roundState: RoundState | null;
};

export const PHASES = [
    "2 grupos de 3",
    "1 grupo de 3 + 1 escalera de 4",
    "1 grupo de 4 + 1 escalera de 4",
    "1 escalera de 7",
    "1 escalera de 8",
    "1 escalera de 9",
    "2 grupos de 4",
    "7 cartas de un color",
    "1 grupo de 5 + 1 grupo de 2",
    "1 grupo de 5 + 1 grupo de 3",
];
