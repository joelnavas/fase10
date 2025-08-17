'use client';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Game, Player, Round, RoundState, PHASES, GameMode } from '@/lib/types';

type GameState = {
    games: Record<string, Game>;
    activeGameId: string | null;
    initGame: (game: Omit<Game, 'startingPlayerIndex' | 'roundState'>) => void;
    getGame: (id: string) => Game | undefined;
    setActiveGameId: (id: string | null) => void;
    getActiveGame: () => Game | undefined;
    endRound: (gameId: string, closingPlayerId: string) => void;
    updateRoundPlayerData: (gameId: string, playerId: string, data: { completed?: boolean; points?: number | null }) => void;
    finishGame: (gameId: string) => void;
    deleteGame: (gameId: string) => void;
    getOngoingGames: () => Game[];
    getFinishedGames: () => Game[];
    getPlayerStats: (playerId: string) => any;
};

const createNewRoundState = (roundNumber: number, players: Player[], startingPlayerIndex: number): RoundState => {
    return {
        roundNumber: roundNumber,
        startTime: new Date().toISOString(),
        activePlayerId: players[startingPlayerIndex].id,
        closingPlayerId: null,
        finalistsAdvancementOrder: [],
        playerData: players.reduce((acc, player) => {
            acc[player.id] = {
                phase: player.currentPhase,
                completed: false,
                points: null,
            };
            return acc;
        }, {} as RoundState['playerData'])
    };
};


