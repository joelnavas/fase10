'use client';
import { useState, useEffect } from 'react';
import { useGameStore } from '@/hooks/useGameStore';
import { GameMode, PHASES } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Timer, Trophy, CheckCircle, XCircle } from 'lucide-react';

const cardColors = [
    'bg-sky-100/80 dark:bg-sky-900/30 border-sky-200 dark:border-sky-800',
    'bg-teal-100/80 dark:bg-teal-900/30 border-teal-200 dark:border-teal-800',
    'bg-emerald-100/80 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-800',
    'bg-amber-100/80 dark:bg-amber-900/30 border-amber-200 dark:border-amber-800',
    'bg-rose-100/80 dark:bg-rose-900/30 border-rose-200 dark:border-rose-800',
];

export default function RoundCard() {
    const activeGameId = useGameStore(state => state.activeGameId);
    const game = useGameStore(state => activeGameId ? state.games[activeGameId] : null);
    const roundState = game?.roundState;
    const updateRoundPlayerData = useGameStore(state => state.updateRoundPlayerData);
    const endRound = useGameStore(state => state.endRound);

    const [elapsedTime, setElapsedTime] = useState(0);

    useEffect(() => {
        if (!roundState) return;

        const timer = setInterval(() => {
            const now = new Date().getTime();
            const start = new Date(roundState.startTime).getTime();
            setElapsedTime(Math.floor((now - start) / 1000));
        }, 1000);

        return () => clearInterval(timer);
    }, [roundState]);

    if (!game || !roundState) return <div>Cargando ronda...</div>;
    
    const { players, gameMode } = game;
    const { playerData, roundNumber } = roundState;

    const handlePlayerChange = (playerId: string, data: { completed?: boolean; points?: number | null }) => {
        if(activeGameId) updateRoundPlayerData(activeGameId, playerId, data);
    };

    const handleEndRound = (closingPlayerId: string) => {
        if(activeGameId) endRound(activeGameId, closingPlayerId);
    };
    
    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    const canCloseRound = (closingPlayerId: string) => {
        if (game.gameMode === GameMode.WITHOUT_POINTS) {
            return playerData[closingPlayerId].completed;
        }

        // Must have completed phase
        if (!playerData[closingPlayerId].completed) return false;

        // All other players must have points assigned
        for (const player of players) {
            if (player.id !== closingPlayerId && playerData[player.id].points === null) {
                return false;
            }
        }
        return true;
    };
    
    const sortedPlayers = [...players].sort((a, b) => {
        const aIndex = (game.startingPlayerIndex + game.players.indexOf(a)) % game.players.length;
        const bIndex = (game.startingPlayerIndex + game.players.indexOf(b)) % game.players.length;
        return aIndex - bIndex;
    });
    
    const colorClass = cardColors[ (roundNumber-1) % cardColors.length ];

    return (
        <Card className={`backdrop-blur-sm ${colorClass}`}>
            <CardHeader className="flex-row items-center justify-between">
                <div>
                    <CardTitle className="font-headline text-3xl">Ronda {roundNumber}</CardTitle>
                    <CardDescription className="flex items-center gap-1.5"><Timer className="h-4 w-4" /> {formatTime(elapsedTime)}</CardDescription>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {sortedPlayers.map(player => {
                    const data = playerData[player.id];
                    if (!data) return null;
                    const isClosingPlayerDisabled = !canCloseRound(player.id);

                    return (
                        <div key={player.id} className="p-4 rounded-lg bg-card/80 shadow">
                            <div className="flex justify-between items-center mb-4">
                               <div className="flex items-center gap-2">
                                    <span className={`font-bold text-lg ${roundState.activePlayerId === player.id ? 'text-primary' : ''}`}>
                                        {player.name}
                                    </span>
                                    {roundState.activePlayerId === player.id && <span className="text-xs font-semibold bg-primary text-primary-foreground px-2 py-0.5 rounded-full">Turno</span>}
                               </div>
                               <div className="text-right text-sm">
                                    <div className="font-semibold">Fase {data.phase > 10 ? 10 : data.phase}</div>
                                    <div className="text-muted-foreground text-xs">{PHASES[data.phase - 1]}</div>
                               </div>
                            </div>

                             <div className="flex justify-between items-center gap-2">
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id={`completed-${player.id}`}
                                        checked={data.completed}
                                        onCheckedChange={(checked) => handlePlayerChange(player.id, { completed: !!checked })}
                                    />
                                    <Label htmlFor={`completed-${player.id}`} className="text-sm font-medium">Avanzó</Label>
                                </div>
                                
                                {gameMode === GameMode.WITH_POINTS && (
                                     <div className="flex-1 max-w-[120px]">
                                        <Label htmlFor={`points-${player.id}`} className="sr-only">Puntos</Label>
                                        <Input
                                            id={`points-${player.id}`}
                                            type="number"
                                            placeholder="Puntos"
                                            value={data.points === null ? '' : String(data.points)}
                                            onChange={(e) => handlePlayerChange(player.id, { points: e.target.value === '' ? null : Number(e.target.value) })}
                                            disabled={data.completed}
                                            className="text-center"
                                        />
                                    </div>
                                )}
                                
                                <AlertDialog>
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <div tabIndex={isClosingPlayerDisabled ? 0 : -1}>
                                                    <AlertDialogTrigger asChild>
                                                         <Button 
                                                            size="sm" 
                                                            variant={data.completed ? 'default' : 'secondary'}
                                                            disabled={isClosingPlayerDisabled}
                                                            className="w-full"
                                                        >
                                                            <Trophy className="mr-2 h-4 w-4"/>
                                                            Cerró
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                </div>
                                            </TooltipTrigger>
                                            {isClosingPlayerDisabled && (
                                                <TooltipContent>
                                                    <p>
                                                        {
                                                          !data.completed
                                                            ? 'El jugador debe avanzar de fase para poder cerrar.'
                                                            : 'Ingresa los puntos de los otros jugadores.'
                                                        }
                                                    </p>
                                                </TooltipContent>
                                            )}
                                        </Tooltip>
                                    </TooltipProvider>

                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>¿Confirmar cierre de ronda?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                <span className="font-bold">{player.name}</span> cerrará la ronda {roundNumber}.
                                                Se calcularán los puntajes y se avanzará a la siguiente ronda.
                                                <ul className="mt-4 space-y-2 text-sm">
                                                    {players.map(p => (
                                                        <li key={p.id} className="flex items-center justify-between">
                                                            <span className="flex items-center gap-2">
                                                                {playerData[p.id].completed ? <CheckCircle className="h-4 w-4 text-green-500" /> : <XCircle className="h-4 w-4 text-red-500" />}
                                                                {p.name}
                                                            </span>
                                                            <span className="font-mono bg-muted px-2 py-0.5 rounded">
                                                                {gameMode === 'WITH_POINTS' ? `${playerData[p.id].points ?? 0} pts` : '✔️'}
                                                            </span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => handleEndRound(player.id)}>Confirmar</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>
                        </div>
                    );
                })}
            </CardContent>
        </Card>
    );
}
