'use client';

import type { PlayerState, GameMode } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trophy } from 'lucide-react';
import { Badge } from '../ui/badge';

type LeaderboardProps = {
  playerStates: PlayerState[];
  gameMode: GameMode;
  currentPlayerTurnId: string;
};

export default function Leaderboard({ playerStates, gameMode, currentPlayerTurnId }: LeaderboardProps) {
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
            {playerStates.map((player, index) => (
              <TableRow key={player.playerId} className={index === 0 ? 'bg-primary/10' : ''}>
                <TableCell className="font-bold">{index + 1}</TableCell>
                <TableCell className="font-medium flex items-center gap-2">
                  {player.name}
                  {player.playerId === currentPlayerTurnId && (
                    <Badge variant="outline" className="text-primary border-primary">Turno</Badge>
                  )}
                </TableCell>
                <TableCell className="text-center">{player.currentPhase}</TableCell>
                {gameMode === 'points' && (
                  <TableCell className="text-right font-mono">{player.totalScore}</TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
