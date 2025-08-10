'use client';
import { Game } from "@/lib/types";
import { BarChart, Users, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { useMemo } from "react";

type GameStatsProps = {
    game: Game;
};

type PhaseStats = {
    [playerId: string]: {
        [phase: number]: number;
    }
}

export default function GameStats({ game }: GameStatsProps) {
    if (!game) return null;

    const phaseStats: PhaseStats = useMemo(() => {
        const stats: PhaseStats = {};

        // Initialize stats for all players
        for (const player of game.players) {
            stats[player.id] = {};
            for (let i = 1; i <= 10; i++) {
                stats[player.id][i] = 0;
            }
        }
        
        // Calculate stats from player progress
        for (const playerState of game.playerStates) {
            for (const progress of playerState.progress) {
                const phase = progress.phase;
                if (stats[playerState.playerId][phase] !== undefined) {
                    stats[playerState.playerId][phase]++;
                }
            }
        }

        return stats;

    }, [game.playerStates, game.players]);
    
    const phases = Array.from({ length: 10 }, (_, i) => i + 1);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline">
                    <BarChart className="text-primary" />
                    Rondas por Fase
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
                                {phases.map(phaseNum => (
                                    <TableHead key={phaseNum} className="text-center min-w-[80px]">
                                        <div className="flex flex-col items-center">
                                            <Zap className="h-4 w-4" />
                                            <span>Fase {phaseNum}</span>
                                        </div>
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {game.players.map(player => {
                                const playerStats = phaseStats[player.id];
                                if (!playerStats) return null;

                                return (
                                    <TableRow key={player.id}>
                                        <TableCell className="font-medium">{player.name}</TableCell>
                                        {phases.map(phaseNum => (
                                            <TableCell key={`${player.id}-${phaseNum}`} className="text-center font-mono text-lg">
                                                {playerStats[phaseNum] || 0}
                                            </TableCell>
                                        ))}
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
