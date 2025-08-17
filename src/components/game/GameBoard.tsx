'use client';
import { useState, useEffect } from 'react';
import { Game } from '@/lib/types';
import PlayerScores from './PlayerScores';
import RoundPlayerInputs from './RoundPlayerInputs';
import RoundHistoryTable from './RoundHistoryTable';
import GameControls from './GameControls';
import GameStats from './GameStats';
import GameViewToggle from './GameViewToggle';
import RoundHeader from './RoundHeader';
import { useGameStore } from '@/hooks/useGameStore';
import { Button } from '../ui/button';
import { ArrowLeft } from 'lucide-react';

type GameView = 'round' | 'scores' | 'stats' | 'history';

export default function GameBoard({ game: initialGame }: GameBoardProps) {
    const [game, setGame] = useState(initialGame);
    const [view, setView] = useState<GameView>('round');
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

    const renderView = () => {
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
            case 'scores': return 'Tabla de Posiciones';
            case 'stats': return 'Rondas por Fase';
            case 'history': return 'Historial por Ronda';
            default: return '';
        }
    }


    return (
        <div className="space-y-4">
            <div className="sticky top-[65px] z-10 bg-background/80 backdrop-blur-sm -mx-4 px-4 py-2 border-b">
                {game.roundState && <RoundHeader />}
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-2 space-y-4">
                   {view !== 'round' && (
                       <div className="flex justify-between items-center">
                           <h2 className="text-2xl font-bold font-headline">{getTitleForView(view)}</h2>
                           <Button variant="outline" onClick={() => setView('round')}>
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Volver a la Ronda
                            </Button>
                       </div>
                   )}
                   <div className="min-h-[400px]">
                     {renderView()}
                   </div>
                </div>

                <div className="space-y-4 lg:sticky top-[140px]">
                    <GameViewToggle currentView={view} setView={setView} />
                    <GameControls onFinishGame={handleFinishGame} />
                </div>
            </div>
        </div>
    );
}

interface GameBoardProps {
    game: Game;
}
