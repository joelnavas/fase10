'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useGameStore } from '@/hooks/useGameStore';
import GameBoard from '@/components/game/GameBoard';
import { Game } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function GamePage() {
    const router = useRouter();
    const params = useParams();
    const gameId = params.id as string;

    const [game, setGame] = useState<Game | null | undefined>(undefined);
    const getGame = useGameStore(state => state.getGame);
    const setActiveGameId = useGameStore(state => state.setActiveGameId);

    useEffect(() => {
        const foundGame = getGame(gameId);
        setGame(foundGame);
        if (foundGame) {
            setActiveGameId(gameId);
        }
    }, [gameId, getGame, setActiveGameId]);
    
    useEffect(() => {
        const unsubscribe = useGameStore.subscribe(
            (state) => state.games[gameId],
            (newGameState) => {
                setGame(newGameState);
            }
        );
        return () => unsubscribe();
    }, [gameId]);


    if (game === undefined) {
        return <div>Cargando...</div>;
    }

    if (game === null) {
        return (
            <div className="text-center">
                <h1 className="text-2xl font-bold">Partida no encontrada</h1>
                <p>La partida que buscas no existe o ha sido eliminada.</p>
                <Button asChild className="mt-4">
                    <Link href="/">Volver al inicio</Link>
                </Button>
            </div>
        );
    }
    
    if (game.status === 'finished') {
        return <GameBoard game={game} isReadOnly={true} />;
    }

    return <GameBoard game={game} />;
}
