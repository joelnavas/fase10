'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useGameStore } from '@/hooks/useGameStore';
import type { Game, Player, PlayerState } from '@/lib/types';
import { PlusCircle, Trash2, TestTube2, AlertTriangle, Check, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';
import { Switch } from '../ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Separator } from '../ui/separator';

const formSchema = z.object({
  gameMode: z.enum(['points', 'no_points']),
  players: z.array(
    z.object({
      name: z.string().min(1, 'El nombre no puede estar vacío.'),
      finalPhase: z.coerce.number().min(1).max(10),
      finalScore: z.coerce.number().min(0),
      advanced: z.boolean(),
    })
  ).min(2, 'Se necesitan al menos 2 jugadores.'),
  closerId: z.string().min(1, "Debes seleccionar qué jugador cerró la ronda."),
}).refine(data => data.players.some(p => p.finalPhase === 10), {
    message: "Al menos un jugador debe estar en la fase 10 para simular la final.",
    path: ["players"],
}).refine(data => {
    const closer = data.players.find((_, index) => String(index) === data.closerId);
    return closer ? closer.advanced : false;
}, {
    message: "El jugador que cierra la ronda debe haber avanzado de fase.",
    path: ["closerId"],
});


type FormValues = z.infer<typeof formSchema>;

export default function FinalSimulatorForm() {
  const router = useRouter();
  const { addGame } = useGameStore();
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      gameMode: 'no_points',
      players: [
        { name: 'Jugador 1', finalPhase: 10, finalScore: 100, advanced: true },
        { name: 'Jugador 2', finalPhase: 9, finalScore: 120, advanced: false },
      ],
      closerId: "0",
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'players',
  });

  const onSubmit = (data: FormValues) => {
    if (!isClient) return;

    const players: Player[] = data.players.map((p, index) => ({ id: crypto.randomUUID(), name: p.name }));

    const playerStates: PlayerState[] = data.players.map((p, index) => ({
        playerId: players[index].id,
        name: p.name,
        currentPhase: p.finalPhase,
        totalScore: p.finalScore,
        progress: [], // Simplified for simulation
    }));

    const closerPlayerId = players[parseInt(data.closerId, 10)].id;
    const advancements = data.players
        .map((p, index) => ({ ...p, id: players[index].id }))
        .filter(p => p.advanced)
        .map((p, index) => ({ playerId: p.id, order: index + 1 }));

    // Simulate state just before final round calculation
    const simulatedGame: Game = {
      id: `sim-${crypto.randomUUID()}`,
      gameMode: data.gameMode,
      players,
      playerStates,
      currentRound: 10, // Assume it's a late round
      currentPlayerTurnId: closerPlayerId, // Not critical, but good to set
      status: 'ongoing',
      createdAt: new Date().toISOString(),
      finishedAt: null,
      roundHistory: [],
    };

    // --- Perform final calculation directly ---
    let newPlayerStates = simulatedGame.playerStates.map((player, index) => {
      const { advanced } = data.players[index];
      const newPhase = player.currentPhase + (advanced ? 1 : 0);
      return {
        ...player,
        currentPhase: newPhase,
        // Score is pre-set, no round score to add in this simulation
      };
    });

    const newRoundHistory = {
      roundNumber: simulatedGame.currentRound,
      closer: {
        playerId: closerPlayerId,
        name: players.find(p => p.id === closerPlayerId)?.name ?? ''
      },
      advancements,
    };
    
    let winner: PlayerState | undefined = undefined;
    const playersCompletingPhase10 = newPlayerStates.filter(p => p.currentPhase > 10);

    if (playersCompletingPhase10.length > 0) {
      if (simulatedGame.gameMode === 'points') {
        winner = playersCompletingPhase10.sort((a, b) => a.totalScore - b.totalScore)[0];
      } else { 
        const closerIsFinalist = playersCompletingPhase10.some(p => p.playerId === closerPlayerId);
        if (closerIsFinalist) {
            winner = newPlayerStates.find(p => p.playerId === closerPlayerId);
        } else {
            const finalistIds = new Set(playersCompletingPhase10.map(p => p.playerId));
            const firstAdvancerInRound = advancements
                .filter(adv => finalistIds.has(adv.playerId))
                .sort((a, b) => a.order - b.order)[0];
            
            if (firstAdvancerInRound) {
                winner = newPlayerStates.find(p => p.playerId === firstAdvancerInRound.playerId);
            } else {
                // Fallback, though one of the above should be met
                winner = playersCompletingPhase10[0];
            }
        }
      }
    }

    const finalGame: Game = {
        ...simulatedGame,
        playerStates: newPlayerStates,
        status: winner ? 'finished' : 'ongoing',
        winner,
        finishedAt: winner ? new Date().toISOString() : null,
        roundHistory: [newRoundHistory]
    }
    
    addGame(finalGame);
    toast({
        title: "Simulación Completa",
        description: `Se ha determinado un ganador. Redirigiendo a los resultados...`,
    });
    router.push(`/game/${finalGame.id}`);
  };

  const gameMode = form.watch('gameMode');

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Configuración de la Simulación</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <FormField
              control={form.control}
              name="gameMode"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel className="text-lg font-semibold">Modalidad de Juego</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex flex-col space-y-2"
                    >
                      <FormItem className="flex items-center space-x-3 space-y-0">
                        <FormControl><RadioGroupItem value="points" /></FormControl>
                        <FormLabel className="font-normal">Con Puntos (Clásico)</FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-3 space-y-0">
                        <FormControl><RadioGroupItem value="no_points" /></FormControl>
                        <FormLabel className="font-normal">Sin Puntos</FormLabel>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Separator />

            <div>
              <FormLabel className="text-lg font-semibold">Jugadores y Estado Final</FormLabel>
              <div className="space-y-4 mt-3">
                {fields.map((field, index) => (
                  <Card key={field.id} className="p-4 bg-muted/30">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
                      <FormField name={`players.${index}.name`} render={({ field }) => (
                          <FormItem><FormLabel>Nombre</FormLabel><FormControl><Input placeholder="Nombre" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField name={`players.${index}.finalPhase`} render={({ field }) => (
                          <FormItem><FormLabel>Fase Final</FormLabel><FormControl><Input type="number" min={1} max={10} {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      {gameMode === 'points' && (
                        <FormField name={`players.${index}.finalScore`} render={({ field }) => (
                          <FormItem><FormLabel>Puntaje Final</FormLabel><FormControl><Input type="number" min={0} {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                      )}
                      <FormField name={`players.${index}.advanced`} render={({ field }) => (
                          <FormItem className="flex flex-col items-start gap-2 pt-2">
                              <FormLabel>¿Avanzó en la ronda final?</FormLabel>
                              <div className="flex items-center gap-2">
                                <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                {field.value ? <Check className="text-green-500"/> : <X className="text-red-500" />}
                              </div>
                              <FormMessage />
                          </FormItem>
                      )}
                    </div>
                     {fields.length > 2 && (
                        <div className="flex justify-end mt-2">
                            <Button type="button" variant="destructive" size="sm" onClick={() => remove(index)}>
                              <Trash2 className="mr-2 h-4 w-4" /> Eliminar
                            </Button>
                        </div>
                    )}
                  </Card>
                ))}
                 <FormMessage>
                  {form.formState.errors.players && form.formState.errors.players.message}
                </FormMessage>
                <Button type="button" variant="outline" size="sm" onClick={() => append({ name: '', finalPhase: 1, finalScore: 0, advanced: false })}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Agregar Jugador
                </Button>
              </div>
            </div>

            <Separator />

            <FormField
              control={form.control}
              name="closerId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg font-semibold">¿Quién cerró la ronda final?</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona el jugador que cerró" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {form.watch('players').map((player, index) => (
                        <SelectItem key={index} value={String(index)}>{player.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" size="lg" disabled={!isClient}>
              <TestTube2 className="mr-2 h-5 w-5" />
              Simular y Determinar Ganador
            </Button>
          </CardFooter>
        </Card>
      </form>
    </Form>
  );
}
