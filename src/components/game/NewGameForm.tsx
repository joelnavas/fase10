'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useGameStore } from '@/hooks/useGameStore';
import type { Game, Player, PlayerState } from '@/lib/types';
import { PlusCircle, Trash2, Play } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useEffect } from 'react';

const formSchema = z.object({
  gameMode: z.enum(['points', 'no_points'], {
    required_error: 'Debes seleccionar una modalidad de juego.',
  }),
  players: z.array(
    z.object({ name: z.string().min(1, 'El nombre no puede estar vacío.') })
  ).min(2, 'Se necesitan al menos 2 jugadores.'),
});

type FormValues = z.infer<typeof formSchema>;

export default function NewGameForm() {
  const router = useRouter();
  const { addGame } = useGameStore();
  const { toast } = useToast();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      gameMode: 'no_points',
      players: [{ name: '' }, { name: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'players',
  });

  // This effect ensures localStorage is read on mount before form is interactive.
  useEffect(() => {
    // Intentionally empty. We just need a client-side hook to run.
  }, []);

  const onSubmit = (data: FormValues) => {
    // Generate IDs on the client-side *after* form submission
    const players: Player[] = data.players.map(p => ({ id: crypto.randomUUID(), name: p.name }));
    const playerStates: PlayerState[] = players.map(p => ({
        playerId: p.id,
        name: p.name,
        currentPhase: 1,
        totalScore: 0,
        progress: [],
    }));
    
    const now = new Date().toISOString();

    const newGame: Game = {
      id: crypto.randomUUID(),
      gameMode: data.gameMode,
      players,
      playerStates,
      currentRound: 1,
      currentPlayerTurnId: players[0].id,
      status: 'ongoing',
      createdAt: now,
      finishedAt: null,
      roundHistory: [],
      roundStartTime: now,
    };

    addGame(newGame);
    toast({
        title: "Partida Creada",
        description: "¡Que comience el juego!",
    });
    router.push(`/game/${newGame.id}`);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card>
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
                        <FormControl>
                          <RadioGroupItem value="points" />
                        </FormControl>
                        <FormLabel className="font-normal">Con Puntos (Clásico)</FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-3 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="no_points" />
                        </FormControl>
                        <FormLabel className="font-normal">Sin Puntos</FormLabel>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div>
              <FormLabel className="text-lg font-semibold">Jugadores</FormLabel>
              <div className="space-y-4 mt-3">
                {fields.map((field, index) => (
                  <FormField
                    key={field.id}
                    control={form.control}
                    name={`players.${index}.name`}
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center gap-2">
                          <FormControl>
                            <Input placeholder={`Nombre del Jugador ${index + 1}`} {...field} />
                          </FormControl>
                          {fields.length > 2 && (
                            <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => append({ name: '' })}
                >
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Agregar Jugador
                </Button>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" size="lg">
              <Play className="mr-2 h-5 w-5" />
              Iniciar Partida
            </Button>
          </CardFooter>
        </Card>
      </form>
    </Form>
  );
}
