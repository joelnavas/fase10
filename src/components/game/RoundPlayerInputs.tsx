'use client';
import { useGameStore } from '@/hooks/useGameStore';
import { GameMode, PHASES } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Trophy, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';

export default function RoundPlayerInputs() {
    const { toast } = useToast();
    const activeGameId = useGameStore(state => state.activeGameId);
    const game = useGameStore(state => activeGameId ? state.games[activeGameId] : null);
    
    const activePlayerId = useGameStore(state => activeGameId ? state.games[activeGameId]?.roundState?.activePlayerId : null);
    
    const roundState = game?.roundState;
    const updateRoundPlayerData = useGameStore(state => state.updateRoundPlayerData);
    const endRound = useGameStore(state => state.endRound);

    const [isAlertDialogOpen, setIsAlertDialogOpen] = useState(false);
    const [closingPlayerId, setClosingPlayerId] = useState<string | null>(null);

    if (!game || !roundState) return <div>Cargando...</div>;
    
    const { players, gameMode } = game;
    const { playerData } = roundState;

    const handlePlayerChange = (playerId: string, data: { completed?: boolean }) => {
        if(activeGameId) {
            const player = players.find(p => p.id === playerId);
            if (!player || !roundState) return;

            const isFinalist = player.currentPhase === PHASES.length;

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

    const handleEndRound = () => {
        if(activeGameId && closingPlayerId) {
            // Ensure closer's points are 0 for this round
            updateRoundPlayerData(activeGameId, closingPlayerId, { points: 0 });
            endRound(activeGameId, closingPlayerId);
            setIsAlertDialogOpen(false);
            setClosingPlayerId(null);
        }
    };
    
    const handleAttemptClose = (playerId: string) => {
        const closingPlayerData = playerData[playerId];
        if (!closingPlayerData.completed) {
            toast({
                title: 'Acción no permitida',
                description: 'El jugador debe avanzar de fase para poder cerrar.',
                variant: 'destructive',
            });
            return;
        }

        if (game.gameMode === GameMode.WITH_POINTS) {
            for (const player of players) {
                 const pData = playerData[player.id];
                // Only validate points for players who have NOT completed their phase and are NOT the closer
                if (player.id !== playerId && !pData.completed) {
                    if (pData.points === null || pData.points <= 0) {
                         toast({
                            title: 'Puntaje Faltante',
                            description: `Ingresa un puntaje válido (> 0) para ${player.name}.`,
                            variant: 'destructive',
                        });
                        return;
                    }
                }
            }
        }
        
        // If all checks pass, open the dialog
        setClosingPlayerId(playerId);
        setIsAlertDialogOpen(true);
    };
    
    const sortedPlayers = [...players].sort((a, b) => {
        const aIndex = players.findIndex(p => p.id === a.id);
        const bIndex = players.findIndex(p => p.id === b.id);
        const shiftedA = (aIndex - (game.startingPlayerIndex || 0) + players.length) % players.length;
        const shiftedB = (bIndex - (game.startingPlayerIndex || 0) + players.length) % players.length;
        return shiftedA - shiftedB;
    });
    
    const closingPlayer = players.find(p => p.id === closingPlayerId);

    return (
        <div className="space-y-4">
            {sortedPlayers.map(player => {
                const data = playerData[player.id];
                if (!data) return null;

                const isPlayerTurn = player.id === activePlayerId;

                return (
                    <div key={player.id} className={`p-4 rounded-lg shadow ${isPlayerTurn ? 'bg-primary/10' : 'bg-card'}`}>
                        <div className="flex justify-between items-center mb-4">
                           <div className="flex items-center gap-2">
                                <span className={`font-bold text-lg ${isPlayerTurn ? 'text-primary' : ''}`}>
                                    {player.name}
                                </span>
                                {isPlayerTurn && <span className="text-xs font-semibold bg-primary text-primary-foreground px-2 py-0.5 rounded-full">Turno</span>}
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
                                        onChange={(e) => {
                                            if (activeGameId) {
                                                const points = e.target.value === '' ? null : Number(e.target.value);
                                                updateRoundPlayerData(activeGameId, player.id, { points });
                                            }
                                        }}
                                        className="text-center"
                                    />
                                </div>
                            )}
                            
                            <Button 
                                size="sm" 
                                variant={data.completed ? 'default' : 'secondary'}
                                onClick={() => handleAttemptClose(player.id)}
                                className="w-full"
                            >
                                <Trophy className="mr-2 h-4 w-4"/>
                                Cerró
                            </Button>
                        </div>
                    </div>
                );
            })}
            
            <AlertDialog open={isAlertDialogOpen} onOpenChange={setIsAlertDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Confirmar cierre de ronda?</AlertDialogTitle>
                        {closingPlayer && (
                            <AlertDialogDescription>
                                <span className="font-bold">{closingPlayer.name}</span> cerrará la ronda {roundState.roundNumber}.
                                Se calcularán los puntajes y se avanzará a la siguiente ronda.
                                <ul className="mt-4 space-y-2 text-sm">
                                    {players.map(p => {
                                        const pData = playerData[p.id];
                                        const finalPoints = p.id === closingPlayerId ? 0 : pData.points;
                                        return (
                                            <li key={p.id} className="flex items-center justify-between">
                                                <span className="flex items-center gap-2">
                                                    {pData.completed ? <CheckCircle className="h-4 w-4 text-green-500" /> : <XCircle className="h-4 w-4 text-red-500" />}
                                                    {p.name}
                                                </span>
                                                <span className="font-mono bg-muted px-2 py-0.5 rounded">
                                                    {gameMode === 'WITH_POINTS' ? `${finalPoints ?? 0} pts` : (pData.completed ? '✔️' : '❌')}
                                                </span>
                                            </li>
                                        )
                                    })}
                                </ul>
                            </AlertDialogDescription>
                        )}
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setClosingPlayerId(null)}>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleEndRound}>Confirmar</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
