'use client';
import { useGameStore } from '@/hooks/useGameStore';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { Timer } from 'lucide-react';
import ClientOnlyDate from '../shared/ClientOnlyDate';
import { GameMode } from '@/lib/types';
import { Badge } from '../ui/badge';

const cardColors = [
    'text-sky-800 dark:text-sky-200',
    'text-teal-800 dark:text-teal-200',
    'text-emerald-800 dark:text-emerald-200',
    'text-amber-800 dark:text-amber-200',
    'text-rose-800 dark:text-rose-200',
    'text-indigo-800 dark:text-indigo-200',
    'text-violet-800 dark:text-violet-200',
    'text-fuchsia-800 dark:text-fuchsia-200',
    'text-pink-800 dark:text-pink-200',
    'text-orange-800 dark:text-orange-200',
];


export default function RoundHeader() {
    const activeGameId = useGameStore(state => state.activeGameId);
    const game = useGameStore(state => activeGameId ? state.games[activeGameId] : null);
    const roundState = game?.roundState;

    if (!game || !roundState) return null;

    const { roundNumber, startTime } = roundState;
    const colorClass = cardColors[ (roundNumber-1) % cardColors.length ];
    const gameModeText = game.gameMode === GameMode.WITH_POINTS ? 'Con Puntos' : 'Sin Puntos';

    return (
        <div className={`flex items-center justify-between ${colorClass}`}>
            <div>
                 <CardTitle className="font-headline text-3xl">Ronda {roundNumber}</CardTitle>
                 <div className="text-sm font-medium text-muted-foreground">{gameModeText}</div>
            </div>
            <CardDescription className="flex items-center gap-1.5"><Timer className="h-4 w-4" /> <ClientOnlyDate dateString={startTime} format="time" /></CardDescription>
        </div>
    );
}
