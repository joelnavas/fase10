'use client';
import { useState, useEffect } from 'react';
import { useGameStore } from '@/hooks/useGameStore';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { Timer } from 'lucide-react';

const cardColors = [
    'text-sky-800 dark:text-sky-200',
    'text-teal-800 dark:text-teal-200',
    'text-emerald-800 dark:text-emerald-200',
    'text-amber-800 dark:text-amber-200',
    'text-rose-800 dark:text-rose-200',
];


export default function RoundHeader() {
    const activeGameId = useGameStore(state => state.activeGameId);
    const game = useGameStore(state => activeGameId ? state.games[activeGameId] : null);
    const roundState = game?.roundState;

    const [elapsedTime, setElapsedTime] = useState(0);

    useEffect(() => {
        if (!roundState) return;

        const timer = setInterval(() => {
            const now = new Date().getTime();
            const start = new Date(roundState.startTime).getTime();
            setElapsedTime(Math.floor((now - start) / 1000));
        }, 1000);

        return () => clearInterval(timer);
    }, [roundState]);
    
    if (!game || !roundState) return null;

    const { roundNumber } = roundState;

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    const colorClass = cardColors[ (roundNumber-1) % cardColors.length ];

    return (
        <div className={`flex items-center justify-between ${colorClass}`}>
            <CardTitle className="font-headline text-3xl">Ronda {roundNumber}</CardTitle>
            <CardDescription className="flex items-center gap-1.5"><Timer className="h-4 w-4" /> {formatTime(elapsedTime)}</CardDescription>
        </div>
    );
}
