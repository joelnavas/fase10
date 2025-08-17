'use client';

import { useGameStore } from "@/hooks/useGameStore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "../ui/card";
import { Button } from "../ui/button";
import { Play, Trash2 } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import ClientOnlyDate from "../shared/ClientOnlyDate";
import { Badge } from "../ui/badge";

export default function OngoingGamesList() {
    const { games, deleteGame } = useGameStore();
    const { toast } = useToast();

    const ongoingGames = games
        .filter(g => g.status === 'ongoing')
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const handleDelete = (id: string, event: React.MouseEvent) => {
        event.preventDefault();
        event.stopPropagation();
        deleteGame(id);
        toast({
            title: "Partida Cancelada",
            description: "La partida ha sido eliminada.",
        });
    };

    if (ongoingGames.length === 0) {
        return null;
    }

    return (
        <div className="w-full max-w-2xl">
            <h2 className="text-2xl font-bold text-center mb-4 font-headline">Partidas en Curso</h2>
            <div className="space-y-4">
                {ongoingGames.map(game => (
                    <Card key={game.id} className="hover:bg-muted/50 transition-colors">
                        <Link href={`/game/${game.id}`} className="block">
                            <CardHeader>
                                <CardTitle className="flex items-center justify-between">
                                    <span>Partida del <ClientOnlyDate dateString={game.createdAt} format="datetime" /></span>
                                    <Badge>En Curso</Badge>
                                </CardTitle>
                                <CardDescription>
                                    Jugadores: {game.players.map(p => p.name).join(', ')}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p>Ronda actual: {game.currentRound}</p>
                            </CardContent>
                        </Link>
                        <CardFooter className="flex justify-end gap-2">
                            <Button variant="destructive" size="sm" onClick={(e) => handleDelete(game.id, e)}>
                                <Trash2 className="mr-2 h-4 w-4" />
                                Cancelar
                                </Button>
                            <Button asChild size="sm">
                                <Link href={`/game/${game.id}`}>
                                    <Play className="mr-2 h-4 w-4" />
                                    Continuar Partida
                                </Link>
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    )
}
