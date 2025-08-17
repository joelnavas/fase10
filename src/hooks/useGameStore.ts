'use client';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Game, Player, Round, RoundState, PHASES, GameMode } from '@/lib/types';

type GameState = {
    games: Record<string, Game>;
    activeGameId: string | null;
    initGame: (game: Omit<Game, 'startingPlayerIndex'>) => void;
    getGame: (id: string) => Game | undefined;
    setActiveGameId: (id: string | null) => void;
    getActiveGame: () => Game | undefined;
    endRound: (gameId: string, closingPlayerId: string) => void;
    initializeRoundState: (gameId: string, nextStartingPlayerIndex: number) => void;
    updateRoundPlayerData: (gameId: string, playerId: string, data: { completed?: boolean; points?: number | null }) => void;
    finishGame: (gameId: string) => void;
    deleteGame: (gameId: string) => void;
    getOngoingGames: () => Game[];
    getFinishedGames: () => Game[];
    getPlayerStats: (playerId: string) => any;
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
                }
                set(state => ({
                    games: { ...state.games, [game.id]: gameWithTurn },
                    activeGameId: game.id,
                }));
                 if (game.status === 'ongoing') {
                    get().initializeRoundState(game.id, 0);
                }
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
                        if (player.currentPhase < PHASES.length) {
                             newPhase += 1;
                        }
                    }
                     return { ...player, score: newScore, currentPhase: newPhase, completedPhases };
                });

                // --- 3. Check for Game Finish and Determine Winner ---
                const potentialFinalists = game.players.filter(p => p.currentPhase === PHASES.length);
                const didAfinalistComplete = roundScores.some(s => s.phase === PHASES.length && s.phaseAchieved);
                let isFinished = didAfinalistComplete || updatedPlayers.some(p => p.currentPhase > PHASES.length);

                let winner: Player | null = null;

                if (isFinished) {
                    const advancingFinalistsData = roundScores.filter(s => s.phase === PHASES.length && s.phaseAchieved);
                    const advancingFinalistIds = advancingFinalistsData.map(f => f.playerId);
                    const updatedAdvancingFinalists = updatedPlayers.filter(p => advancingFinalistIds.includes(p.id));

                    // Rule 1: Single player in F10 advances
                    if (potentialFinalists.length === 1 && advancingFinalistIds.includes(potentialFinalists[0].id)) {
                        winner = updatedPlayers.find(p => p.id === potentialFinalists[0].id) || null;
                    }
                    // Rule 2: Multiple finalists in F10
                    else if (potentialFinalists.length > 1) {
                         // 2.a: Only one of the finalists advances
                        if (advancingFinalistIds.length === 1) {
                           winner = updatedPlayers.find(p => p.id === advancingFinalistIds[0]) || null;
                        } 
                        // 2.b: More than one finalist advances
                        else if (advancingFinalistIds.length > 1) {
                            if (game.gameMode === GameMode.WITH_POINTS) {
                                // Gana el finalista con menos puntos.
                                winner = updatedAdvancingFinalists.sort((a, b) => a.score - b.score)[0];
                            } else { // SIN_PUNTOS
                                const closerIsAdvancingFinalist = advancingFinalistIds.includes(closingPlayerId);
                                if (closerIsAdvancingFinalist) {
                                    // Gana el finalista que cerró.
                                    winner = updatedPlayers.find(p => p.id === closingPlayerId) || null;
                                } else {
                                    // Gana el finalista que avanzó primero.
                                    const firstAdvancerId = game.roundState.finalistsAdvancementOrder[0];
                                    winner = updatedPlayers.find(p => p.id === firstAdvancerId) || null;
                                }
                            }
                        }
                    }

                    // Fallback if no specific rule applied but game is finished
                    if (!winner) {
                         const sortedPlayers = updatedPlayers.sort((a, b) => {
                            if (a.currentPhase !== b.currentPhase) return b.currentPhase - a.currentPhase;
                            return a.score - b.score;
                        });
                        winner = sortedPlayers[0];
                    }
                }
                
                // --- 4. Update Game State ---
                const nextStartingPlayerIndex = (game.startingPlayerIndex + 1) % game.players.length;

                const updatedGame: Game = {
                    ...game,
                    players: updatedPlayers,
                    roundHistory: [...game.roundHistory, newRound],
                    currentRound: isFinished ? game.currentRound : game.currentRound + 1,
                    startingPlayerIndex: isFinished ? game.startingPlayerIndex : nextStartingPlayerIndex,
                    updatedAt: new Date().toISOString(),
                    status: isFinished ? 'finished' : 'ongoing',
                    winner: winner,
                    finishedAt: isFinished ? new Date().toISOString() : undefined,
                    roundState: null,
                };

                set({ games: { ...state.games, [gameId]: updatedGame } });

                if (!isFinished) {
                    get().initializeRoundState(gameId, nextStartingPlayerIndex);
                }
            },

            initializeRoundState: (gameId, nextStartingPlayerIndex) => {
                set(state => {
                    const game = state.games[gameId];
                    if (!game || game.status !== 'ongoing') return state;

                    const roundState: RoundState = {
                        roundNumber: game.currentRound,
                        startTime: new Date().toISOString(),
                        activePlayerId: game.players[nextStartingPlayerIndex].id,
                        closingPlayerId: null,
                        finalistsAdvancementOrder: [],
                        playerData: game.players.reduce((acc, player) => {
                            acc[player.id] = {
                                phase: player.currentPhase,
                                completed: false,
                                points: null,
                            };
                            return acc;
                        }, {} as RoundState['playerData'])
                    };

                    return {
                        games: { ...state.games, [gameId]: { ...game, roundState } }
                    };
                });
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
                    const isFinalist = currentPlayerData.phase === PHASES.length;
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

    
