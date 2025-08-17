'use client';
import { useGameStore } from '@/hooks/useGameStore';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableCaption
} from '@/components/ui/table';
import { Trophy, BarChart2 } from 'lucide-react';

export default function PlayerStats() {
    const games = useGameStore(state => state.games);
    const getPlayerStats = useGameStore(state => state.getPlayerStats);

    const allPlayers = Object.values(games)
        .flatMap(game => game.players)
        .reduce((acc, player) => {
            if (!acc.some(p => p.id === player.id)) {
                acc.push(player);
            }
            return acc;
        }, [] as { id: string; name: string }[]);

    if (allPlayers.length === 0) {
        return (
             <div className="text-center p-8">
                <BarChart2 className="h-16 w-16 mx-auto text-muted-foreground" />
                <p className="mt-4 text-muted-foreground">No hay datos de jugadores para mostrar.</p>
                <p className="text-sm text-muted-foreground">Completa una partida para ver las estadísticas.</p>
            </div>
        )
    }

    const playerStatsData = allPlayers.map(player => ({
        ...player,
        stats: getPlayerStats(player.id)
    })).sort((a,b) => b.stats.wins - a.stats.wins || a.stats.avgScore - b.stats.avgScore);

    return (
        <Table>
            <TableCaption>Resumen de estadísticas de todos los tiempos.</TableCaption>
            <TableHeader>
                <TableRow>
                    <TableHead className="sticky left-0 bg-card">Jugador</TableHead>
                    <TableHead className="text-center">Partidas Jugadas</TableHead>
                    <TableHead className="text-center">Victorias</TableHead>
                    <TableHead className="text-center">% de Victorias</TableHead>
                    <TableHead className="text-center">Puntaje Promedio</TableHead>
                    <TableHead className="text-center">Fases Completadas</TableHead>
                    <TableHead className="text-center">Rondas Cerradas</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {playerStatsData.map(({ id, name, stats }) => (
                    <TableRow key={id} className="hover:bg-muted/50">
                        <TableCell className="font-medium flex items-center gap-2 sticky left-0 bg-card">
                            {playerStatsData.indexOf(playerStatsData.find(p=>p.id === id)!) === 0 && <Trophy className='w-4 h-4 text-yellow-500' />}
                            {name}
                        </TableCell>
                        <TableCell className="text-center">{stats.gamesPlayed}</TableCell>
                        <TableCell className="text-center">{stats.wins}</TableCell>
                        <TableCell className="text-center">{stats.winRate.toFixed(1)}%</TableCell>
                        <TableCell className="text-center">{stats.avgScore.toFixed(0)}</TableCell>
                        <TableCell className="text-center">{stats.phasesCompleted}</TableCell>
                        <TableCell className="text-center">{stats.roundsAsCloser}</TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}