export const useGameStore = create<GameState>()(
    persist(
        (set, get) => ({
            games: {},
            activeGameId: null,

            initGame: (game) => {
                const gameWithTurn: Game = {
                    ...game,
                    startingPlayerIndex: 0,
                    roundState: createNewRoundState(1, game.players, 0)
                }
                set(state => ({
                    games: { ...state.games, [game.id]: gameWithTurn },
                    activeGameId: game.id,
                }));
            },

            getGame: (id) => get().games[id],

            setActiveGameId: (id) => set({ activeGameId: id }),
            
            getActiveGame: () => {
                const { games, activeGameId } = get();
                return activeGameId ? games[activeGameId] : undefined;
            },

            endRound: (gameId, closingPlayerId) => {
                const state = get();
                const game = state.games[gameId];
                if (!game || !game.roundState) return;

                // --- 1. Calculate Round Results ---
                const roundDuration = (new Date().getTime() - new Date(game.roundState.startTime).getTime()) / 1000;
                const roundScores = Object.entries(game.roundState.playerData).map(([playerId, data]) => ({
                    playerId: playerId,
                    points: data.points ?? 0,
                    phaseAchieved: data.completed,
                    phase: data.phase,
                }));
                const newRound: Round = {
                    roundNumber: game.currentRound,
                    closingPlayerId: closingPlayerId,
                    scores: roundScores,
                    duration: roundDuration,
                };

                // --- 2. Update Player Totals ---
                const updatedPlayers = [...game.players].map(player => {
                    const scoreData = roundScores.find(s => s.playerId === player.id);
                    if (!scoreData) return player;

                    const newScore = game.gameMode === 'WITH_POINTS' ? player.score + (scoreData.points ?? 0) : player.score;
                    let newPhase = player.currentPhase;
                    const completedPhases = [...player.completedPhases];

                    if (scoreData.phaseAchieved) {
                        if (!completedPhases.includes(player.currentPhase)) {
                            completedPhases.push(player.currentPhase);
                        }
                        // The phase is only incremented if they haven't reached the max phase
                        if (player.currentPhase < PHASES.length) {
                             newPhase += 1;
                        } else if (player.currentPhase === PHASES.length) {
                             // This signals they are a potential winner
                             newPhase = PHASES.length + 1;
                        }
                    }
                     return { ...player, score: newScore, currentPhase: newPhase, completedPhases };
                });

                // --- 3. Check for Game Finish and Determine Winner ---
                const potentialWinners = updatedPlayers.filter(p => p.currentPhase > PHASES.length);
                let isFinished = potentialWinners.length > 0;
                let winner: Player | null = null;
                
                if (isFinished) {
                    // Scenario 1: Only one player finished phase 10 in this round. They are the winner.
                    if (potentialWinners.length === 1) {
                        winner = potentialWinners[0];
                    } 
                    // Scenario 2: Multiple players finished phase 10 in this round. Tie-breaker logic needed.
                    else { 
                        if (game.gameMode === GameMode.WITH_POINTS) {
                            // Winner is the one with the lowest score among those who finished.
                            winner = potentialWinners.sort((a, b) => a.score - b.score)[0];
                        } else { // GameMode.WITHOUT_POINTS
                            const closerIsPotentialWinner = potentialWinners.some(p => p.id === closingPlayerId);
                            // If the player who closed the round is one of the winners, they win.
                            if (closerIsPotentialWinner) {
                                winner = updatedPlayers.find(p => p.id === closingPlayerId) || null;
                            } else {
                                // If the closer is not a winner, the winner is the first one who marked "Avanzó" among finalists.
                                const firstAdvancerId = game.roundState.finalistsAdvancementOrder[0];
                                winner = updatedPlayers.find(p => p.id === firstAdvancerId) || null;
                            }
                        }
                    }
                     // Fallback in case tie-breaker fails, though it shouldn't happen with the logic above.
                    if (!winner) {
                        winner = potentialWinners.sort((a, b) => a.score - b.score)[0];
                    }
                }
                
                // --- 4. Update Game State ---
                const nextStartingPlayerIndex = (game.startingPlayerIndex + 1) % game.players.length;
                const nextRoundNumber = isFinished ? game.currentRound : game.currentRound + 1;
                const nextStartingIdx = isFinished ? game.startingPlayerIndex : nextStartingPlayerIndex;

                const updatedGame: Game = {
                    ...game,
                    players: updatedPlayers,
                    roundHistory: [...game.roundHistory, newRound],
                    currentRound: nextRoundNumber,
                    startingPlayerIndex: nextStartingIdx,
                    updatedAt: new Date().toISOString(),
                    status: isFinished ? 'finished' : 'ongoing',
                    winner: winner,
                    finishedAt: isFinished ? new Date().toISOString() : undefined,
                    roundState: isFinished ? null : createNewRoundState(nextRoundNumber, updatedPlayers, nextStartingIdx),
                };

                set({ games: { ...state.games, [gameId]: updatedGame } });
            },

            updateRoundPlayerData: (gameId, playerId, data) => {
                set(state => {
                    const game = state.games[gameId];
                    if (!game || !game.roundState) return state;
            
                    const newRoundState = { ...game.roundState, playerData: { ...game.roundState.playerData } };
                    const currentPlayerData = { ...newRoundState.playerData[playerId] };
                    const updatedPlayerData = { ...currentPlayerData, ...data };
            
                    // Reset points based on completed status
                    if (updatedPlayerData.completed) {
                        updatedPlayerData.points = 0;
                    } else if (data.completed === false) { // Explicitly check for un-checking
                        updatedPlayerData.points = null;
                    }
            
                    newRoundState.playerData[playerId] = updatedPlayerData;
            
                    // Handle finalist advancement order for "Sin Puntos" tiebreaker
                    const player = game.players.find(p => p.id === playerId);
                    const isFinalist = player?.currentPhase === PHASES.length;

                    if (isFinalist) {
                        let newAdvancementOrder = [...newRoundState.finalistsAdvancementOrder];
                        const indexInOrder = newAdvancementOrder.indexOf(playerId);
            
                        if (updatedPlayerData.completed && indexInOrder === -1) {
                            newAdvancementOrder.push(playerId);
                        } else if (!updatedPlayerData.completed && indexInOrder > -1) {
                            newAdvancementOrder.splice(indexInOrder, 1);
                        }
                        newRoundState.finalistsAdvancementOrder = newAdvancementOrder;
                    }
            
                    return {
                        games: { ...state.games, [gameId]: { ...game, roundState: newRoundState, updatedAt: new Date().toISOString() } },
                    };
                });
            },
            
            finishGame: (gameId: string) => {
                set(state => {
                    const game = state.games[gameId];
                    if (!game) return state;

                    const finishers = game.players.filter(p => p.currentPhase > PHASES.length);
                    let winner: Player | null = null;
                    if (finishers.length > 0) {
                         winner = finishers.sort((a, b) => a.score - b.score)[0];
                    } else {
                        const sortedPlayers = [...game.players].sort((a, b) => {
                            if (a.currentPhase !== b.currentPhase) {
                                return b.currentPhase - a.currentPhase;
                            }
                            return a.score - b.score;
                        });
                        winner = sortedPlayers[0];
                    }

                    const updatedGame: Game = {
                        ...game,
                        status: 'finished',
                        winner,
                        finishedAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                        roundState: null,
                    };

                    return {
                        games: { ...state.games, [gameId]: updatedGame }
                    };
                });
            },
            
            deleteGame: (gameId) => {
                set(state => {
                    const newGames = { ...state.games };
                    delete newGames[gameId];
                    const newActiveGameId = state.activeGameId === gameId ? null : state.activeGameId;
                    return { games: newGames, activeGameId: newActiveGameId };
                });
            },

            getOngoingGames: () => {
                const { games } = get();
                return Object.values(games).filter(g => g.status === 'ongoing').sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
            },

            getFinishedGames: () => {
                 const { games } = get();
                return Object.values(games).filter(g => g.status === 'finished').sort((a, b) => new Date(b.finishedAt || 0).getTime() - new Date(a.finishedAt || 0).getTime());
            },

            getPlayerStats: (playerId: string) => {
                const { games } = get();
                let gamesPlayed = 0;
                let wins = 0;
                let totalScore = 0;
                let phasesCompleted = 0;
                let roundsAsCloser = 0;

                Object.values(games).forEach(game => {
                    const playerInGame = game.players.find(p => p.id === playerId);
                    if (playerInGame) {
                        if (game.status === 'finished') {
                            gamesPlayed++;
                            totalScore += playerInGame.score;
                             if (game.winner?.id === playerId) {
                                wins++;
                            }
                        }
                        phasesCompleted += playerInGame.completedPhases.length;
                        
                        game.roundHistory.forEach(round => {
                            if (round.closingPlayerId === playerId) {
                                roundsAsCloser++;
                            }
                        });
                    }
                });
                 const finishedGamesCount = Object.values(games).filter(g => g.status === 'finished' && g.players.some(p => p.id === playerId)).length;

                return {
                    gamesPlayed: finishedGamesCount,
                    wins,
                    winRate: finishedGamesCount > 0 ? (wins / finishedGamesCount) * 100 : 0,
                    avgScore: finishedGamesCount > 0 ? totalScore / finishedGamesCount : 0,
                    phasesCompleted,
                    roundsAsCloser
                }
            }
        }),
        {
            name: 'phase-master-storage',
            storage: createJSONStorage(() => localStorage),
        }
    )
);

    