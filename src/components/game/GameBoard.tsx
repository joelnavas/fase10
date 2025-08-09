'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/hooks/useGameStore';
import type { Game, Player, PlayerState } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import Leaderboard from './Leaderboard';
import PlayerCard from './PlayerCard';
import WinnerDialog from './WinnerDialog';
import { useToast } from '@/hooks/use-toast';
import { BrainCircuit, Play, Loader2, Check } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { runFlow } from '@genkit-ai/next/client';
import { suggestionFlow } from '@/ai/flows/phase-master';

export type RoundState = {
  [playerId: string]: {
    score: number;
    advanced: boolean;
  };
};

export default function GameBoard({ gameId }: { gameId: string }) {
  const router = useRouter();
  const { getGameById, updateGame, isStoreInitialized } = useGameStore();
  const [game, setGame] = useState<Game | null>(null);
  const [roundState, setRoundState] = useState<RoundState>({});
  const { toast } = useToast();
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isRoundOver, setIsRoundOver] = useState(false);

  const initializeRoundState = useCallback((currentGame: Game) => {
    const initialState: RoundState = {};
    currentGame.playerStates.forEach(p => {
      initialState[p.playerId] = { score: 0, advanced: false };
    });
    setRoundState(initialState);
    setIsRoundOver(false);
    setAiSuggestion(null);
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

  const handlePlayerChange = (playerId: string, score: number, advanced: boolean) => {
    setRoundState(prev => ({
        ...prev,
        [playerId]: { score, advanced },
    }));
  };
  
  const handleEndRound = useCallback((closerPlayerId: string) => {
    if (!game) return;

    const newPlayerStates = game.playerStates.map(player => {
        const progress = roundState[player.playerId];
        const newTotalScore = player.totalScore + (progress.advanced ? 0 : progress.score);
        const newPhase = player.currentPhase + (progress.advanced ? 1 : 0);
        
        return {
            ...player,
            currentPhase: newPhase,
            totalScore: newTotalScore,
            progress: [
                ...player.progress,
                { roundNumber: game.currentRound, phase: player.currentPhase, score: progress.score, advanced: progress.advanced }
            ]
        };
    });

    const advancements = Object.entries(roundState)
        .filter(([, state]) => state.advanced)
        .map(([playerId]) => ({ playerId, order: 0 }));
    
    const newRoundHistory = {
        roundNumber: game.currentRound,
        closer: {
            playerId: closerPlayerId,
            name: game.players.find(p => p.id === closerPlayerId)?.name ?? ''
        },
        advancements,
    };

    let winner: PlayerState | undefined = undefined;
    const playersCompletingPhase10 = newPlayerStates.filter(p => p.currentPhase > 10);

    if (playersCompletingPhase10.length > 0) {
        const potentialWinners = newPlayerStates.filter(p => p.currentPhase > 10);
        if (game.gameMode === 'points') {
            winner = potentialWinners.sort((a, b) => a.totalScore - b.totalScore)[0];
        } else {
            const finalRoundAdvancers = Object.entries(roundState)
                .filter(([, state]) => state.advanced)
                .map(([playerId]) => playerId);

            const winnerId = finalRoundAdvancers.find(advancerId =>
                potentialWinners.some(p => p.playerId === advancerId)
            );

            winner = newPlayerStates.find(p => p.playerId === winnerId);
            
            if (!winner && potentialWinners.some(p => p.playerId === closerPlayerId)) {
                winner = newPlayerStates.find(p => p.playerId === closerPlayerId);
            } else if (!winner) {
                winner = potentialWinners.sort((a, b) => b.currentPhase - a.currentPhase)[0];
            }
        }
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
        roundHistory: [...game.roundHistory, newRoundHistory],
    };

    updateGame(updatedGame);
    setGame(updatedGame);

    if (!winner) {
        setIsRoundOver(true);
        toast({ title: `Ronda ${game.currentRound} Finalizada`, description: `Revisa los puntajes y continúa a la siguiente ronda.` });
    }
  }, [game, roundState, updateGame, toast]);
  
  const handleStartNextRound = () => {
    if (!game) return;
    initializeRoundState(game);
  };

  const handleGetSuggestion = async (playerId: string) => {
    if (!game) return;
    const player = game.playerStates.find(p => p.playerId === playerId);
    if (!player) return;

    setIsAiLoading(true);
    setAiSuggestion(null);

    try {
        const otherPlayers = game.playerStates
            .filter(p => p.playerId !== playerId)
            .map(p => ({ phase: p.currentPhase, score: p.totalScore }));

        const result = await runFlow(suggestionFlow, {
            playerPhase: player.currentPhase,
            playerScore: player.totalScore,
            otherPlayers,
        });
        setAiSuggestion(result);
    } catch (error) {
        console.error("AI suggestion error:", error);
        toast({ title: "Error", description: "Could not get AI suggestion.", variant: "destructive" });
    } finally {
        setIsAiLoading(false);
    }
  };

  const sortedPlayerStatesForLeaderboard = useMemo(() => {
    if (!game) return [];
    return [...game.playerStates].sort((a, b) => {
      if (b.currentPhase !== a.currentPhase) {
        return b.currentPhase - a.currentPhase;
      }
      return a.totalScore - b.totalScore;
    });
  }, [game]);
  
  if (!isStoreInitialized || !game) {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center">
            <h2 className="text-2xl font-semibold">Cargando Partida...</h2>
            <p className="text-muted-foreground mt-2">Por favor, espera.</p>
        </div>
    );
  }
  
  if (game.status === 'finished' && game.winner) {
    return <WinnerDialog winner={game.winner} gameMode={game.gameMode} />;
  }
  
  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl font-headline">Ronda {game.currentRound}</CardTitle>
          <CardDescription>
            Modalidad: {game.gameMode === 'points' ? 'Con Puntos' : 'Sin Puntos'}. Registra el progreso y cierra la ronda.
          </CardDescription>
        </CardHeader>
      </Card>
      
      {aiSuggestion && (
        <Alert>
            <BrainCircuit className="h-4 w-4" />
            <AlertTitle>AI Suggestion</AlertTitle>
            <AlertDescription>
                {aiSuggestion}
            </AlertDescription>
        </Alert>
      )}
      
      {isRoundOver ? (
        <Card className="text-center p-6">
            <CardTitle className="text-2xl font-headline">Resultados de la Ronda {game.currentRound - 1}</CardTitle>
            <CardDescription className="mb-4">¡Ronda completada! Revisa la tabla de posiciones.</CardDescription>
            <Leaderboard playerStates={sortedPlayerStatesForLeaderboard} gameMode={game.gameMode} currentPlayerTurnId={game.currentPlayerTurnId}/>
            <Button size="lg" onClick={handleStartNextRound} className="mt-6">
                <Play className="mr-2 h-5 w-5" />
                Iniciar Ronda {game.currentRound}
            </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {game.playerStates.map(player => (
            <PlayerCard
                key={player.playerId}
                player={player}
                gameMode={game.gameMode}
                roundState={roundState[player.playerId]}
                onChange={(score, advanced) => handlePlayerChange(player.playerId, score, advanced)}
                onEndRound={() => handleEndRound(player.playerId)}
                onGetSuggestion={() => handleGetSuggestion(player.playerId)}
                isAiLoading={isAiLoading}
                isCurrentTurn={player.playerId === game.currentPlayerTurnId}
            />
            ))}
        </div>
      )}

      <Leaderboard playerStates={sortedPlayerStatesForLeaderboard} gameMode={game.gameMode} currentPlayerTurnId={game.currentPlayerTurnId}/>
    </div>
  );
}
