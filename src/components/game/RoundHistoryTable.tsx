'use client';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableCaption } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Round, Player } from '@/lib/types';
import { Trophy, Clock, CheckCircle, XCircle } from 'lucide-react';

interface RoundHistoryTableProps {
    history: Round[];
    players: Player[];
}

export default function RoundHistoryTable({ history, players }: RoundHistoryTableProps) {
    if (history.length === 0) {
        return null;
    }

    // Helper function to get player's name
    const getPlayerName = (playerId: string) => {
        return players.find(p => p.id === playerId)?.name || 'N/A';
    };
    
    // Helper to format duration
    const formatDuration = (seconds: number) => {
        const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
        const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
        const s = Math.round(seconds % 60).toString().padStart(2, '0');
        if (h !== '00') return `${h}h ${m}m ${s}s`;
        if (m !== '00') return `${m}m ${s}s`;
        return `${s}s`;
    };

    // Reconstruct the phase for each player at each round
    const playerPhaseAtRound: { [roundNum: number]: { [playerId: string]: number } } = {};
    players.forEach(player => {
        let currentPhase = 1;
        history.forEach(round => {
            if (!playerPhaseAtRound[round.roundNumber]) {
                playerPhaseAtRound[round.roundNumber] = {};
            }
            playerPhaseAtRound[round.roundNumber][player.id] = currentPhase;
            const scoreData = round.scores.find(s => s.playerId === player.id);
            if (scoreData?.phaseAchieved) {
                currentPhase++;
            }
        });
    });

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-2xl">Historial por Ronda</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="text-center sticky left-0 bg-card">Ronda</TableHead>
                            {players.map(player => (
                                <TableHead key={player.id} className="text-center">{player.name}</TableHead>
                            ))}
                            <TableHead className="text-center">Duración</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {history.slice().reverse().map(round => (
                            <TableRow key={round.roundNumber}>
                                <TableCell className="font-medium text-center sticky left-0 bg-card">{round.roundNumber}</TableCell>
                                {players.map(player => {
                                    const scoreData = round.scores.find(s => s.playerId === player.id);
                                    const phaseNumberAtRound = playerPhaseAtRound[round.roundNumber]?.[player.id] ?? 1;
                                    
                                    return (
                                        <TableCell key={player.id} className="text-center">
                                            <div className="flex flex-col items-center justify-center space-y-1">
                                                <span className="font-semibold">{scoreData?.points ?? '-'}</span>
                                                <div className={`flex items-center gap-1 text-xs font-medium ${scoreData?.phaseAchieved ? 'text-green-600' : 'text-red-600'}`}>
                                                    {scoreData?.phaseAchieved ? <CheckCircle className="h-3 w-3"/> : <XCircle className="h-3 w-3" />}
                                                    <span>Fase {phaseNumberAtRound > 10 ? 10 : phaseNumberAtRound}</span>
                                                </div>
                                                {round.closingPlayerId === player.id && <Trophy className="h-4 w-4 text-yellow-500" title="Cerró la ronda" />}
                                            </div>
                                        </TableCell>
                                    );
                                })}
                                 <TableCell className="text-center">
                                    <div className="flex items-center justify-center gap-1 text-muted-foreground">
                                        <Clock className="h-4 w-4"/>
                                        <span>{formatDuration(round.duration)}</span>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                    <TableCaption>
                        Resultados de cada ronda.
                        <CheckCircle className="inline h-3 w-3 mx-1 text-green-600"/> indica fase completada.
                        <XCircle className="inline h-3 w-3 mx-1 text-red-600"/> indica fase no completada.
                        <Trophy className="inline h-4 w-4 mx-1 text-yellow-500"/> indica quién cerró.
                    </TableCaption>
                </Table>
            </CardContent>
        </Card>
    );
}
