'use client';
import { useState, useEffect } from 'react';
import { Game } from '@/lib/types';
import PlayerScores from './PlayerScores';
import RoundPlayerInputs from './RoundPlayerInputs';
import RoundHistoryTable from './RoundHistoryTable';
import GameStats from './GameStats';
import GameViewToggle from './GameViewToggle';
import RoundHeader from './RoundHeader';
import { useGameStore } from '@/hooks/useGameStore';
import { Button } from '../ui/button';
import { ArrowLeft, Trophy } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import GameSettings from './GameSettings';

type GameView = 'scores' | 'stats' | 'history' | 'round';

export default function GameBoard({ game: initialGame, isReadOnly = false }: GameBoardProps) {
    const [game, setGame] = useState(initialGame);
    const [view, setView] = useState<GameView>(isReadOnly ? 'scores' : 'round');

    // Subscribe to store changes
    useEffect(() => {
        const unsubscribe = useGameStore.subscribe(
            (state) => state.games[initialGame.id],
            (newGameState) => {
                if (newGameState) setGame(newGameState);
            }
        );
        return () => unsubscribe();
    }, [initialGame.id]);
    
    const renderView = () => {
        if (isReadOnly && view === 'round') {
             return null; // Don't render round inputs in read-only
        }

        switch (view) {
            case 'scores':
                return <PlayerScores game={game} />;
            case 'stats':
                return <GameStats game={game} />;
            case 'history':
                return <RoundHistoryTable history={game.roundHistory} players={game.players} />;
            case 'round':
            default:
                return game.roundState ? <RoundPlayerInputs /> : <p>Cargando ronda...</p>;
        }
    };
    
    const getTitleForView = (currentView: GameView) => {
        switch(currentView) {
            case 'scores': return 'Tabla de Posiciones Final';
            case 'stats': return 'Rondas por Fase';
            case 'history': return 'Historial por Ronda';
            default: return '';
        }
    }

    return (
        <div className="space-y-4">
            {!isReadOnly && (
                <div className="sticky top-[65px] z-10 bg-background/80 backdrop-blur-sm -mx-4 px-4 py-2 border-b">
                    {game.roundState && <RoundHeader />}
                </div>
            )}
             {isReadOnly && (
                <Alert className="border-primary/50 text-center">
                     <Trophy className="h-5 w-5" />
                    <AlertTitle className="font-headline text-2xl">Partida Finalizada</AlertTitle>
                    <AlertDescription>
                        Estás viendo el historial de la partida. El ganador fue <span className="font-bold">{game.winner?.name || 'N/A'}</span>.
                    </AlertDescription>
                </Alert>
            )}
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-2 space-y-4">
                   {view !== 'round' && (
                       <div className="flex justify-between items-center">
                           <h2 className="text-2xl font-bold font-headline">{getTitleForView(view)}</h2>
                           {!isReadOnly && (
                               <Button variant="outline" onClick={() => setView('round')}>
                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                    Volver a la Ronda
                                </Button>
                           )}
                       </div>
                   )}
                   <div className="min-h-[400px]">
                     {renderView()}
                   </div>
                </div>

                <div className="space-y-4 lg:sticky top-[80px]">
                    <GameViewToggle currentView={view} setView={setView} isReadOnly={isReadOnly} />
                    {!isReadOnly && <GameSettings />}
                </div>
            </div>
        </div>
    );
}

interface GameBoardProps {
    game: Game;
    isReadOnly?: boolean;
}
