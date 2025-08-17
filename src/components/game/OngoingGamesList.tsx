'use client';
import { useState, useEffect } from 'react';
import { useGameStore } from '@/hooks/useGameStore';
import { Game } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import ClientOnlyDate from '../shared/ClientOnlyDate';

export default function OngoingGamesList() {
    const [games, setGames] = useState<Game[]>([]);
    const getOngoingGames = useGameStore(state => state.getOngoingGames);
    const deleteGame = useGameStore(state => state.deleteGame);

    useEffect(() => {
        setGames(getOngoingGames());

        const unsubscribe = useGameStore.subscribe(
            (state) => state.games,
            () => {
                setGames(getOngoingGames());
            }
        );

        return () => unsubscribe();
    }, [getOngoingGames]);


    if (games.length === 0) {
        return (
             <div className="text-center p-8">
                <p className="text-muted-foreground">No tienes partidas en curso.</p>
            </div>
        );
    }

    return (
        <Card className="w-full max-w-2xl">
            <CardHeader>
                <CardTitle className="text-2xl font-headline">Partidas en Curso</CardTitle>
                 <CardDescription>Continúa donde lo dejaste.</CardDescription>
            </CardHeader>
            <CardContent>
                <ul className="space-y-4">
                    {games.map(game => (
                        <li key={game.id} className="border p-4 rounded-lg hover:bg-muted/50 transition-colors">
                           <div className="flex justify-between items-center">
                                <div className="flex-grow">
                                    <h3 className="font-semibold text-lg">
                                        Partida con {game.players.map(p => p.name).join(', ')}
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                        Ronda: {game.currentRound} | Última actualización: <ClientOnlyDate dateString={game.updatedAt}/>
                                    </p>
                                </div>
                               <div className="flex items-center gap-2 ml-4">
                                    <Button asChild>
                                        <Link href={`/game/${game.id}`}>Continuar Partida</Link>
                                    </Button>
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button variant="ghost" size="icon">
                                                <Trash2 className="h-5 w-5 text-destructive" />
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>¿Eliminar partida?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    Esta acción no se puede deshacer. Se eliminará permanentemente la partida en curso.
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                <AlertDialogAction
                                                    onClick={() => deleteGame(game.id)}
                                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                                >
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
            </CardContent>
        </Card>
    );
}
