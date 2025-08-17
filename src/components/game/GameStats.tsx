'use client'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Game, PHASES } from "@/lib/types"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableCaption } from "@/components/ui/table"

interface GameStatsProps {
    game: Game
}

export default function GameStats({ game }: GameStatsProps) {
    const roundsPerPhaseData: { [phase: number]: { [playerId: string]: number | string } } = {};

    PHASES.forEach((_, phaseIndex) => {
        const phaseNumber = phaseIndex + 1;
        roundsPerPhaseData[phaseNumber] = {};

        game.players.forEach(player => {
            const completedPhaseIndex = player.completedPhases.indexOf(phaseNumber);

            if (completedPhaseIndex !== -1) {
                // Player has completed this phase
                const roundCompleted = completedPhaseIndex + 1;
                
                let startRound = 1;
                if (phaseNumber > 1) {
                    const prevPhase = phaseNumber - 1;
                    const prevPhaseIndex = player.completedPhases.indexOf(prevPhase);
                    if (prevPhaseIndex !== -1) {
                        startRound = prevPhaseIndex + 2;
                    }
                }
                
                const roundsTaken = roundCompleted - startRound + 1;
                roundsPerPhaseData[phaseNumber][player.id] = roundsTaken;
            } else {
                 // Player has not completed this phase
                 roundsPerPhaseData[phaseNumber][player.id] = '-';
            }
        });
    });


    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-2xl">Rondas por Fase</CardTitle>
                <CardDescription>Cuántas rondas le ha tomado a cada jugador superar cada fase.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableCaption>Un '-' indica que el jugador aún no ha completado esa fase.</TableCaption>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Fase</TableHead>
                            {game.players.map(player => (
                                <TableHead key={player.id} className="text-center">{player.name}</TableHead>
                            ))}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {PHASES.map((description, phaseIndex) => {
                            const phaseNumber = phaseIndex + 1;
                            return (
                                <TableRow key={phaseNumber}>
                                    <TableCell>
                                        <div className="font-medium">{`Fase ${phaseNumber}`}</div>
                                        <div className="text-xs text-muted-foreground">{description}</div>
                                    </TableCell>
                                    {game.players.map(player => {
                                        const rounds = roundsPerPhaseData[phaseNumber][player.id];
                                        const hasCompleted = rounds !== '-';
                                        return (
                                            <TableCell key={player.id} className="text-center font-semibold">
                                                <span className={hasCompleted ? 'text-green-600' : 'text-foreground'}>
                                                    {rounds}
                                                </span>
                                            </TableCell>
                                        )
                                    })}
                                </TableRow>
                            )
                        })}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}
