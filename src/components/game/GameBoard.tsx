
'use client';
import { useState, useEffect } from 'react';
import { Game } from '@/lib/types';
import PlayerScores from './PlayerScores';
import RoundPlayerInputs from './RoundPlayerInputs';
import RoundHistoryTable from './RoundHistoryTable';
import GameControls from './GameControls';
import GameStats from './GameStats';
import { useGameStore } from '@/hooks/useGameStore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface GameBoardProps {
    game: Game;
}

const RoundHeader = () => {
    const gameId = useGameStore.getState().activeGameId!;
    const roundState = useGameStore(state => state.games[gameId]?.roundState);
    const [elapsedTime, setElapsedTime] = useState(0);
    
    useEffect(() => {
        if (!roundState) return;
        const timer = setInterval(() => {
            setElapsedTime(Math.floor((new Date().getTime() - new Date(roundState.startTime).getTime()) / 1000));
        }, 1000);

        return () => clearInterval(timer);
    }, [roundState?.startTime]);

    if (!roundState) return null;

    const roundColors = [
        "bg-primary/5",
        "bg-accent/10",
        "bg-green-500/5",
        "bg-blue-500/5",
        "bg-purple-500/5",
    ];
    const cardColorClass = roundColors[(roundState.roundNumber - 1) % roundColors.length];

    const formatTime = (seconds: number) => {
        const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
        const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${h}:${m}:${s}`;
    };

    return (
        <Card className={cn("shadow-lg transition-colors duration-500", cardColorClass)}>
            <CardHeader className="p-4 md:p-6">
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="text-2xl md:text-3xl font-headline">Ronda {roundState.roundNumber}</CardTitle>
                        <CardDescription className="text-sm md:text-base">
                            Actualiza el progreso y los puntos de cada jugador.
                        </CardDescription>
                    </div>
                    <div className="flex items-center gap-2 text-lg md:text-xl font-semibold font-headline bg-muted px-2 py-1 rounded-md">
                        <Clock className="h-5 w-5 md:h-6 md:w-6" />
                        <span>{formatTime(elapsedTime)}</span>
                    </div>
                </div>
            </CardHeader>
        </Card>
    )
}


export default function GameBoard({ game: initialGame }: GameBoardProps) {
    const [game, setGame] = useState(initialGame);
    const finishGame = useGameStore(state => state.finishGame);

    // Subscribe to store changes
    useEffect(() => 
        useGameStore.subscribe(
            (state) => state.games[initialGame.id],
            (newGameState) => {
                if (newGameState) setGame(newGameState);
            }
        ),
    [initialGame.id]);
    
    const handleFinishGame = () => {
        finishGame(game.id);
    };

    return (
        <div className="space-y-8">
            {game.roundState && (
                <div className="sticky top-[65px] z-10">
                    <RoundHeader />
                </div>
            )}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                     <PlayerScores game={game} />
                     {game.roundState && <RoundPlayerInputs />}
                     <GameStats game={game} />
                </div>
                <div className="space-y-8">
                    <GameControls onFinishGame={handleFinishGame} />
                </div>
            </div>
            
            <RoundHistoryTable history={game.roundHistory} players={game.players} />
        </div>
    );
}
