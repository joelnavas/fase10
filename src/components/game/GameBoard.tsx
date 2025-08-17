
'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/hooks/useGameStore';
import type { Game, PlayerState, Player } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import Leaderboard from './Leaderboard';
import PlayerCard from './PlayerCard';
import WinnerDialog from './WinnerDialog';
import { useToast } from '@/hooks/use-toast';
import { Play, UserPlus, Pencil, Replace, Clock } from 'lucide-react';
import GameStats from './GameStats';
import WinnerBanner from './WinnerBanner';
import AddPlayerDialog from './AddPlayerDialog';
import CorrectionDialog from './CorrectionDialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import CorrectTurnDialog from './CorrectTurnDialog';
import { cn } from '@/lib/utils';
import RoundHistoryTable from './RoundHistoryTable';
import { suggestionFlow } from '@/ai/flows/phase-master';

export type RoundInputs = {
  [playerId: string]: {
    score: number | string;
    advanced: boolean;
  };
};

const roundCardColors = [
    "bg-blue-200 dark:bg-blue-900/40",
    "bg-emerald-200 dark:bg-emerald-900/40",
    "bg-rose-200 dark:bg-rose-900/40",
    "bg-amber-200 dark:bg-amber-900/40",
    "bg-indigo-200 dark:bg-indigo-900/40",
    "bg-pink-200 dark:bg-pink-900/40",
    "bg-teal-200 dark:bg-teal-900/40",
    "bg-orange-200 dark:bg-orange-900/40",
    "bg-lime-200 dark:bg-lime-900/40",
    "bg-violet-200 dark:bg-violet-900/40",
];

function formatDuration(milliseconds: number) {
    if (milliseconds < 0) return "0s";
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    let duration = "";
    if (minutes > 0) duration += `${minutes}m `;
    if (seconds >= 0 || minutes === 0) duration += `${seconds}s`;
    
    return duration.trim();
}

