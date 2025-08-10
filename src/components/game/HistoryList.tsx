'use client';

import { useGameStore } from "@/hooks/useGameStore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "../ui/card";
import { Badge } from "../ui/badge";
import { Crown, Gamepad2, ArrowRight, Clock } from "lucide-react";
import ClientOnlyDate from "../shared/ClientOnlyDate";
import Link from "next/link";
import { Button } from "../ui/button";

function formatDuration(milliseconds: number) {
    if (milliseconds < 0) return "0s";
    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    let duration = "";
    if (hours > 0) duration += `${hours}h `;
    if (minutes > 0) duration += `${minutes}m `;
    if (seconds >= 0) duration += `${seconds}s`;
    
    return duration.trim();
}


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
            {finishedGames.map(game => {
                const durationMs = game.finishedAt ? new Date(game.finishedAt).getTime() - new Date(game.createdAt).getTime() : 0;
                
                return (
                    <Card key={game.id} className="hover:bg-muted/50 transition-colors">
                        <Link href={`/game/${game.id}`} className="block">
                            <CardHeader>
                                <CardTitle className="flex items-center justify-between">
                                    <span>Partida del <ClientOnlyDate dateString={game.createdAt} format="date" /></span>
                                    <Badge variant="secondary">Finalizada</Badge>
                                </CardTitle>
                                <CardDescription>
                                    Jugadores: {game.players.map(p => p.name).join(', ')}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-lg font-semibold">
                                        <Crown className="h-6 w-6 text-yellow-500" />
                                        <span className="text-destructive">Ganador: {game.winner?.name}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Clock className="h-4 w-4" />
                                        <span>Duración: {formatDuration(durationMs)}</span>
                                    </div>
                                </div>
                            </CardContent>
                            <CardFooter className="flex justify-end">
                                <Button variant="ghost" size="sm">
                                    Ver Detalles <ArrowRight className="ml-2 h-4 w-4" />
                                </Button>
                            </CardFooter>
                        </Link>
                    </Card>
                )
            })}
        </div>
    )
}
