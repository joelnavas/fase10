
'use client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { PHASES, GameMode } from '@/lib/types';
import { useGameStore } from '@/hooks/useGameStore';
import { Trophy } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export default function RoundPlayerInputs() {
    const gameId = useGameStore.getState().activeGameId!;
    const game = useGameStore(state => state.games[gameId]);
    const { players, gameMode, roundState } = game;
    
    const { updateRoundPlayerData, endRound } = useGameStore(state => ({
      updateRoundPlayerData: state.updateRoundPlayerData,
      endRound: state.endRound,
    }));
    
    if (!roundState) {
        return <div>Cargando ronda...</div>
    }
    
    const handlePointsChange = (playerId: string, value: string) => {
        const points = value === '' ? null : parseInt(value, 10);
        updateRoundPlayerData(gameId, playerId, { points: isNaN(points!) ? null : points });
    };

    const handlePhaseCompletedChange = (playerId: string, completed: boolean) => {
        updateRoundPlayerData(gameId, playerId, { completed });
    };
    
    const handleConfirmEndRound = (closingPlayerId: string) => {
        endRound(gameId, closingPlayerId);
    };

    return (
        <Card>
            <CardContent className="space-y-4 p-4 md:p-6 pt-6 md:pt-6 md:space-y-6">
                 <TooltipProvider>
                    <div className="space-y-4">
                        {players.map(player => {
                            const playerData = roundState.playerData[player.id];
                            const canCloseRound = playerData.completed;
                            const otherPlayerPointsInvalid = gameMode === GameMode.WITH_POINTS && Object.values(roundState.playerData).some((pData, i) => {
                                const p = players.find(p => p.id === Object.keys(roundState.playerData)[i])!;
                                // Check points for players who did NOT close the round
                                return p.id !== player.id && !pData.completed && pData.points === null;
                            });

                            return (
                                <div key={player.id} className={`p-3 md:p-4 rounded-lg transition-all bg-background border`}>
                                    <div className="flex flex-col gap-3">
                                        <div className="flex justify-between items-center w-full">
                                            <div className="flex items-center gap-2">
                                                <h3 className="text-lg md:text-xl font-semibold">{player.name}</h3>
                                                {player.id === roundState.activePlayerId && (
                                                    <Badge>Turno</Badge>
                                                )}
                                            </div>
                                            <p className="text-sm text-muted-foreground text-right">
                                                <span className="font-bold text-primary">{`Fase ${playerData.phase}`}</span>{`: `}
                                                <span className="font-semibold text-foreground/80">{PHASES[playerData.phase - 1]}</span>
                                            </p>
                                        </div>
                                        <div className="flex items-center justify-between gap-2 md:gap-4">
                                            <div className="flex items-center space-x-2">
                                                <Checkbox
                                                    id={`phase-${player.id}`}
                                                    checked={playerData.completed}
                                                    onCheckedChange={(checked) => handlePhaseCompletedChange(player.id, !!checked)}
                                                />
                                                <Label htmlFor={`phase-${player.id}`} className="text-sm md:text-base">Avanzó</Label>
                                            </div>
                                            
                                            <div className="flex items-center gap-2">
                                                {gameMode === GameMode.WITH_POINTS && (
                                                    <div className="w-24">
                                                    <Label htmlFor={`points-${player.id}`} className="sr-only">Puntos</Label>
                                                        <Input
                                                            id={`points-${player.id}`}
                                                            type="number"
                                                            placeholder="Puntos"
                                                            value={playerData.points ?? ''}
                                                            onChange={(e) => handlePointsChange(player.id, e.target.value)}
                                                            className="text-center text-sm md:text-base"
                                                            disabled={playerData.completed}
                                                        />
                                                    </div>
                                                )}
                                                <AlertDialog>
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <AlertDialogTrigger asChild>
                                                                <Button
                                                                    variant={'outline'}
                                                                    size="sm"
                                                                    disabled={!canCloseRound || otherPlayerPointsInvalid}
                                                                >
                                                                    <Trophy className="mr-2 h-4 w-4" />
                                                                    Cerró
                                                                </Button>
                                                            </AlertDialogTrigger>
                                                        </TooltipTrigger>
                                                        {(!canCloseRound || otherPlayerPointsInvalid) && (
                                                            <TooltipContent>
                                                                <p>{!canCloseRound ? "El jugador debe avanzar de fase para poder cerrar." : "Debes ingresar los puntos de los otros jugadores."}</p>
                                                            </TooltipContent>
                                                        )}
                                                    </Tooltip>

                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>¿Finalizar la Ronda?</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                {`Confirmas que ${player.name} cerró la ronda. Se calcularán las puntuaciones y se avanzará a la siguiente ronda. Esta acción no se puede deshacer.`}
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                            <AlertDialogAction onClick={() => handleConfirmEndRound(player.id)}>Confirmar</AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </TooltipProvider>
            </CardContent>
        </Card>
    );
}
