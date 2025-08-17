'use client';
import { useState, useEffect } from 'react';
import { useGameStore } from '@/hooks/useGameStore';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableCaption } from '@/components/ui/table';
import { Trophy, BarChart2, ChevronDown, Users, Calendar, Target, ExternalLink } from 'lucide-react';
import { Game, GameMode, Player } from '@/lib/types';
import ClientOnlyDate from '../shared/ClientOnlyDate';
import { Button } from '../ui/button';
import Link from 'next/link';
import { Badge } from '../ui/badge';


interface PlayerWithStats {
    id: string;
    name: string;
    stats: ReturnType<useGameStore['getState']['getPlayerStats']>;
    games: Game[];
}

export default function PlayerStats() {
    const games = useGameStore(state => state.games);
    const getPlayerStats = useGameStore(state => state.getPlayerStats);
    const getGamesByPlayerId = useGameStore(state => state.getGamesByPlayerId);

    const [playerStatsData, setPlayerStatsData] = useState<PlayerWithStats[]>([]);

    useEffect(() => {
        const allPlayers = Object.values(games)
            .flatMap(game => game.players)
            .reduce((acc, player) => {
                if (!acc.some(p => p.id === player.id)) {
                    acc.push({id: player.id, name: player.name});
                }
                return acc;
            }, [] as { id: string; name: string }[]);

        const statsData = allPlayers.map(player => ({
            ...player,
            stats: getPlayerStats(player.id),
            games: getGamesByPlayerId(player.id)
        })).sort((a,b) => b.stats.wins - a.stats.wins || a.stats.avgScore - b.stats.avgScore);
        
        setPlayerStatsData(statsData);
    }, [games, getPlayerStats, getGamesByPlayerId]);


    if (playerStatsData.length === 0) {
        return (
             <div className="text-center p-8">
                <BarChart2 className="h-16 w-16 mx-auto text-muted-foreground" />
                <p className="mt-4 text-muted-foreground">No hay datos de jugadores para mostrar.</p>
                <p className="text-sm text-muted-foreground">Completa una partida para ver las estadísticas.</p>
            </div>
        )
    }

    return (
        <Accordion type="single" collapsible className="w-full">
            {playerStatsData.map(({ id, name, stats }, index) => (
                <AccordionItem value={`player-${id}`} key={id}>
                    <AccordionTrigger className="hover:bg-muted/50 px-4 rounded-lg">
                        <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-4">
                                {index === 0 && <Trophy className='w-5 h-5 text-yellow-500' />}
                                <span className="font-bold text-lg">{name}</span>
                            </div>
                            <div className="flex items-center gap-6 text-sm text-muted-foreground pr-4">
                                <span>Victorias: <strong className="text-foreground">{stats.wins}</strong></span>
                                <span>Jugadas: <strong className="text-foreground">{stats.gamesPlayed}</strong></span>
                                <span>Win Rate: <strong className="text-foreground">{stats.winRate.toFixed(1)}%</strong></span>
                            </div>
                        </div>
                    </AccordionTrigger>
                    <AccordionContent>
                        <div className="p-4 border-t">
                            <h4 className="font-semibold text-lg mb-2">Resumen de Partidas</h4>
                            <GameHistoryForPlayer playerId={id} />
                        </div>
                    </AccordionContent>
                </AccordionItem>
            ))}
        </Accordion>
    );
}

function GameHistoryForPlayer({ playerId }: { playerId: string }) {
    const games = useGameStore(state => state.getGamesByPlayerId(playerId));

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead><Calendar className="inline-block w-4 h-4 mr-1"/> Fecha</TableHead>
                    <TableHead><Users className="inline-block w-4 h-4 mr-1"/>Oponentes</TableHead>
                    <TableHead><Target className="inline-block w-4 h-4 mr-1"/>Resultado</TableHead>
                    <TableHead className="text-center">Puntaje</TableHead>
                    <TableHead>Modalidad</TableHead>
                    <TableHead></TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {games.map(game => {
                    const playerInGame = game.players.find(p => p.id === playerId);
                    const isWinner = game.winner?.id === playerId;
                    const opponents = game.players.filter(p => p.id !== playerId).map(p => p.name).join(', ');

                    return (
                        <TableRow key={game.id}>
                            <TableCell>
                                <ClientOnlyDate dateString={game.createdAt} format="date" />
                            </TableCell>
                            <TableCell className="text-muted-foreground">{opponents}</TableCell>
                            <TableCell>
                                {game.status === 'finished' ? (
                                    isWinner ? <Badge variant="default" className="bg-green-600">Victoria</Badge> : <Badge variant="destructive">Derrota</Badge>
                                ) : (
                                    <Badge variant="secondary">En Curso</Badge>
                                )}
                            </TableCell>
                            <TableCell className="text-center font-semibold">{playerInGame?.score}</TableCell>
                            <TableCell>{game.gameMode === GameMode.WITH_POINTS ? 'Con Puntos' : 'Sin Puntos'}</TableCell>
                            <TableCell>
                                <Button variant="ghost" size="sm" asChild>
                                    <Link href={`/game/${game.id}`} title="Ver partida">
                                        <ExternalLink className="w-4 h-4"/>
                                    </Link>
                                </Button>
                            </TableCell>
                        </TableRow>
                    )
                })}
            </TableBody>
        </Table>
    )

}
