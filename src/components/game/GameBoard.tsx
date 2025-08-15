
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
import { Play, UserPlus, Pencil } from 'lucide-react';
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

export type RoundInputs = {
  [playerId: string]: {
    score: number | string;
  };
};

export default function GameBoard({ gameId }: { gameId: string }) {
  const router = useRouter();
  const { getGameById, updateGame, isStoreInitialized } = useGameStore();
  const [game, setGame] = useState<Game | null>(null);
  const [roundInputs, setRoundInputs] = useState<RoundInputs>({});
  const { toast } = useToast();
  const [isRoundOver, setIsRoundOver] = useState(false);
  const [showWinnerDialog, setShowWinnerDialog] = useState(false);
  const [isAddPlayerDialogOpen, setIsAddPlayerDialogOpen] = useState(false);
  const [isCorrectionDialogOpen, setIsCorrectionDialogOpen] = useState(false);
  const [confirmEndRound, setConfirmEndRound] = useState<{closerId: string} | null>(null);


  const initializeRoundState = useCallback((currentGame: Game) => {
    const initialState: RoundInputs = {};
    if (currentGame.status !== 'finished') {
      currentGame.playerStates.forEach(p => {
        initialState[p.playerId] = { score: '' };
      });
    }
    setRoundInputs(initialState);
    setIsRoundOver(false);
  }, []);

  useEffect(() => {
    if (isStoreInitialized) {
      const loadedGame = getGameById(gameId);
      if (loadedGame) {
        setGame(loadedGame);
        if (loadedGame.status !== 'finished') {
          initializeRoundState(loadedGame);
        }
      } else {
        router.push('/');
      }
    }
  }, [gameId, getGameById, router, isStoreInitialized, initializeRoundState]);

  const handlePlayerInputChange = (playerId: string, score: number | string) => {
    setRoundInputs(prev => ({
        ...prev,
        [playerId]: { score }
    }));
  };

  const handleEndRound = useCallback(() => {
    if (!game || !confirmEndRound) return;
    const closerPlayerId = confirmEndRound.closerId;

    // Validate inputs
    for (const p of game.players) {
        const playerId = p.id;
        if (playerId === closerPlayerId) continue; // Skip closer, score is 0
        const input = roundInputs[playerId];
        if (game.gameMode === 'points' && (input.score === '' || isNaN(Number(input.score)))) {
            toast({
                title: 'Error de Puntuación',
                description: `Por favor, introduce un puntaje válido para ${p.name}.`,
                variant: 'destructive',
            });
            setConfirmEndRound(null);
            return;
        }
    }

    const newPlayerStates = game.playerStates.map(player => {
      const isCloser = player.playerId === closerPlayerId;
      const progress = roundInputs[player.playerId];
      const roundScore = isCloser ? 0 : (Number(progress.score) || 0);
      
      const newTotalScore = player.totalScore + roundScore;
      const newPhase = player.currentPhase + (isCloser ? 1 : 0);
      
      return {
        ...player,
        currentPhase: newPhase,
        totalScore: newTotalScore,
        progress: [
          ...player.progress,
          { roundNumber: game.currentRound, phase: player.currentPhase, score: roundScore, advanced: isCloser }
        ]
      };
    });

    // Find all players who advanced in this round (only the closer in this logic)
    const advancements = newPlayerStates
        .filter(p => p.playerId === closerPlayerId)
        .map(p => ({playerId: p.playerId, order: 1}));

    const newRoundHistory = {
      roundNumber: game.currentRound,
      closer: {
        playerId: closerPlayerId,
        name: game.players.find(p => p.id === closerPlayerId)?.name ?? ''
      },
      advancements,
    };

    let winner: PlayerState | undefined = undefined;
    let finishedAt: string | null = null;
    const playersCompletingPhase10 = newPlayerStates.filter(p => p.currentPhase > 10);

    if (playersCompletingPhase10.length > 0) {
      if (game.gameMode === 'points') {
        winner = playersCompletingPhase10.sort((a, b) => a.totalScore - b.totalScore)[0];
      } else {
        // In no-points, the first person to finish phase 10 wins.
        // If multiple finish in the same round, the one who closed the round wins.
        const winnerIsCloser = playersCompletingPhase10.some(p => p.playerId === closerPlayerId);
        if (winnerIsCloser) {
            winner = newPlayerStates.find(p => p.playerId === closerPlayerId);
        } else {
            // This case is rare, means someone else finished phase 10 without closing.
            // We can default to the closer, or the one with the lowest score if that's a rule.
            // Sticking to the closer as the primary winner determination.
             winner = newPlayerStates.find(p => p.playerId === closerPlayerId);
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
    };

    updateGame(updatedGame);
    setGame(updatedGame);
    setConfirmEndRound(null);

    if (!winner) {
      setIsRoundOver(true);
      toast({ title: `Ronda ${game.currentRound} Finalizada`, description: `Revisa los puntajes y continúa a la siguiente ronda.` });
    }
  }, [game, roundInputs, updateGame, toast, confirmEndRound]);

  const handleStartNextRound = () => {
    if (!game) return;
    initializeRoundState(game);
  };

  const handleAddPlayer = (playerName: string) => {
    if (!game || isRoundOver) {
      toast({
        title: "No se puede agregar jugador",
        description: "Solo puedes agregar jugadores mientras una ronda está activa.",
        variant: "destructive",
      });
      return;
    }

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
      [newPlayer.id]: { score: '' },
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
      </div>
    );
  }
  
  const closerName = confirmEndRound ? game.players.find(p => p.id === confirmEndRound.closerId)?.name : '';

  return (
    <div className="space-y-8">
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
      <AlertDialog open={!!confirmEndRound} onOpenChange={() => setConfirmEndRound(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Confirmar cierre de ronda?</AlertDialogTitle>
            <AlertDialogDescription>
              Estás a punto de cerrar la ronda, indicando que <span className="font-bold">{closerName}</span> avanzó de fase. Su puntaje será 0. Asegúrate de que los puntajes de los demás jugadores estén correctos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setConfirmEndRound(null)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleEndRound}>Confirmar y Cerrar Ronda</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Card>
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
            {game.status === 'ongoing' && !isRoundOver && (
              <div className="flex flex-col sm:flex-row gap-2">
                <Button variant="outline" onClick={() => setIsAddPlayerDialogOpen(true)}>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Agregar Jugador
                </Button>
                <Button variant="outline" onClick={() => setIsCorrectionDialogOpen(true)}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Corregir Datos
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
      </Card>
      
      {isRoundOver ? (
        <Card className="text-center p-6">
            <CardTitle className="text-2xl font-headline">Resultados de la Ronda {game.currentRound - 1}</CardTitle>
            <CardDescription className="mb-4">¡Ronda completada! Revisa la tabla de posiciones.</CardDescription>
            <Leaderboard 
              playerStates={game.playerStates} 
              players={game.players} 
              gameMode={game.gameMode} 
              currentPlayerTurnId={game.currentPlayerTurnId}
              roundHistory={game.roundHistory}
              gameStatus={game.status}
              winner={game.winner}
            />
            <Button size="lg" onClick={handleStartNextRound} className="mt-6">
                <Play className="mr-2 h-5 w-5" />
                Iniciar Ronda {game.currentRound}
            </Button>
        </Card>
      ) : (
        <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 auto-rows-fr">
                {game.players.map(p => {
                    const playerState = game.playerStates.find(ps => ps.playerId === p.id);
                    if (!playerState) return null;
                    return (
                        <PlayerCard
                            key={playerState.playerId}
                            player={playerState}
                            gameMode={game.gameMode}
                            roundInputs={roundInputs[playerState.playerId]}
                            onScoreChange={(score) => handlePlayerInputChange(playerState.playerId, score)}
                            onEndRound={() => setConfirmEndRound({closerId: playerState.playerId})}
                            isCurrentTurn={playerState.playerId === game.currentPlayerTurnId}
                        />
                    )
                })}
            </div>
        </>
      )}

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
    </div>
  );
}
