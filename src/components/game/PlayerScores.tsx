'use client';
import { Player, PHASES } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Trophy } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface PlayerScoresProps {
    players: Player[];
}

export default function PlayerScores({ players }: PlayerScoresProps) {
    const sortedPlayers = [...players].sort((a, b) => {
        if (a.currentPhase !== b.currentPhase) {
            return b.currentPhase - a.currentPhase;
        }
        return a.score - b.score;
    });

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-2xl">Puntuaciones</CardTitle>
                <CardDescription>Progreso de los jugadores en la partida.</CardDescription>
            </CardHeader>
            <CardContent>
                <ul className="space-y-6">
                    {sortedPlayers.map((player, index) => (
                        <li key={player.id}>
                            <div className="flex justify-between items-center mb-1">
                                <div className="flex items-center gap-2">
                                    {index === 0 && <Trophy className="h-5 w-5 text-yellow-500" />}
                                    <span className="font-bold text-lg">{player.name}</span>
                                </div>
                                <span className="font-semibold text-lg">{player.score} pts</span>
                            </div>
                            <div className="text-sm text-muted-foreground mb-2">
                                Fase {player.currentPhase > 10 ? 10 : player.currentPhase}: {PHASES[player.currentPhase > 10 ? 9 : player.currentPhase - 1]}
                            </div>
                             <Progress value={(player.currentPhase - 1) * 10} className="h-2" />
                        </li>
                    ))}
                </ul>
            </CardContent>
        </Card>
    );
}
