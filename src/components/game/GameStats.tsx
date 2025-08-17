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
            if (player.currentPhase < phaseNumber && !player.completedPhases.includes(phaseNumber)) {
                // Player has not reached this phase yet
                roundsPerPhaseData[phaseNumber][player.id] = '-';
                return;
            }

            let roundsCount = 0;
            let firstRoundInPhase: number | null = null;
            let lastRoundInPhase: number | null = null;

            // Find the rounds the player was in this phase
            for (const round of game.roundHistory) {
                const playerScore = round.scores.find(s => s.playerId === player.id);
                // Assumption: we need to know what phase the player was ON during that round.
                // This info is not in `round.scores`. We need to derive it.

                let phaseInThatRound = 1;
                for (let i = 1; i < round.roundNumber; i++) {
                    const prevRoundHistory = game.roundHistory.find(r => r.roundNumber === i);
                    if (prevRoundHistory?.scores.find(s => s.playerId === player.id)?.phaseAchieved) {
                        phaseInThatRound++;
                    }
                }
                
                if (phaseInThatRound === phaseNumber) {
                    if (firstRoundInPhase === null) {
                        firstRoundInPhase = round.roundNumber;
                    }
                    lastRoundInPhase = round.roundNumber;
                    roundsCount++;
                    if (playerScore?.phaseAchieved) {
                        break; // Stop counting for this phase once completed
                    }
                }
            }
            
            // Account for the current round if game is ongoing
            if (game.status === 'ongoing' && player.currentPhase === phaseNumber) {
                roundsCount++;
            }


            if (roundsCount > 0) {
                 roundsPerPhaseData[phaseNumber][player.id] = roundsCount;
            } else {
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
                    <TableCaption>Un '-' indica que el jugador aún no ha completado o llegado a esa fase.</TableCaption>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="sticky left-0 bg-card">Fase</TableHead>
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
                                    <TableCell className="sticky left-0 bg-card">
                                        <div className="font-medium">{`Fase ${phaseNumber}`}</div>
                                        <div className="text-xs text-muted-foreground">{description}</div>
                                    </TableCell>
                                    {game.players.map(player => {
                                        const rounds = roundsPerPhaseData[phaseNumber][player.id];
                                        const isCompleted = player.completedPhases.includes(phaseNumber);
                                        return (
                                            <TableCell key={player.id} className="text-center font-semibold">
                                                <span className={isCompleted ? 'text-green-600' : 'text-foreground'}>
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
