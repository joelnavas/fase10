'use client';

import type { Player, PlayerState, GameMode } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trophy } from 'lucide-react';
import { Badge } from '../ui/badge';
import { useMemo } from 'react';

type LeaderboardProps = {
  players: Player[];
  playerStates: PlayerState[];
  gameMode: GameMode;
  currentPlayerTurnId: string;
};

export default function Leaderboard({ players, playerStates, gameMode, currentPlayerTurnId }: LeaderboardProps) {
  const playerRanks = useMemo(() => {
    const sortedPlayers = [...playerStates].sort((a, b) => {
      if (b.currentPhase !== a.currentPhase) {
        return b.currentPhase - a.currentPhase;
      }
      return a.totalScore - b.totalScore;
    });
    
    const ranks = new Map<string, number>();
    sortedPlayers.forEach((player, index) => {
      ranks.set(player.playerId, index + 1);
    });
    return ranks;
  }, [playerStates]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
          <Trophy className="text-primary" />
          Tabla de Posiciones
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">Pos</TableHead>
              <TableHead>Jugador</TableHead>
              <TableHead className="text-center">Fase</TableHead>
              {gameMode === 'points' && <TableHead className="text-right">Puntos</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {players.map((player) => {
              const playerState = playerStates.find(ps => ps.playerId === player.id);
              if (!playerState) return null;
              
              return (
                <TableRow key={player.id} className={playerRanks.get(player.id) === 1 ? 'bg-primary/10' : ''}>
                  <TableCell className="font-bold">{playerRanks.get(player.id)}</TableCell>
                  <TableCell className="font-medium flex items-center gap-2">
                    {player.name}
                    {player.id === currentPlayerTurnId && (
                      <Badge variant="destructive">Turno</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-center">{playerState.currentPhase}</TableCell>
                  {gameMode === 'points' && (
                    <TableCell className="text-right font-mono">{playerState.totalScore}</TableCell>
                  )}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
