'use client';
import { useGameStore } from '@/hooks/useGameStore';
import { GameMode, PHASES } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Trophy, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function RoundPlayerInputs() {
    const { toast } = useToast();
    const activeGameId = useGameStore(state => state.activeGameId);
    const game = useGameStore(state => activeGameId ? state.games[activeGameId] : null);
    const roundState = game?.roundState;
    const activePlayerId = useGameStore(state => activeGameId ? state.games[activeGameId]?.roundState?.activePlayerId : null);
    const updateRoundPlayerData = useGameStore(state => state.updateRoundPlayerData);
    const endRound = useGameStore(state => state.endRound);

    if (!game || !roundState) return <div>Cargando...</div>;
    
    const { players, gameMode } = game;
    const { playerData } = roundState;

    const handlePlayerChange = (playerId: string, data: { completed?: boolean; points?: number | null }) => {
        if(activeGameId) {
            const player = players.find(p => p.id === playerId);
            if (!player || !roundState) return;

            const isFinalist = player.currentPhase === PHASES.length;

            // Only show toast if re-checking a finalist who was already in the advancement order
            if (isFinalist && data.completed === true && roundState.finalistsAdvancementOrder.includes(playerId)) {
                 toast({
                    title: "Orden de Avance Actualizado",
                    description: `Has vuelto a marcar a ${player.name}. Revisa el orden de avance de los finalistas, ya que podría afectar al ganador.`,
                    variant: 'default',
                 });
            }

            updateRoundPlayerData(activeGameId, playerId, data);
        }
    };

    const handleEndRound = (closingPlayerId: string) => {
        if(activeGameId) endRound(activeGameId, closingPlayerId);
    };
    
    const canCloseRound = (closingPlayerId: string) => {
        if (!playerData[closingPlayerId].completed) return false;

        if (game.gameMode === GameMode.WITH_POINTS) {
            for (const player of players) {
                if (player.id !== closingPlayerId && playerData[player.id].points === null) {
                    return false;
                }
            }
        }
        return true;
    };
    
    const sortedPlayers = [...players].sort((a, b) => {
        const aIndex = players.findIndex(p => p.id === a.id);
        const bIndex = players.findIndex(p => p.id === b.id);
        const shiftedA = (aIndex - (game.startingPlayerIndex || 0) + players.length) % players.length;
        const shiftedB = (bIndex - (game.startingPlayerIndex || 0) + players.length) % players.length;
        return shiftedA - shiftedB;
    });
    
    return (
        <div className="space-y-4">
            {sortedPlayers.map(player => {
                const data = playerData[player.id];
                if (!data) return null;
                const isClosingPlayerDisabled = !canCloseRound(player.id);

                return (
                    <div key={player.id} className="p-4 rounded-lg bg-card shadow">
                        <div className="flex justify-between items-center mb-4">
                           <div className="flex flex-col items-start gap-1">
                                <div className="flex items-center gap-2">
                                    <span className={`font-bold text-lg ${activePlayerId === player.id ? 'text-primary' : ''}`}>
                                        {player.name}
                                    </span>
                                    {activePlayerId === player.id && <span className="text-xs font-semibold bg-primary text-primary-foreground px-2 py-0.5 rounded-full">Turno</span>}
                                </div>
                                <span className="text-xs text-muted-foreground font-mono">ID de Turno: {activePlayerId}</span>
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
                                            <span className="font-bold">{player.name}</span> cerrará la ronda {roundState.roundNumber}.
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
        </div>
    );
}