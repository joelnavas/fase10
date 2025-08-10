'use client';
import { Game } from "@/lib/types";
import { BarChart, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Badge } from "../ui/badge";

type GameStatsProps = {
    game: Game;
};

export default function GameStats({ game }: GameStatsProps) {
    if (!game) return null;

    const maxRound = game.currentRound - 1;

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline">
                    <BarChart className="text-primary" />
                    Estadísticas de la Partida
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[150px]">
                                    <div className="flex items-center gap-2">
                                        <Users className="h-4 w-4" />
                                        Jugador
                                    </div>
                                </TableHead>
                                {Array.from({ length: maxRound }, (_, i) => i + 1).map(roundNum => (
                                    <TableHead key={roundNum} className="text-center min-w-[100px]">Ronda {roundNum}</TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {game.players.map(player => {
                                const playerState = game.playerStates.find(ps => ps.playerId === player.id);
                                if (!playerState) return null;

                                return (
                                    <TableRow key={player.id}>
                                        <TableCell className="font-medium">{player.name}</TableCell>
                                        {Array.from({ length: maxRound }, (_, i) => i + 1).map(roundNum => {
                                            const roundData = playerState.progress.find(p => p.roundNumber === roundNum);
                                            return (
                                                <TableCell key={`${player.id}-${roundNum}`} className="text-center">
                                                    {roundData ? (
                                                        <div className="flex flex-col items-center gap-1">
                                                            <Badge variant={roundData.advanced ? 'default' : 'secondary'}>
                                                                Fase {roundData.phase}
                                                            </Badge>
                                                            {game.gameMode === 'points' && (
                                                                <span className="text-xs text-muted-foreground">
                                                                    ({roundData.score} pts)
                                                                </span>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <span className="text-muted-foreground">-</span>
                                                    )}
                                                </TableCell>
                                            );
                                        })}
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
}
