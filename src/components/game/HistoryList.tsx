'use client';

import { useGameStore } from "@/hooks/useGameStore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Crown, Gamepad2, ArrowRight } from "lucide-react";
import ClientOnlyDate from "../shared/ClientOnlyDate";
import Link from "next/link";
import { Button } from "../ui/button";

export default function HistoryList() {
    const { games } = useGameStore();

    const finishedGames = games
        .filter(g => g.status === 'finished' && g.winner)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    if (finishedGames.length === 0) {
        return (
            <div className="text-center text-muted-foreground py-10">
                <Gamepad2 className="mx-auto h-12 w-12" />
                <p className="mt-4 text-lg">No hay partidas finalizadas.</p>
                <p>¡Completa una partida para verla aquí!</p>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {finishedGames.map(game => (
                <Card key={game.id} className="hover:bg-muted/50 transition-colors">
                    <Link href={`/game/${game.id}`} className="block">
                        <CardHeader>
                            <CardTitle className="flex items-center justify-between">
                                <span>Partida del <ClientOnlyDate dateString={game.createdAt} format="date" /></span>
                                <Badge variant={game.gameMode === 'points' ? 'default' : 'secondary'}>
                                    {game.gameMode === 'points' ? 'Con Puntos' : 'Sin Puntos'}
                                </Badge>
                            </CardTitle>
                            <CardDescription>
                                Jugadores: {game.players.map(p => p.name).join(', ')}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-lg font-semibold text-primary">
                                <Crown className="h-6 w-6 text-yellow-500" />
                                <span>Ganador: {game.winner?.name}</span>
                            </div>
                            <Button variant="ghost" size="sm">
                                Ver Detalles <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </CardContent>
                    </Link>
                </Card>
            ))}
        </div>
    )
}
