'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useGameStore } from '@/hooks/useGameStore';
import GameBoard from '@/components/game/GameBoard';
import { Game } from '@/lib/types';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';

export default function GamePage() {
    const params = useParams();
    const gameId = params.id as string;

    const game = useGameStore(state => state.games[gameId]);
    const setActiveGameId = useGameStore(state => state.setActiveGameId);
    const getGame = useGameStore(state => state.getGame);
    
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Set the active game ID in the store as soon as the page loads.
        // This is the single source of truth for which game is being viewed.
        setActiveGameId(gameId);
        
        // Check if the game exists. We need a brief moment to allow the store to hydrate.
        setTimeout(() => {
             const foundGame = getGame(gameId);
             if (foundGame === undefined) {
                // Still loading from persisted storage
             } else {
                 setIsLoading(false);
             }
        }, 100); // A small delay to ensure the store is ready.

    }, [gameId, setActiveGameId, getGame]);

    if (isLoading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    if (!game) {
        return (
            <div className="text-center p-8">
                <h1 className="text-2xl font-bold font-headline">Partida no encontrada</h1>
                <p className="text-muted-foreground mt-2">La partida que buscas no existe o ha sido eliminada.</p>
                <Button asChild className="mt-4">
                    <Link href="/">Volver al inicio</Link>
                </Button>
            </div>
        );
    }
    
    return <GameBoard />;
}
