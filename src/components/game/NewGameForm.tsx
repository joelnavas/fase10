'use client';

import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, UserPlus } from "lucide-react";
import { useGameStore } from "@/hooks/useGameStore";
import { useRouter } from "next/navigation";
import { GameMode } from "@/lib/types";

const playerSchema = z.object({
    name: z.string().min(2, { message: "El nombre debe tener al menos 2 caracteres." }),
});

const formSchema = z.object({
    players: z.array(playerSchema).min(2, "Se requieren al menos 2 jugadores.").max(6, "No puede haber más de 6 jugadores."),
    gameMode: z.nativeEnum(GameMode),
});

type NewGameFormValues = z.infer<typeof formSchema>;

export default function NewGameForm() {
    const router = useRouter();
    const initGame = useGameStore(state => state.initGame);

    const form = useForm<NewGameFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            players: [{ name: "" }, { name: "" }],
            gameMode: GameMode.WITH_POINTS,
        },
    });

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "players",
    });

    const onSubmit = (data: NewGameFormValues) => {
        const gameId = crypto.randomUUID();
        const playersWithId = data.players.map(p => ({ ...p, id: crypto.randomUUID(), currentPhase: 1, score: 0, completedPhases: [] }));
        initGame({
            id: gameId,
            players: playersWithId,
            gameMode: data.gameMode,
            currentRound: 1,
            roundHistory: [],
            status: 'ongoing',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            roundState: null
        });
        router.push(`/game/${gameId}`);
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <div>
                    <h3 className="text-lg font-medium mb-4">Jugadores</h3>
                    <div className="space-y-4">
                        {fields.map((field, index) => (
                            <FormField
                                control={form.control}
                                key={field.id}
                                name={`players.${index}.name`}
                                render={({ field }) => (
                                    <FormItem>
                                        <div className="flex items-center gap-2">
                                            <FormControl>
                                                <Input placeholder={`Nombre del Jugador ${index + 1}`} {...field} className="text-base" />
                                            </FormControl>
                                            {fields.length > 2 && (
                                                <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                                                    <Trash2 className="h-5 w-5 text-destructive" />
                                                </Button>
                                            )}
                                        </div>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        ))}
                    </div>
                    {fields.length < 6 && (
                         <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="mt-4"
                            onClick={() => append({ name: "" })}
                        >
                            <UserPlus className="mr-2 h-4 w-4" />
                            Añadir Jugador
                        </Button>
                    )}
                     <FormMessage>{form.formState.errors.players?.message}</FormMessage>
                </div>

                <FormField
                    control={form.control}
                    name="gameMode"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Modalidad de Juego</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                    <SelectTrigger className="text-base">
                                        <SelectValue placeholder="Selecciona una modalidad" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value={GameMode.WITH_POINTS}>Con Puntos</SelectItem>
                                    <SelectItem value={GameMode.WITHOUT_POINTS}>Sin Puntos</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <Button type="submit" size="lg" className="w-full text-lg">
                    Iniciar Partida
                </Button>
            </form>
        </Form>
    );
}
