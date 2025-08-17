'use client';
import { Game, Player, PHASES } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useGameStore } from '@/hooks/useGameStore';
import { Trophy } from 'lucide-react';

interface PlayerScoresProps {
    game: Game;
}

export default function PlayerScores({ game }: PlayerScoresProps) {
    const activePlayerId = useGameStore(state => state.games[game.id]?.roundState?.activePlayerId);

    const sortedPlayers = [...game.players].sort((a, b) => {
        if (a.currentPhase !== b.currentPhase) {
            return b.currentPhase - a.currentPhase;
        }
        return a.score - b.score;
    });

    const getClosedRoundsCount = (playerId: string) => {
        return game.roundHistory.filter(round => round.closingPlayerId === playerId).length;
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-2xl">Tabla de Posiciones</CardTitle>
                <CardDescription>Progreso de los jugadores en la partida.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Jugador</TableHead>
                            <TableHead className="text-center">Fase</TableHead>
                            {game.gameMode === 'WITH_POINTS' && <TableHead className="text-center">Puntos</TableHead>}
                            <TableHead className="text-center">Rondas Cerradas</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sortedPlayers.map((player) => (
                            <TableRow key={player.id} className={player.id === activePlayerId ? 'bg-primary/10' : ''}>
                                <TableCell className={`font-medium ${player.id === activePlayerId ? 'text-primary' : ''}`}>
                                     <div className="flex items-center gap-2">
                                        {game.status === 'finished' && game.winner?.id === player.id && <Trophy className="h-4 w-4 text-yellow-500" />}
                                        <span>{player.name}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="text-center font-semibold">
                                    {player.currentPhase > PHASES.length ? (
                                        <span className="flex items-center justify-center gap-2 text-green-600">
                                            Finalizó
                                        </span>
                                    ) : (
                                        player.currentPhase
                                    )}
                                </TableCell>
                                 {game.gameMode === 'WITH_POINTS' && <TableCell className="text-center font-semibold">{player.score}</TableCell>}
                                <TableCell className="text-center font-semibold">{getClosedRoundsCount(player.id)}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
