'use client';
import { useState, useEffect } from 'react';
import { Game } from '@/lib/types';
import PlayerScores from './PlayerScores';
import RoundCard from './RoundCard';
import RoundHistoryTable from './RoundHistoryTable';
import GameControls from './GameControls';
import GameStats from './GameStats';
import { useGameStore } from '@/hooks/useGameStore';

interface GameBoardProps {
    game: Game;
}

export default function GameBoard({ game: initialGame }: GameBoardProps) {
    const [game, setGame] = useState(initialGame);
    const finishGame = useGameStore(state => state.finishGame);
    const endRound = useGameStore(state => state.endRound);

    // Subscribe to store changes
    useEffect(() => 
        useGameStore.subscribe(
            (state) => state.games[initialGame.id],
            (newGameState) => {
                if (newGameState) setGame(newGameState);
            }
        ),
    [initialGame.id]);
    
    const handleEndRound = (closingPlayerId: string, scores: { playerId: string, points: number | null, phaseAchieved: boolean }[]) => {
        endRound(game.id, closingPlayerId, scores);
    };

    const handleFinishGame = () => {
        finishGame(game.id);
    };

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {game.roundState && (
                        <RoundCard 
                            roundState={game.roundState}
                            players={game.players} 
                            onEndRound={handleEndRound} 
                            gameMode={game.gameMode}
                        />
                    )}
                    <GameStats game={game} />
                </div>
                <div className="space-y-8">
                    <PlayerScores players={game.players} />
                    <GameControls onFinishGame={handleFinishGame} />
                </div>
            </div>
            
            <RoundHistoryTable history={game.roundHistory} players={game.players} />
        </div>
    );
}