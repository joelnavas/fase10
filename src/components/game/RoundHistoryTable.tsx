
'use client';
import { Game, GameMode } from "@/lib/types";
import { History } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { useMemo } from "react";
import { cn } from "@/lib/utils";

type RoundHistoryTableProps = {
    game: Game;
    gameMode: GameMode;
};

export default function RoundHistoryTable({ game, gameMode }: RoundHistoryTableProps) {
    const roundData = useMemo(() => {
        return game.roundHistory.map(round => {
            const playerProgressInRound: Record<string, { phase: number; advanced: boolean; score: number }> = {};
            
            game.playerStates.forEach(playerState => {
                const progressEntry = playerState.progress.find(p => p.roundNumber === round.roundNumber);
                if (progressEntry) {
                    playerProgressInRound[playerState.playerId] = {
                        phase: progressEntry.phase,
                        advanced: progressEntry.advanced,
                        score: progressEntry.score,
                    };
                }
            });

            return {
                roundNumber: round.roundNumber,
                closer: round.closer,
                playerData: playerProgressInRound
            };
        });
    }, [game]);

    if (roundData.length === 0) {
        return (
             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 font-headline">
                        <History className="text-primary" />
                        Historial por Ronda
                    </CardTitle>
                    <CardDescription>Completa la primera ronda para ver el historial detallado aquí.</CardDescription>
                </CardHeader>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline">
                    <History className="text-primary" />
                    Historial por Ronda
                </CardTitle>
                <CardDescription>Un resumen de lo que pasó en cada ronda de la partida.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[100px] sticky left-0 bg-card font-bold">Ronda #</TableHead>
                                {game.players.map(player => (
                                    <TableHead key={player.id} className="text-center min-w-[150px]">{player.name}</TableHead>
                                ))}
                                <TableHead className="text-center min-w-[120px]">Cerró</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {roundData.map(round => (
                                <TableRow key={round.roundNumber}>
                                    <TableCell className="font-medium sticky left-0 bg-card">{round.roundNumber}</TableCell>
                                    {game.players.map(player => {
                                        const data = round.playerData[player.id];
                                        return (
                                            <TableCell key={player.id} className="text-center">
                                                {data ? (
                                                    <div className={cn(
                                                        "flex items-center justify-center gap-1 font-mono text-lg",
                                                        data.advanced && "font-bold"
                                                    )}>
                                                        <span>{data.advanced ? data.phase + 1 : data.phase}</span>
                                                        {data.advanced && <span title="Avanzó">➡️</span>}
                                                        {gameMode === 'points' && (
                                                            <span className="text-sm text-muted-foreground ml-1">({data.score} pts)</span>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span>-</span>
                                                )}
                                            </TableCell>
                                        );
                                    })}
                                    <TableCell className="text-center">
                                        {round.closer ? (
                                            <div className="flex justify-center">
                                                <div className="border-2 border-red-500 rounded-full px-3 py-1 text-red-500 font-bold text-sm">
                                                    {round.closer.name}
                                                </div>
                                            </div>
                                        ) : (
                                            <span className="text-muted-foreground">N/A</span>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
}
