'use client';

import { useState, useEffect } from 'react';
import { useGameStore } from '@/hooks/useGameStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Settings, UserPlus, Edit, UserCheck, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Player } from '@/lib/types';

export default function GameSettings() {
    const { toast } = useToast();
    const activeGameId = useGameStore(state => state.activeGameId);
    const game = useGameStore(state => activeGameId ? state.games[activeGameId] : null);
    const addPlayerToGame = useGameStore(state => state.addPlayerToGame);
    const updatePlayerDetails = useGameStore(state => state.updatePlayerDetails);
    const setActivePlayer = useGameStore(state => state.setActivePlayer);

    const [newPlayerName, setNewPlayerName] = useState('');
    const [isAddPlayerOpen, setIsAddPlayerOpen] = useState(false);
    const [isEditPlayersOpen, setIsEditPlayersOpen] = useState(false);
    const [editablePlayers, setEditablePlayers] = useState<Player[]>([]);
    const [nextActivePlayerId, setNextActivePlayerId] = useState<string | null>(null);

    useEffect(() => {
        if (game?.roundState) {
            setNextActivePlayerId(game.roundState.activePlayerId);
        }
    }, [isEditPlayersOpen, game?.roundState]);

    const handleAddPlayer = () => {
        if (!activeGameId || !newPlayerName.trim()) {
            toast({ title: "Error", description: "El nombre del jugador no puede estar vacío.", variant: "destructive" });
            return;
        }
        addPlayerToGame(activeGameId, newPlayerName.trim());
        toast({ title: "Éxito", description: `Jugador "${newPlayerName.trim()}" añadido.` });
        setNewPlayerName('');
        setIsAddPlayerOpen(false);
    };

    const openEditPlayersDialog = () => {
        if (game) {
            setEditablePlayers(JSON.parse(JSON.stringify(game.players))); // Deep copy
            setNextActivePlayerId(game.roundState?.activePlayerId ?? null);
            setIsEditPlayersOpen(true);
        }
    };
    
    const handlePlayerDetailChange = (playerId: string, field: 'name' | 'score', value: string | number) => {
        setEditablePlayers(prev => prev.map(p => {
            if (p.id === playerId) {
                if (field === 'score') {
                     return { ...p, [field]: Number(value) };
                }
                return { ...p, [field]: value };
            }
            return p;
        }));
    };

    const handleSaveChanges = () => {
        if (!activeGameId) return;

        // Save names and scores
        editablePlayers.forEach(player => {
            const originalPlayer = game?.players.find(p => p.id === player.id);
            if (originalPlayer && (originalPlayer.name !== player.name || originalPlayer.score !== player.score)) {
                updatePlayerDetails(activeGameId, player.id, player.name, player.score);
            }
        });
        
        // Save active turn
        if (nextActivePlayerId && nextActivePlayerId !== game?.roundState?.activePlayerId) {
             setActivePlayer(activeGameId, nextActivePlayerId);
             toast({ title: "Turno Corregido", description: `Es el turno de ${game?.players.find(p => p.id === nextActivePlayerId)?.name}.`});
        }

        toast({ title: "Éxito", description: "Cambios guardados." });
        setIsEditPlayersOpen(false);
    };

    return (
        <Card>
            <CardHeader className="pb-4">
                <CardTitle className="text-xl font-headline flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    Ajustes de la Partida
                </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
                 <Dialog open={isAddPlayerOpen} onOpenChange={setIsAddPlayerOpen}>
                    <DialogTrigger asChild>
                        <Button variant="ghost" className="justify-start">
                            <UserPlus className="mr-2 h-4 w-4" /> Añadir Jugador
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Añadir Nuevo Jugador</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <Label htmlFor="new-player-name">Nombre del Jugador</Label>
                            <Input
                                id="new-player-name"
                                value={newPlayerName}
                                onChange={(e) => setNewPlayerName(e.target.value)}
                                placeholder="Nombre del nuevo jugador"
                            />
                        </div>
                        <DialogFooter>
                            <DialogClose asChild>
                                <Button type="button" variant="secondary">Cancelar</Button>
                            </DialogClose>
                            <Button type="button" onClick={handleAddPlayer}>Añadir</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
                
                <Dialog open={isEditPlayersOpen} onOpenChange={setIsEditPlayersOpen}>
                    <DialogTrigger asChild>
                        <Button variant="ghost" className="justify-start" onClick={openEditPlayersDialog}>
                            <Edit className="mr-2 h-4 w-4" /> Editar Jugadores y Turno
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>Editar Jugadores y Corregir Turno</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            {editablePlayers.map(player => (
                                <div key={player.id} className="p-3 border rounded-lg space-y-2">
                                     <h4 className="font-semibold">{player.name}</h4>
                                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                         <div>
                                            <Label htmlFor={`name-${player.id}`}>Nombre</Label>
                                            <Input id={`name-${player.id}`} value={player.name} onChange={e => handlePlayerDetailChange(player.id, 'name', e.target.value)} />
                                         </div>
                                        <div>
                                            <Label htmlFor={`score-${player.id}`}>Puntos Totales</Label>
                                            <Input 
                                                id={`score-${player.id}`} 
                                                type="number" 
                                                value={player.score} 
                                                onChange={e => handlePlayerDetailChange(player.id, 'score', e.target.value)} 
                                                disabled={game?.currentRound === 1}
                                            />
                                            {game?.currentRound === 1 && <p className="text-xs text-muted-foreground mt-1">Los puntos se pueden editar a partir de la ronda 2.</p>}
                                        </div>
                                     </div>
                                     <Button 
                                        size="sm" 
                                        variant={nextActivePlayerId === player.id ? "secondary" : "outline"} 
                                        className="w-full" 
                                        onClick={() => setNextActivePlayerId(player.id)}
                                     >
                                         {nextActivePlayerId === player.id ? <Check className="mr-2 h-4 w-4" /> : <UserCheck className="mr-2 h-4 w-4" />}
                                         {nextActivePlayerId === player.id ? 'Turno Activo Seleccionado' : 'Hacer Turno Activo'}
                                     </Button>
                                </div>
                            ))}
                        </div>
                         <DialogFooter>
                            <DialogClose asChild>
                               <Button type="button" variant="secondary">Cancelar</Button>
                            </DialogClose>
                            <Button type="button" onClick={handleSaveChanges}>Guardar Cambios</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </CardContent>
        </Card>
    );
}