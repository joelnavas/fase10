'use client';
import { useState, useEffect } from 'react';
import { useGameStore } from '@/hooks/useGameStore';
import { Game } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, Trash2, Clock } from 'lucide-react';
import Link from 'next/link';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import ClientOnlyDate from '../shared/ClientOnlyDate';

export default function HistoryList() {
    const [games, setGames] = useState<Game[]>([]);
    const getFinishedGames = useGameStore(state => state.getFinishedGames);
    const deleteGame = useGameStore(state => state.deleteGame);

    useEffect(() => {
        setGames(getFinishedGames());
        const unsubscribe = useGameStore.subscribe(
            state => state.games,
            () => setGames(getFinishedGames())
        );
        return () => unsubscribe();
    }, [getFinishedGames]);

    if (games.length === 0) {
        return (
            <div className="text-center p-8">
                <Trophy className="h-16 w-16 mx-auto text-muted-foreground" />
                <p className="mt-4 text-muted-foreground">No tienes partidas finalizadas.</p>
                <Button asChild className="mt-4">
                    <Link href="/new-game">¡Juega tu primera partida!</Link>
                </Button>
            </div>
        );
    }

    const formatDuration = (start: string, end: string) => {
        const duration = new Date(end).getTime() - new Date(start).getTime();
        const seconds = Math.floor((duration / 1000) % 60);
        const minutes = Math.floor((duration / (1000 * 60)) % 60);
        const hours = Math.floor((duration / (1000 * 60 * 60)) % 24);

        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    };

    return (
        <ul className="space-y-4">
            {games.map(game => (
                <li key={game.id} className="border p-4 rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex flex-col md:flex-row justify-between md:items-center">
                        <div className="flex-grow">
                             <div className="flex items-center gap-2 mb-2">
                                <Trophy className={`h-6 w-6 ${game.winner ? 'text-yellow-500' : 'text-muted-foreground'}`} />
                                <h3 className="font-semibold text-xl text-primary">{game.winner ? `Ganador: ${game.winner.name}` : "Partida Finalizada"}</h3>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Finalizada: <ClientOnlyDate dateString={game.finishedAt!} />
                            </p>
                             <p className="text-sm text-muted-foreground flex items-center gap-1">
                                <Clock className="h-4 w-4" /> Duración: {formatDuration(game.createdAt, game.finishedAt!)}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Jugadores: {game.players.map(p => `${p.name} (${p.score})`).join(', ')}
                            </p>
                        </div>
                        <div className="flex items-center gap-2 mt-4 md:mt-0">
                            <Button asChild variant="secondary">
                                <Link href={`/game/${game.id}`}>Ver Detalles</Link>
                            </Button>
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="icon">
                                        <Trash2 className="h-5 w-5 text-destructive" />
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>¿Eliminar este historial?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            Esta acción es permanente y no se puede deshacer. Se borrará todo el historial de esta partida.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => deleteGame(game.id)} className="bg-destructive hover:bg-destructive/90">
                                            Eliminar
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>
                    </div>
                </li>
            ))}
        </ul>
    );
}