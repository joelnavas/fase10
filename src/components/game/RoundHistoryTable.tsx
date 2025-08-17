'use client';
import { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableCaption } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Round, Game, GameMode } from '@/lib/types';
import { Flag, Clock, CheckCircle, XCircle, Trophy, ChevronsUpDown } from 'lucide-react';
import { Button } from '../ui/button';

interface RoundHistoryTableProps {
    game: Game;
}

export default function RoundHistoryTable({ game }: RoundHistoryTableProps) {
    const { history, players } = { history: game.roundHistory, players: game.players };
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

    if (history.length === 0) {
        return null;
    }

    const toggleSortOrder = () => {
        setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    };

    const sortedHistory = [...history].sort((a, b) => {
        if (sortOrder === 'asc') {
            return a.roundNumber - b.roundNumber;
        }
        return b.roundNumber - a.roundNumber;
    });

    const formatDuration = (seconds: number) => {
        const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
        const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
        const s = Math.round(seconds % 60).toString().padStart(2, '0');
        if (h !== '00') return `${h}h ${m}m ${s}s`;
        if (m !== '00') return `${m}m ${s}s`;
        return `${s}s`;
    };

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

    const getOrdinalSuffix = (n: number) => {
        if (typeof n !== 'number' || isNaN(n) || n < 1) return '';
        return `${n}º`;
    };

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="font-headline text-2xl">Historial por Ronda</CardTitle>
                <Button variant="outline" size="sm" onClick={toggleSortOrder}>
                    <ChevronsUpDown className="mr-2 h-4 w-4" />
                    Ordenar ({sortOrder === 'asc' ? 'Asc' : 'Desc'})
                </Button>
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
                        {sortedHistory.map(round => {
                            const isFinalRoundOfFinishedGame = game.status === 'finished' && round.roundNumber === game.currentRound;

                            return (
                                <TableRow key={round.roundNumber}>
                                    <TableCell className="font-medium text-center sticky left-0 bg-card">{round.roundNumber}</TableCell>
                                    {players.map(player => {
                                        const scoreData = round.scores.find(s => s.playerId === player.id);
                                        const playerAtEndState = game.players.find(p => p.id === player.id);
                                        const phaseNumberAtRound = playerPhaseAtRound[round.roundNumber]?.[player.id] ?? 1;
                                        const didAdvance = scoreData?.phaseAchieved;
                                        const phaseToShow = didAdvance ? phaseNumberAtRound + 1 : phaseNumberAtRound;

                                        if (isFinalRoundOfFinishedGame) {
                                            const isWinner = player.id === game.winner?.id;
                                            const didFinishRace = playerAtEndState && playerAtEndState.currentPhase > 10;
                                            
                                            if (isWinner) {
                                                return (
                                                    <TableCell key={player.id} className="text-center">
                                                        <div className="flex flex-col items-center justify-center space-y-1">
                                                            {game.gameMode === GameMode.WITH_POINTS && <span className="font-semibold">{scoreData?.points ?? '-'}</span>}
                                                            <div className="flex items-center gap-1 text-lg font-bold text-yellow-600">
                                                                <Trophy className="h-5 w-5"/>
                                                                <span>Ganador</span>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                )
                                            }
                                            
                                            if(didFinishRace) {
                                                const advancementOrder = round.finalistsAdvancementOrder?.indexOf(player.id);
                                                const positionText = (advancementOrder !== undefined && advancementOrder !== -1) ? ` (${getOrdinalSuffix(advancementOrder + 1)})` : '';
                                                return (
                                                     <TableCell key={player.id} className="text-center">
                                                        <div className="flex flex-col items-center justify-center space-y-1">
                                                            {game.gameMode === GameMode.WITH_POINTS && <span className="font-semibold">{scoreData?.points ?? '-'}</span>}
                                                             <div className="flex items-center gap-1 font-semibold text-green-600">
                                                                <CheckCircle className="h-4 w-4"/>
                                                                <span>Finalizó{game.gameMode === GameMode.WITHOUT_POINTS && positionText}</span>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                )
                                            }
                                        }

                                        return (
                                            <TableCell key={player.id} className="text-center">
                                                <div className="flex flex-col items-center justify-center space-y-1">
                                                    {game.gameMode === GameMode.WITH_POINTS && <span className="font-semibold">{scoreData?.points ?? '-'}</span>}
                                                    <div className={`flex items-center gap-1 text-sm font-medium ${didAdvance ? 'text-green-600' : 'text-red-600'}`}>
                                                        {didAdvance ? <CheckCircle className="h-4 w-4"/> : <XCircle className="h-4 w-4" />}
                                                        <span>Fase {phaseToShow > 10 ? 10 : phaseToShow}</span>
                                                    </div>
                                                    {round.closingPlayerId === player.id && <Flag className="h-4 w-4 mt-1 text-blue-600" title="Cerró la ronda" />}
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
                            )
                        })}
                    </TableBody>
                    <TableCaption>
                        Resultados de cada ronda.
                        <CheckCircle className="inline h-3 w-3 mx-1 text-green-600"/> indica fase completada.
                        <XCircle className="inline h-3 w-3 mx-1 text-red-600"/> indica fase no completada.
                        <Flag className="inline h-4 w-4 mx-1 text-blue-600"/> indica quién cerró.
                    </TableCaption>
                </Table>
            </CardContent>
        </Card>
    );
}
