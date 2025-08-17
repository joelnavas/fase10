'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Player, PHASES, GameMode, RoundState } from '@/lib/types';
import { useGameStore } from '@/hooks/useGameStore';
import { Trophy, Clock } from 'lucide-react';
import ClientOnlyDate from '../shared/ClientOnlyDate';

interface RoundCardProps {
    roundState: RoundState;
    players: Player[];
    onEndRound: (closingPlayerId: string, scores: { playerId: string, points: number | null, phaseAchieved: boolean }[]) => void;
    gameMode: GameMode;
}

export default function RoundCard({ roundState, players, onEndRound, gameMode }: RoundCardProps) {
    const [closingPlayerId, setClosingPlayerId] = useState<string | null>(null);
    const [showConfirmDialog, setShowConfirmDialog] = useState(false);
    const updateRoundPlayerData = useGameStore(state => state.updateRoundPlayerData);
    const gameId = useGameStore.getState().activeGameId!;

    const [elapsedTime, setElapsedTime] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setElapsedTime(Math.floor((new Date().getTime() - new Date(roundState.startTime).getTime()) / 1000));
        }, 1000);

        return () => clearInterval(timer);
    }, [roundState.startTime]);

    const formatTime = (seconds: number) => {
        const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
        const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${h}:${m}:${s}`;
    };
    
    const handlePointsChange = (playerId: string, value: string) => {
        const points = value === '' ? null : parseInt(value, 10);
        updateRoundPlayerData(gameId, playerId, { points: isNaN(points!) ? null : points });
    };

    const handlePhaseCompletedChange = (playerId: string, completed: boolean) => {
        updateRoundPlayerData(gameId, playerId, { completed });
    };
    
    const handleConfirmEndRound = () => {
        if (!closingPlayerId) return;

        const roundScores = players.map(player => {
            const playerData = roundState.playerData[player.id];
            const isCloser = player.id === closingPlayerId;
            return {
                playerId: player.id,
                points: isCloser ? 0 : (playerData.points ?? 0),
                phaseAchieved: isCloser ? true : (playerData.completed ?? false),
            };
        });

        onEndRound(closingPlayerId, roundScores);
        setClosingPlayerId(null);
        setShowConfirmDialog(false);
    };

    const isConfirmButtonDisabled = !closingPlayerId || (gameMode === GameMode.WITH_POINTS && Object.values(roundState.playerData).some(p => p.points === null));

    const getPlayerForId = (id: string) => players.find(p => p.id === id);

    return (
        <Card className="shadow-lg">
            <CardHeader>
                <div className="flex justify-between items-center">
                    <div>
                        <CardTitle className="text-3xl font-headline">Ronda {roundState.roundNumber}</CardTitle>
                        <CardDescription>
                            Registra quién avanzó de fase y los puntos de cada jugador.
                        </CardDescription>
                    </div>
                    <div className="flex items-center gap-2 text-xl font-semibold font-headline bg-muted px-3 py-1 rounded-md">
                        <Clock className="h-6 w-6" />
                        <span>{formatTime(elapsedTime)}</span>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-4">
                    {players.map(player => {
                        const playerData = roundState.playerData[player.id];
                        const isSelectedAsCloser = closingPlayerId === player.id;
                        
                        return (
                            <div key={player.id} className={`p-4 rounded-lg transition-all ${isSelectedAsCloser ? 'bg-primary/20 border-primary border-2' : 'bg-card border'}`}>
                                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                                    <div className="flex-1 mb-4 md:mb-0">
                                        <h3 className="text-xl font-semibold">{player.name}</h3>
                                        <p className="text-sm text-muted-foreground">
                                            Fase Actual: {playerData.phase} - {PHASES[playerData.phase - 1]}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center space-x-2">
                                            <Checkbox
                                                id={`phase-${player.id}`}
                                                checked={isSelectedAsCloser || playerData.completed}
                                                onCheckedChange={(checked) => handlePhaseCompletedChange(player.id, !!checked)}
                                                disabled={isSelectedAsCloser}
                                            />
                                            <Label htmlFor={`phase-${player.id}`} className="text-base">Avanzó de Fase</Label>
                                        </div>
                                        {gameMode === GameMode.WITH_POINTS && (
                                            <div className="w-28">
                                            <Label htmlFor={`points-${player.id}`} className="sr-only">Puntos</Label>
                                                <Input
                                                    id={`points-${player.id}`}
                                                    type="number"
                                                    placeholder="Puntos"
                                                    value={isSelectedAsCloser ? '0' : playerData.points ?? ''}
                                                    onChange={(e) => handlePointsChange(player.id, e.target.value)}
                                                    className="text-center text-base"
                                                    disabled={isSelectedAsCloser}
                                                />
                                            </div>
                                        )}
                                        <Button
                                            variant={isSelectedAsCloser ? 'default' : 'outline'}
                                            onClick={() => setClosingPlayerId(isSelectedAsCloser ? null : player.id)}
                                            size="sm"
                                        >
                                            <Trophy className="mr-2 h-4 w-4" />
                                            Cerró Ronda
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </CardContent>
            <CardFooter>
                <Button onClick={() => setShowConfirmDialog(true)} disabled={isConfirmButtonDisabled} className="w-full text-lg" size="lg">
                    Finalizar Ronda
                </Button>
            </CardFooter>

            <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Estás seguro de finalizar la ronda?</AlertDialogTitle>
                        <AlertDialogDescription>
                            {closingPlayerId && `El jugador ${getPlayerForId(closingPlayerId)?.name} cerró la ronda. `}
                            Se calcularán las puntuaciones y se avanzará a la siguiente ronda. Esta acción no se puede deshacer.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleConfirmEndRound}>Confirmar</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </Card>
    );
}