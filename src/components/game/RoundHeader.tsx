'use client';
import { useState, useEffect } from 'react';
import { useGameStore } from '@/hooks/useGameStore';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { Timer } from 'lucide-react';
import ClientOnlyDate from '../shared/ClientOnlyDate';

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

    if (!game || !roundState) return null;

    const { roundNumber, startTime } = roundState;
    const colorClass = cardColors[ (roundNumber-1) % cardColors.length ];

    return (
        <div className={`flex items-center justify-between ${colorClass}`}>
            <CardTitle className="font-headline text-3xl">Ronda {roundNumber}</CardTitle>
            <CardDescription className="flex items-center gap-1.5"><Timer className="h-4 w-4" /> <ClientOnlyDate dateString={startTime} format="time" /></CardDescription>
        </div>
    );
}
