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
import { ArrowLeft, Trophy, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import GameSettings from './GameSettings';

type GameView = 'scores' | 'stats' | 'history' | 'round';

const headerColors = [
    'bg-sky-100 dark:bg-sky-900/30 text-sky-800 dark:text-sky-200',
    'bg-teal-100 dark:bg-teal-900/30 text-teal-800 dark:text-teal-200',
    'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-200',
    'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200',
    'bg-rose-100 dark:bg-rose-900/30 text-rose-800 dark:text-rose-200',
    'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-200',
    'bg-violet-100 dark:bg-violet-900/30 text-violet-800 dark:text-violet-200',
    'bg-fuchsia-100 dark:bg-fuchsia-900/30 text-fuchsia-800 dark:text-fuchsia-200',
    'bg-pink-100 dark:bg-pink-900/30 text-pink-800 dark:text-pink-200',
    'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-200',
];


export default function GameBoard({ game: initialGame, isReadOnly = false }: GameBoardProps) {
    const activeGameId = useGameStore(state => state.activeGameId);
    const game = useGameStore(state => activeGameId ? state.games[activeGameId] : initialGame);
    const [view, setView] = useState<GameView>(isReadOnly ? 'scores' : 'round');
    
    // Ensure view is updated if readOnly status changes
    useEffect(() => {
        if (isReadOnly) {
            setView('scores');
        }
    }, [isReadOnly]);

    if (!game) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }
    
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
            case 'scores': return isReadOnly ? 'Tabla de Posiciones Final' : 'Tabla de Posiciones';
            case 'stats': return 'Rondas por Fase';
            case 'history': return 'Historial por Ronda';
            default: return '';
        }
    }

    const headerColorClass = game.roundState ? headerColors[(game.roundState.roundNumber - 1) % headerColors.length] : 'bg-background/80';


    return (
        <div className="space-y-4">
            {!isReadOnly && (
                <div className={`sticky top-[65px] z-10 backdrop-blur-sm -mx-4 px-4 py-2 border-b transition-colors duration-300 ${headerColorClass}`}>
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

                <div className="space-y-4 lg:sticky top-[140px]">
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