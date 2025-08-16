'use client';
import { Game } from "@/lib/types";
import { BarChart, Users, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { useMemo } from "react";
import { cn } from "@/lib/utils";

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

        // Initialize stats for all players and phases
        for (const player of game.players) {
            stats[player.id] = {};
            for (let i = 1; i <= 10; i++) {
                stats[player.id][i] = 0;
            }
        }

        // Iterate through each player's progress history
        for (const playerState of game.playerStates) {
            // Count round 1 as one round in phase 1
            if (stats[playerState.playerId]?.[1] !== undefined) {
                 stats[playerState.playerId][1]++;
            }
           
            // Count rounds based on progress entries
            playerState.progress.forEach((entry, index) => {
                const nextPhase = entry.phase + (entry.advanced ? 1 : 0);
                if (index < playerState.progress.length) {
                    if (stats[playerState.playerId]?.[nextPhase] !== undefined) {
                        stats[playerState.playerId][nextPhase]++;
                    }
                }
            });
        }

        return stats;

    }, [game]);
    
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
                                <TableHead className="w-[150px] sticky left-0 bg-card">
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
                                        <TableCell className="font-medium sticky left-0 bg-card">{player.name}</TableCell>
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
