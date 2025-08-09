'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/hooks/useGameStore';
import type { Game, PlayerState } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import Leaderboard from './Leaderboard';
import PlayerCard from './PlayerCard';
import WinnerDialog from './WinnerDialog';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, BrainCircuit, Play } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';
import { runFlow } from '@genkit-ai/next/client';
import { suggestionFlow } from '@/ai/flows/phase-master';

type RoundState = {
  [playerId: string]: {
    score: number;
    advanced: boolean;
  };
};

export default function GameBoard({ gameId }: { gameId: string }) {
  const router = useRouter();
  const { getGameById, updateGame, games: allGames } = useGameStore();
  const [game, setGame] = useState<Game | null>(null);
  const [roundState, setRoundState] = useState<RoundState>({});
  const [advancementOrder, setAdvancementOrder] = useState<string[]>([]);
  const { toast } = useToast();
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRoundOver, setIsRoundOver] = useState(false);

  useEffect(() => {
    if (allGames.length > 0) {
      const loadedGame = getGameById(gameId);
      if (loadedGame) {
        setGame(loadedGame);
        if (loadedGame.status !== 'finished') {
          initializeRoundState(loadedGame);
        }
      } else {
        router.push('/');
      }
      setIsLoading(false);
    }
  }, [gameId, getGameById, router, allGames]);
  
  const initializeRoundState = useCallback((currentGame: Game) => {
    const initialState: RoundState = {};
    currentGame.playerStates.forEach(p => {
      initialState[p.playerId] = { score: 0, advanced: false };
    });
    setRoundState(initialState);
    setAdvancementOrder([]);
    setIsRoundOver(false);
    setAiSuggestion(null);
  }, []);

  const handlePlayerChange = (playerId: string, score: number, advanced: boolean) => {
    setRoundState(prev => ({
      ...prev,
      [playerId]: { score, advanced },
    }));

    if (advanced && !advancementOrder.includes(playerId)) {
      setAdvancementOrder(prev => [...prev, playerId]);
    } else if (!advanced) {
      setAdvancementOrder(prev => prev.filter(id => id !== playerId));
    }
  };

  const handleEndRound = useCallback((closerId: string) => {
    if (!game) return;
    
    const newPlayerStates = game.playerStates.map(player => {
        const progress = roundState[player.playerId];
        let scoreForRound = 0;
        
        if (game.gameMode === 'points') {
          scoreForRound = progress.advanced ? 0 : progress.score;
        }

        const newTotalScore = player.totalScore + scoreForRound;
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

    const newRoundHistory = {
        roundNumber: game.currentRound,
        closer: { playerId: closerId, name: game.players.find(p=>p.id === closerId)?.name || '' },
        advancements: advancementOrder.map((playerId, index) => ({ playerId, order: index + 1 })),
    };

    let winner: PlayerState | undefined = undefined;
    const playersCompletingPhase10 = newPlayerStates.filter(p => p.currentPhase > 10);

    if (playersCompletingPhase10.length > 0) {
        if (game.gameMode === 'points') {
            const sortedByScore = newPlayerStates
                .filter(p => p.currentPhase > 10)
                .sort((a,b) => a.totalScore - b.totalScore);
            winner = sortedByScore[0];
        } else {
            // In no_points mode, the first one to complete phase 10 wins.
            const winnerId = newRoundHistory.advancements.find(adv => newPlayerStates.find(p => p.playerId === adv.playerId && p.currentPhase > 10))?.playerId;
            winner = newPlayerStates.find(p => p.playerId === winnerId);
        }
    }

    const updatedGame: Game = {
        ...game,
        playerStates: newPlayerStates,
        currentRound: game.currentRound + 1,
        status: winner ? 'finished' : 'ongoing',
        winner: winner,
        roundHistory: [...game.roundHistory, newRoundHistory],
    };

    updateGame(updatedGame);
    setGame(updatedGame);

    if (!winner) {
      setIsRoundOver(true);
      toast({ title: `Ronda ${game.currentRound} Finalizada`, description: `Revisa los puntajes y continúa a la siguiente ronda.` });
    }

  }, [game, roundState, advancementOrder, updateGame, toast]);
  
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

  const sortedPlayerStates = useMemo(() => {
    if (!game) return [];
    return [...game.playerStates].sort((a, b) => {
      if (b.currentPhase !== a.currentPhase) {
        return b.currentPhase - a.currentPhase;
      }
      if (game.gameMode === 'points') {
        return a.totalScore - b.totalScore;
      }
      return 0; // In no_points, order by who advanced first if phases are equal (handled by Leaderboard)
    });
  }, [game]);
  
  const sortedPlayerStatesForRoundEnd = useMemo(() => {
    if (!game || !isRoundOver) return [];
    
    // We need to sort the player states as they were at the beginning of the ended round,
    // but with the scores updated to reflect the end of the round.
    const roundPlayerStates = game.playerStates.map(p => {
        // Find the progress for the round that just ended
        const lastRoundProgress = p.progress.find(prog => prog.roundNumber === game.currentRound - 1);
        
        // This is tricky. We need to reconstruct the total score *before* this round ended.
        const scoreBeforeThisRound = p.totalScore - (lastRoundProgress?.score || 0);

        return {
            ...p,
            totalScore: p.totalScore, // Show the new total score
            currentPhase: lastRoundProgress ? lastRoundProgress.phase + (lastRoundProgress.advanced ? 1 : 0) : p.currentPhase,
        }
    });

    return [...roundPlayerStates].sort((a, b) => {
      if (b.currentPhase !== a.currentPhase) {
        return b.currentPhase - a.currentPhase;
      }
      if (game.gameMode === 'points') {
        return a.totalScore - b.totalScore;
      }
      return 0;
    });

  }, [game, isRoundOver]);


  if (isLoading) {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center">
            <h2 className="text-2xl font-semibold">Cargando Partida...</h2>
            <p className="text-muted-foreground mt-2">Por favor, espera.</p>
        </div>
    );
  }
  
  if (!game) {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center">
            <h2 className="text-2xl font-semibold">Partida no encontrada</h2>
            <p className="text-muted-foreground mt-2">No se pudo encontrar la partida. Puede que haya sido eliminada.</p>
            <Button asChild variant="outline" className="mt-4">
                <Link href="/"><ArrowLeft className="mr-2 h-4 w-4" />Volver al Inicio</Link>
            </Button>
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
            <Leaderboard playerStates={sortedPlayerStates} gameMode={game.gameMode} />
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
                onCloseRound={() => handleEndRound(player.playerId)}
                onGetSuggestion={game.gameMode === 'points' ? () => handleGetSuggestion(player.playerId) : undefined}
                isAiLoading={isAiLoading}
            />
            ))}
        </div>
      )}

      {isRoundOver ? null : <Leaderboard playerStates={sortedPlayerStates} gameMode={game.gameMode} />}
    </div>
  );
}
