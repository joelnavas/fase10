
'use client';

import type { Player, PlayerState, GameMode, Game } from '@/lib/types';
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
  roundHistory: Game['roundHistory'];
  gameStatus: Game['status'];
  winner?: PlayerState;
};

export default function Leaderboard({ players, playerStates, gameMode, currentPlayerTurnId, roundHistory, gameStatus, winner }: LeaderboardProps) {
  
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

  const roundsClosedCount = useMemo(() => {
    const counts = new Map<string, number>();
    roundHistory.forEach(round => {
        if(round.closer?.playerId) {
            const currentCount = counts.get(round.closer.playerId) ?? 0;
            counts.set(round.closer.playerId, currentCount + 1);
        }
    });
    return counts;
  }, [roundHistory]);

  const getPhaseDisplay = (playerState: PlayerState) => {
    if (winner && winner.playerId === playerState.playerId) {
        return <Badge className="text-base">Ganador</Badge>;
    }
    if (playerState.currentPhase > 10) {
        return <span className="text-lg font-semibold">Finalizó</span>;
    }
    return <span className="text-lg font-bold">{playerState.currentPhase}</span>;
  };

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
              <TableHead className="text-center w-[120px]">Rondas Cerradas</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {players.map((player) => {
              const playerState = playerStates.find(ps => ps.playerId === player.id);
              if (!playerState) return null;
              
              const rank = playerRanks.get(player.id) ?? 0;

              return (
                <TableRow key={player.id} className={(winner && winner.playerId === player.id) ? 'bg-primary/20' : rank === 1 ? 'bg-primary/10' : ''}>
                  <TableCell className="font-bold">{rank}</TableCell>
                  <TableCell className="font-medium flex items-center gap-2">
                    {player.name}
                    {player.id === currentPlayerTurnId && gameStatus === 'ongoing' && (
                      <Badge variant="destructive">Turno</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-center">{getPhaseDisplay(playerState)}</TableCell>
                  {gameMode === 'points' && (
                    <TableCell className="text-right font-mono">{playerState.totalScore}</TableCell>
                  )}
                  <TableCell className="text-center font-mono">
                    {roundsClosedCount.get(player.id) || 0}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
