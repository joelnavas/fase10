
'use client';
import type { PlayerState, GameMode } from '@/lib/types';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '../ui/badge';
import type { RoundInputs } from './GameBoard';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { Play } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Switch } from '../ui/switch';

type PlayerCardProps = {
  player: PlayerState;
  gameMode: GameMode;
  roundInputs: RoundInputs[string];
  onInputChange: (playerId: string, field: 'score' | 'advanced', value: number | string | boolean) => void;
  onCloseRound: () => void;
  isCurrentTurn?: boolean;
  advancementPosition?: number;
};

export default function PlayerCard({ player, gameMode, roundInputs, onInputChange, onCloseRound, isCurrentTurn, advancementPosition }: PlayerCardProps) {
  
  if (!roundInputs) {
    return null;
  }
  const hasAdvanced = roundInputs.advanced;

  return (
    <Card
      className={cn(
        'flex flex-col transition-all duration-300 bg-card',
        hasAdvanced && 'bg-yellow-400/20 border-yellow-500',
        isCurrentTurn && 'border-red-500 border-2'
      )}
    >
      <CardHeader className="p-4 space-y-3 flex-grow">
        <div className="flex justify-between items-start gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-grow min-w-0">
            <span className="truncate font-semibold" title={player.name}>
              {player.name}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground flex-shrink-0">
             <Badge className="bg-blue-500 text-white text-xs">Fase {player.currentPhase}</Badge>
             {gameMode === 'points' && <span className="font-semibold">P: {player.totalScore}</span>}
          </div>
        </div>

        <div className="space-y-3 pt-2">
           <div className="flex items-center justify-between">
            <Label htmlFor={`advanced-${player.playerId}`} className="text-sm font-medium flex items-center gap-2">
              Avanzó de fase
              <Switch
                id={`advanced-${player.playerId}`}
                checked={roundInputs.advanced}
                onCheckedChange={(checked) => onInputChange(player.playerId, 'advanced', checked)}
              />
            </Label>
            {gameMode === 'no_points' && hasAdvanced && advancementPosition ? (
                <Badge variant="secondary" className="text-lg">
                    {advancementPosition}º
                </Badge>
            ) : null}
          </div>

          {gameMode === 'points' && (
            <div className="space-y-1">
              <Label htmlFor={`score-${player.playerId}`} className="text-xs">
                Puntos de la Ronda
              </Label>
              <Input
                id={`score-${player.playerId}`}
                type="number"
                value={roundInputs.score}
                onChange={(e) => onInputChange(player.playerId, 'score', e.target.value)}
                placeholder="0"
                className="h-9"
              />
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <Button onClick={onCloseRound} className="w-full">
            <Play className="mr-2 h-4 w-4" />
            Cerrar Ronda
        </Button>
      </CardContent>
    </Card>
  );
}
