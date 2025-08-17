'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useGameStore } from '@/hooks/useGameStore';
import GameBoard from '@/components/game/GameBoard';
import { Game } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Trophy } from 'lucide-react';
import ClientOnlyDate from '@/components/shared/ClientOnlyDate';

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
    
    // This effect listens for changes in the store and updates the local state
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
        return (
            <Card className="max-w-2xl mx-auto text-center shadow-2xl">
                <CardHeader>
                    <CardTitle className="text-4xl font-bold font-headline">Partida Finalizada</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Trophy className="h-20 w-20 mx-auto text-yellow-400" />
                        <h2 className="text-3xl font-bold text-primary">{game.winner?.name} es el ganador!</h2>
                    </div>
                    <p className="text-lg">
                        Fecha de finalización: <ClientOnlyDate dateString={game.finishedAt!} />
                    </p>
                    <p className="text-lg">
                        Duración total: <ClientOnlyDate dateString={game.createdAt} endDateString={game.finishedAt!} format="duration" />
                    </p>
                    <h3 className="text-2xl font-semibold">Puntuaciones Finales</h3>
                    <ul className="list-none p-0">
                        {game.players.sort((a,b) => a.score - b.score).map(player => (
                            <li key={player.id} className="text-xl py-1">
                                <span className="font-bold">{player.name}:</span> {player.score} puntos (Fase {player.currentPhase > 10 ? 10 : player.currentPhase})
                            </li>
                        ))}
                    </ul>
                    <div className="flex justify-center gap-4 mt-8">
                         <Button onClick={() => router.push('/')}>Volver al Inicio</Button>
                         <Button variant="secondary" onClick={() => router.push('/history')}>Ver Historial</Button>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return <GameBoard game={game} />;
}