export default function GameBoard({ gameId }: { gameId: string }) {
  const router = useRouter();
  const { getGameById, updateGame, isStoreInitialized } = useGameStore();
  const [game, setGame] = useState<Game | null>(null);
  const [roundInputs, setRoundInputs] = useState<RoundInputs>({});
  const { toast } = useToast();
  const [showWinnerDialog, setShowWinnerDialog] = useState(false);
  const [isAddPlayerDialogOpen, setIsAddPlayerDialogOpen] = useState(false);
  const [isCorrectionDialogOpen, setIsCorrectionDialogOpen] = useState(false);
  const [isCorrectTurnDialogOpen, setIsCorrectTurnDialogOpen] = useState(false);
  const [confirmEndRound, setConfirmEndRound] = useState<{closerId: string} | null>(null);
  const [advancementOrder, setAdvancementOrder] = useState<string[]>([]);
  const [elapsedTime, setElapsedTime] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [isSuggestionLoading, setIsSuggestionLoading] = useState(false);


  const startTimer = useCallback((startTime: string) => {
    if (timerRef.current) clearInterval(timerRef.current);
    const start = new Date(startTime).getTime();
    timerRef.current = setInterval(() => {
        setElapsedTime(new Date().getTime() - start);
    }, 1000);
  }, []);

  const stopTimer = () => {
    if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
    }
  }

  const initializeRoundState = useCallback((currentGame: Game) => {
    const initialState: RoundInputs = {};
    if (currentGame.status !== 'finished') {
      currentGame.playerStates.forEach(p => {
        initialState[p.playerId] = { score: '', advanced: false };
      });
      if (currentGame.roundStartTime) {
          startTimer(currentGame.roundStartTime);
      }
    } else {
        stopTimer();
    }
    setRoundInputs(initialState);
    setAdvancementOrder([]);
    setElapsedTime(0);
    if(currentGame.roundStartTime) {
        startTimer(currentGame.roundStartTime);
    }
  }, [startTimer]);

  useEffect(() => {
    if (isStoreInitialized) {
      const loadedGame = getGameById(gameId);
      if (loadedGame) {
        setGame(loadedGame);
        initializeRoundState(loadedGame);
      } else {
        router.push('/');
      }
    }
    return () => stopTimer();
  }, [gameId, getGameById, router, isStoreInitialized, initializeRoundState]);


  const handlePlayerInputChange = (playerId: string, field: 'score' | 'advanced', value: number | string | boolean) => {
    setRoundInputs(prev => {
        const newInputs = { ...prev };
        newInputs[playerId] = { ...newInputs[playerId], [field]: value };
        
        if (field === 'advanced' && game?.gameMode === 'no_points') {
            setAdvancementOrder(currentOrder => {
                const newOrder = currentOrder.filter(id => id !== playerId);
                if (value) {
                    newOrder.push(playerId);
                }
                return newOrder;
            });
        }
        
        return newInputs;
    });
  };

  const handleEndRound = (closerId: string) => {
    if (!game) return;

    if (!roundInputs[closerId]?.advanced) {
      toast({
        title: "Acción no permitida",
        description: "Debes marcar que avanzaste de fase para poder cerrar la ronda.",
        variant: "destructive",
      });
      return;
    }

    if (game.gameMode === 'points') {
      const missingScores = game.players.some(player => {
        const input = roundInputs[player.id];
        return player.id !== closerId && (input.score === '' || isNaN(Number(input.score)));
      });

      if (missingScores) {
        toast({
            title: 'Faltan Puntos',
            description: 'Debes introducir los puntos para todos los demás jugadores antes de cerrar la ronda.',
            variant: 'destructive',
        });
        return;
      }
    }
    setConfirmEndRound({closerId});
  }

  const handleConfirmEndRound = useCallback(() => {
    if (!game || !confirmEndRound) return;
    const closerPlayerId = confirmEndRound.closerId;
    stopTimer();

    const newPlayerStates = game.playerStates.map(player => {
      const { playerId } = player;
      const progress = roundInputs[playerId];
      const didAdvance = progress.advanced;
      
      const roundScore = (Number(progress.score) || 0);
      
      const newTotalScore = player.totalScore + roundScore;
      const newPhase = player.currentPhase + (didAdvance ? 1 : 0);
      
      return {
        ...player,
        currentPhase: newPhase,
        totalScore: newTotalScore,
        progress: [
          ...player.progress,
          { roundNumber: game.currentRound, phase: player.currentPhase, score: roundScore, advanced: didAdvance }
        ]
      };
    });
    
    let roundAdvancements: string[] = [];
    if (game.gameMode === 'no_points') {
      roundAdvancements = advancementOrder;
    } else {
      roundAdvancements = Object.entries(roundInputs)
        .filter(([, input]) => input.advanced)
        .map(([playerId]) => playerId);
    }

    const advancements = roundAdvancements
        .map((playerId, index) => ({playerId, order: index + 1}));

    const roundDuration = game.roundStartTime ? new Date().getTime() - new Date(game.roundStartTime).getTime() : 0;

    const newRoundHistory = {
      roundNumber: game.currentRound,
      closer: {
        playerId: closerPlayerId,
        name: game.players.find(p => p.id === closerPlayerId)?.name ?? ''
      },
      advancements,
      duration: roundDuration
    };

    let winner: PlayerState | undefined = undefined;
    let finishedAt: string | null = null;
    const playersCompletingPhase10 = newPlayerStates.filter(p => p.currentPhase > 10);

    if (playersCompletingPhase10.length > 0) {
        const finalistIds = new Set(playersCompletingPhase10.map(p => p.playerId));

        if (game.gameMode === 'points') {
            winner = playersCompletingPhase10.sort((a, b) => a.totalScore - b.totalScore)[0];
        } else {
            const closerIsFinalist = finalistIds.has(closerPlayerId);

            if (playersCompletingPhase10.length === 1) {
                winner = playersCompletingPhase10[0];
            } else if (closerIsFinalist) {
                winner = newPlayerStates.find(p => p.playerId === closerPlayerId);
            } else {
                const firstFinalistAdvancer = advancements.find(adv => finalistIds.has(adv.playerId));
                if (firstFinalistAdvancer) {
                    winner = newPlayerStates.find(p => p.playerId === firstFinalistAdvancer.playerId);
                } else {
                    winner = playersCompletingPhase10.sort((a, b) => a.totalScore - b.totalScore)[0];
                }
            }
        }
    }
    
    if (winner) {
        finishedAt = new Date().toISOString();
        setShowWinnerDialog(true);
    }

    const currentPlayerIndex = game.players.findIndex(p => p.id === game.currentPlayerTurnId);
    const nextPlayerIndex = (currentPlayerIndex + 1) % game.players.length;
    const nextPlayerTurnId = game.players[nextPlayerIndex].id;

    const updatedGame: Game = {
        ...game,
        playerStates: newPlayerStates,
        currentRound: game.currentRound + 1,
        currentPlayerTurnId: nextPlayerTurnId,
        status: winner ? 'finished' : 'ongoing',
        winner,
        finishedAt,
        roundHistory: [...game.roundHistory, newRoundHistory],
        roundStartTime: winner ? undefined : new Date().toISOString()
    };

    updateGame(updatedGame);
    setGame(updatedGame);
    setConfirmEndRound(null);

    if (!winner) {
      toast({ title: `Ronda ${game.currentRound} Finalizada`, description: `Iniciando ronda ${updatedGame.currentRound}.` });
      initializeRoundState(updatedGame);
    }
  }, [game, roundInputs, updateGame, toast, confirmEndRound, advancementOrder, initializeRoundState]);

  const handleAddPlayer = (playerName: string) => {
    if (!game) return;

    const newPlayer: Player = { id: crypto.randomUUID(), name: playerName };
    const newPlayerState: PlayerState = {
      playerId: newPlayer.id,
      name: playerName,
      currentPhase: 1,
      totalScore: 0,
      progress: [],
    };

    const updatedGame: Game = {
      ...game,
      players: [...game.players, newPlayer],
      playerStates: [...game.playerStates, newPlayerState],
    };

    setGame(updatedGame);
    updateGame(updatedGame);
    
    setRoundInputs(prev => ({
      ...prev,
      [newPlayer.id]: { score: '', advanced: false },
    }));

    toast({
      title: "Jugador Agregado",
      description: `${playerName} se ha unido a la partida en la Fase 1.`,
    });
    setIsAddPlayerDialogOpen(false);
  };

  const handleCorrection = (playerId: string, newPhase: number, newScore?: number) => {
    if (!game) return;

    const updatedPlayerStates = game.playerStates.map(ps => {
      if (ps.playerId === playerId) {
        return {
          ...ps,
          currentPhase: newPhase,
          totalScore: newScore !== undefined ? newScore : ps.totalScore,
        };
      }
      return ps;
    });

    const updatedGame = { ...game, playerStates: updatedPlayerStates };
    setGame(updatedGame);
    updateGame(updatedGame);

    const playerName = updatedGame.players.find(p => p.id === playerId)?.name;
    toast({
      title: "Datos Corregidos",
      description: `Se han actualizado los datos para ${playerName}.`
    });

    setIsCorrectionDialogOpen(false);
  };

  const handleCorrectTurn = (playerId: string) => {
    if (!game) return;

    const updatedGame = { ...game, currentPlayerTurnId: playerId };
    setGame(updatedGame);
    updateGame(updatedGame);

    const playerName = updatedGame.players.find(p => p.id === playerId)?.name;
    toast({
      title: "Turno Corregido",
      description: `Ahora es el turno de ${playerName}.`
    });

    setIsCorrectTurnDialogOpen(false);
  };

  const handleGetSuggestion = useCallback(async () => {
    if (!game) return;
    setIsSuggestionLoading(true);
    setAiSuggestion('');
    try {
      const currentPlayerState = game.playerStates.find(p => p.playerId === game.currentPlayerTurnId);
      if (!currentPlayerState) return;

      const suggestion = await suggestionFlow({
        playerPhase: currentPlayerState.currentPhase,
        playerScore: currentPlayerState.totalScore,
        otherPlayers: game.playerStates
            .filter(p => p.playerId !== game.currentPlayerTurnId)
            .map(p => ({ phase: p.currentPhase, score: p.totalScore })),
      });
      setAiSuggestion(suggestion);
    } catch (error) {
        console.error("Error getting suggestion:", error);
        setAiSuggestion('No se pudo obtener una sugerencia en este momento.');
    } finally {
        setIsSuggestionLoading(false);
    }
}, [game]);
  
  if (!isStoreInitialized || !game) {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center">
            <h2 className="text-2xl font-semibold">Cargando Partida...</h2>
            <p className="text-muted-foreground mt-2">Por favor, espera.</p>
        </div>
    );
  }
  
  if (showWinnerDialog && game.status === 'finished' && game.winner) {
      return <WinnerDialog winner={game.winner} gameMode={game.gameMode} onDismiss={() => setShowWinnerDialog(false)} />;
  }

  if (game.status === 'finished' && game.winner) {
    return (
      <div className="space-y-8">
        <WinnerBanner winner={game.winner} gameMode={game.gameMode} />
        <Leaderboard 
          playerStates={game.playerStates} 
          players={game.players} 
          gameMode={game.gameMode} 
          currentPlayerTurnId={game.currentPlayerTurnId}
          roundHistory={game.roundHistory}
          gameStatus={game.status}
          winner={game.winner}
        />
        <GameStats game={game} />
        <RoundHistoryTable game={game} gameMode={game.gameMode} />
      </div>
    );
  }
  
  const closerName = confirmEndRound ? game.players.find(p => p.id === confirmEndRound.closerId)?.name : '';
  const currentRoundColorClass = roundCardColors[(game.currentRound - 1) % roundCardColors.length];


  return (
    <div className="flex flex-col h-full">
       <AddPlayerDialog
        open={isAddPlayerDialogOpen}
        onOpenChange={setIsAddPlayerDialogOpen}
        onAddPlayer={handleAddPlayer}
      />
      <CorrectionDialog
        open={isCorrectionDialogOpen}
        onOpenChange={setIsCorrectionDialogOpen}
        game={game}
        onCorrect={handleCorrection}
      />
      <CorrectTurnDialog
        open={isCorrectTurnDialogOpen}
        onOpenChange={setIsCorrectTurnDialogOpen}
        game={game}
        onCorrectTurn={handleCorrectTurn}
      />
      <AlertDialog open={!!confirmEndRound} onOpenChange={() => setConfirmEndRound(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Confirmar cierre de ronda?</AlertDialogTitle>
            <AlertDialogDescription>
              Estás a punto de cerrar la ronda, indicando que <span className="font-bold">{closerName}</span> avanzó de fase. Asegúrate de que los puntajes y estados de avance de los demás jugadores estén correctos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setConfirmEndRound(null)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmEndRound}>Confirmar y Cerrar Ronda</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="sticky top-[65px] z-40 py-4 bg-background/95 backdrop-blur-sm -mx-4 px-4">
        <Card className={cn("transition-colors duration-500", currentRoundColorClass)}>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-3xl font-headline">
                  {`Ronda ${game.currentRound}`}
                </CardTitle>
                <CardDescription>
                  Modalidad: {game.gameMode === 'points' ? 'Con Puntos' : 'Sin Puntos'}.
                  {game.status === 'ongoing' && ' Registra el progreso y cierra la ronda.'}
                </CardDescription>
              </div>
               {game.status === 'ongoing' && (
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 font-mono text-lg p-2 rounded-md bg-black/10 dark:bg-white/10">
                    <Clock className="h-5 w-5" />
                    <span>{formatDuration(elapsedTime)}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Button variant="outline" onClick={() => setIsAddPlayerDialogOpen(true)}>
                      <UserPlus className="mr-2 h-4 w-4" />
                      Agregar Jugador
                    </Button>
                    <Button variant="outline" onClick={() => setIsCorrectionDialogOpen(true)}>
                      <Pencil className="mr-2 h-4 w-4" />
                      Corregir Datos
                    </Button>
                    <Button variant="outline" onClick={() => setIsCorrectTurnDialogOpen(true)}>
                      <Replace className="mr-2 h-4 w-4" />
                      Corregir Turno
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardHeader>
        </Card>
      </div>
      
      <div className="flex-grow space-y-8 pb-8">
        <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 auto-rows-fr">
                {game.players.map(p => {
                    const playerState = game.playerStates.find(ps => ps.playerId === p.id);
                    if (!playerState) return null;
                    const advancementPos = game.gameMode === 'no_points' ? advancementOrder.indexOf(p.id) + 1 : 0;
                    return (
                        <PlayerCard
                            key={playerState.playerId}
                            player={playerState}
                            gameMode={game.gameMode}
                            roundInputs={roundInputs[playerState.playerId]}
                            onInputChange={handlePlayerInputChange}
                            onCloseRound={() => handleEndRound(playerState.playerId)}
                            isCurrentTurn={playerState.playerId === game.currentPlayerTurnId}
                            advancementPosition={advancementPos}
                        />
                    )
                })}
            </div>
        </>
        
        <Card>
            <CardHeader>
                <CardTitle>Sugerencia de la IA</CardTitle>
                <CardDescription>Pide una recomendación a la IA basada en el estado actual de la partida.</CardDescription>
            </CardHeader>
            <CardContent>
                {isSuggestionLoading && <p>Obteniendo sugerencia...</p>}
                {aiSuggestion && !isSuggestionLoading && <p className="prose dark:prose-invert">{aiSuggestion}</p>}
                <Button onClick={handleGetSuggestion} disabled={isSuggestionLoading} className="mt-4">
                    Obtener Sugerencia
                </Button>
            </CardContent>
        </Card>

        <Leaderboard 
          playerStates={game.playerStates} 
          players={game.players} 
          gameMode={game.gameMode} 
          currentPlayerTurnId={game.currentPlayerTurnId}
          roundHistory={game.roundHistory}
          gameStatus={game.status}
          winner={game.winner}
        />
        
        <GameStats game={game} />
        <RoundHistoryTable game={game} gameMode={game.gameMode}/>
      </div>
    </div>
  );
}
