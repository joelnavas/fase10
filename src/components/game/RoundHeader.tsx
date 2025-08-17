'use client';
import { useGameStore } from '@/hooks/useGameStore';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { Timer } from 'lucide-react';
import ClientOnlyDate from '../shared/ClientOnlyDate';
import { GameMode } from '@/lib/types';
import { Badge } from '../ui/badge';


export default function RoundHeader() {
    const activeGameId = useGameStore(state => state.activeGameId);
    const game = useGameStore(state => activeGameId ? state.games[activeGameId] : null);
    const roundState = game?.roundState;

    if (!game || !roundState) return null;

    const { roundNumber, startTime } = roundState;
    const gameModeText = game.gameMode === GameMode.WITH_POINTS ? 'Con Puntos' : 'Sin Puntos';

    return (
        <div className={`flex items-center justify-between`}>
            <div>
                 <CardTitle className="font-headline text-3xl">Ronda {roundNumber}</CardTitle>
                 <div className="text-sm font-medium">{gameModeText}</div>
            </div>
            <CardDescription className="flex items-center gap-1.5"><Timer className="h-4 w-4" /> <ClientOnlyDate dateString={startTime} format="time" /></CardDescription>
        </div>
    );
}
