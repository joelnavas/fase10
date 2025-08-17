'use client';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Game, Player, Round, RoundState, PHASES } from '@/lib/types';

type GameState = {
    games: Record<string, Game>;
    activeGameId: string | null;
    initGame: (game: Game) => void;
    getGame: (id: string) => Game | undefined;
    setActiveGameId: (id: string | null) => void;
    getActiveGame: () => Game | undefined;
    updatePlayerScore: (gameId: string, playerId: string, points: number) => void;
    endRound: (gameId: string) => void;
    initializeRoundState: (gameId: string, roundNumber: number) => void;
    updateRoundPlayerData: (gameId: string, playerId: string, data: { completed?: boolean; points?: number | null }) => void;
    setClosingPlayer: (gameId: string, playerId: string | null) => void;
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
                set(state => ({
                    games: { ...state.games, [game.id]: game },
                    activeGameId: game.id,
                }));
                 if (game.status === 'ongoing') {
                    get().initializeRoundState(game.id, game.currentRound);
                }
            },

            getGame: (id) => get().games[id],

            setActiveGameId: (id) => set({ activeGameId: id }),
            
            getActiveGame: () => {
                const { games, activeGameId } = get();
                return activeGameId ? games[activeGameId] : undefined;
            },

            updatePlayerScore: (gameId, playerId, points) => {
                set(state => {
                    const game = state.games[gameId];
                    if (!game) return state;

                    const updatedPlayers = game.players.map(p =>
                        p.id === playerId ? { ...p, score: p.score + points } : p
                    );

                    return {
                        games: { ...state.games, [gameId]: { ...game, players: updatedPlayers, updatedAt: new Date().toISOString() } },
                    };
                });
            },

            endRound: (gameId) => {
                set(state => {
                    const game = state.games[gameId];
                    if (!game || !game.roundState || !game.roundState.closingPlayerId) return state;

                    const roundDuration = (new Date().getTime() - new Date(game.roundState.startTime).getTime()) / 1000;

                    const roundScores = Object.entries(game.roundState.playerData).map(([playerId, data]) => {
                         const isCloser = playerId === game.roundState.closingPlayerId;
                         return {
                            playerId: playerId,
                            points: isCloser ? 0 : data.points ?? 0,
                            phaseAchieved: isCloser ? true : data.completed,
                        };
                    });

                    const newRound: Round = {
                        roundNumber: game.currentRound,
                        closingPlayerId: game.roundState.closingPlayerId,
                        scores: roundScores,
                        duration: roundDuration,
                    };

                    const updatedPlayers = [...game.players];
                    roundScores.forEach(score => {
                        const playerIndex = updatedPlayers.findIndex(p => p.id === score.playerId);
                        if (playerIndex !== -1) {
                            if (game.gameMode === 'WITH_POINTS' && score.points !== null) {
                                updatedPlayers[playerIndex].score += score.points;
                            }
                            if (score.phaseAchieved) {
                                if (!updatedPlayers[playerIndex].completedPhases.includes(updatedPlayers[playerIndex].currentPhase)) {
                                    updatedPlayers[playerIndex].completedPhases.push(updatedPlayers[playerIndex].currentPhase);
                                }
                                if (updatedPlayers[playerIndex].currentPhase < PHASES.length) {
                                    updatedPlayers[playerIndex].currentPhase += 1;
                                }
                            }
                        }
                    });
                    
                    const isFinished = updatedPlayers.some(p => p.currentPhase > PHASES.length);
                    const nextRoundNumber = game.currentRound + 1;

                    const updatedGame: Game = {
                        ...game,
                        players: updatedPlayers,
                        roundHistory: [...game.roundHistory, newRound],
                        currentRound: isFinished ? game.currentRound : nextRoundNumber,
                        updatedAt: new Date().toISOString(),
                        status: isFinished ? 'finished' : 'ongoing',
                        roundState: null, // Reset round state
                    };

                    if (isFinished) {
                        const finishers = updatedPlayers.filter(p => p.currentPhase > PHASES.length);
                        let winner: Player | null = null;
                        if (finishers.length === 1) {
                            winner = finishers[0];
                        } else if (finishers.length > 1) {
                            winner = finishers.sort((a, b) => a.score - b.score)[0];
                        }
                        updatedGame.winner = winner;
                        updatedGame.finishedAt = new Date().toISOString();
                    } else {
                        // If not finished, initialize the next round state
                        updatedGame.roundState = {
                            roundNumber: nextRoundNumber,
                            startTime: new Date().toISOString(),
                            activePlayerId: updatedPlayers[0].id,
                            closingPlayerId: null,
                            playerData: updatedPlayers.reduce((acc, player) => {
                                acc[player.id] = {
                                    phase: player.currentPhase,
                                    completed: false,
                                    points: null,
                                };
                                return acc;
                            }, {} as RoundState['playerData'])
                        };
                    }
                    
                    return { games: { ...state.games, [gameId]: updatedGame } };
                });
            },

            initializeRoundState: (gameId, roundNumber) => {
                set(state => {
                    const game = state.games[gameId];
                    if (!game) return state;

                    const roundState: RoundState = {
                        roundNumber,
                        startTime: new Date().toISOString(),
                        activePlayerId: game.players[0].id,
                        closingPlayerId: null,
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

                    const currentPlayerData = game.roundState.playerData[playerId];
                    const updatedPlayerData = { ...currentPlayerData, ...data };
            
                    if (updatedPlayerData.completed) {
                        updatedPlayerData.points = 0;
                    }
            
                    const newRoundState: RoundState = {
                        ...game.roundState,
                        playerData: {
                            ...game.roundState.playerData,
                            [playerId]: updatedPlayerData,
                        },
                    };
            
                    return {
                        games: { ...state.games, [gameId]: { ...game, roundState: newRoundState, updatedAt: new Date().toISOString() } },
                    };
                });
            },

            setClosingPlayer: (gameId, playerId) => {
                set(state => {
                    const game = state.games[gameId];
                    if (!game || !game.roundState) return state;
            
                    const newRoundState: RoundState = {
                        ...game.roundState,
                        closingPlayerId: playerId,
                    };
            
                    // When a closing player is set (or unset), we need to update their specific data.
                    if (playerId) {
                        // The player who closes the round automatically completes their phase and scores 0.
                        const closerData = newRoundState.playerData[playerId];
                        newRoundState.playerData[playerId] = {
                            ...closerData,
                            completed: true,
                            points: 0,
                        };
                    }
            
                    return {
                        games: { ...state.games, [gameId]: { ...game, roundState: newRoundState, updatedAt: new Date().toISOString() } }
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
                        // If no one completed all phases, winner is the one with highest phase and lowest score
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
                        gamesPlayed++;
                        if (game.status === 'finished') {
                            totalScore += playerInGame.score;
                        }
                        if (game.winner?.id === playerId) {
                            wins++;
                        }
                        phasesCompleted += playerInGame.completedPhases.length;
                        
                        game.roundHistory.forEach(round => {
                            if (round.closingPlayerId === playerId) {
                                roundsAsCloser++;
                            }
                        });
                    }
                });

                return {
                    gamesPlayed,
                    wins,
                    winRate: gamesPlayed > 0 ? (wins / gamesPlayed) * 100 : 0,
                    avgScore: gamesPlayed > 0 ? totalScore / gamesPlayed : 0,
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


