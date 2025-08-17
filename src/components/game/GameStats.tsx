'use client'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Game, PHASES } from "@/lib/types"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableCaption } from "@/components/ui/table"

interface GameStatsProps {
    game: Game
}

export default function GameStats({ game }: GameStatsProps) {
    const roundsPerPhase = PHASES.map((_, phaseIndex) => {
        const phaseNumber = phaseIndex + 1;
        const roundsCount = game.roundHistory.filter(round => {
            // Count if any player achieved this phase in this round
            return round.scores.some(score => {
                const player = game.players.find(p => p.id === score.playerId);
                return player?.completedPhases.includes(phaseNumber) && player.completedPhases.indexOf(phaseNumber) === game.roundHistory.indexOf(round);
            });
        }).length;

        const playerRounds: { [key: string]: number } = {};
        
        game.players.forEach(player => {
            let roundsToCompletePhase = 0;
            if (player.completedPhases.includes(phaseNumber)) {
                const roundIndexCompleted = game.roundHistory.findIndex(round => round.roundNumber === (player.completedPhases.indexOf(phaseNumber) + 1));
                const previousPhasesRounds = game.roundHistory.slice(0, roundIndexCompleted).length;
                
                let startRound = 1;

                if(phaseNumber > 1) {
                    const prevPhase = phaseNumber - 1;
                    if(player.completedPhases.includes(prevPhase)) {
                         const prevPhaseIndex = player.completedPhases.indexOf(prevPhase);
                         startRound = prevPhaseIndex + 2;
                    }
                }
                
                const roundsInThisPhase = game.roundHistory.filter(r => r.roundNumber >= startRound && r.roundNumber <= roundIndexCompleted + 1).length;
                roundsToCompletePhase = roundsInThisPhase;

            } else {
                 // Player has not completed this phase
                 let startRound = 1;
                 if(phaseNumber > 1) {
                     const prevPhase = phaseNumber - 1;
                     if(player.completedPhases.includes(prevPhase)) {
                          const prevPhaseIndex = player.completedPhases.indexOf(prevPhase);
                          startRound = prevPhaseIndex + 2;
                     }
                 }
                const currentPhaseRounds = game.roundHistory.filter(r => r.roundNumber >= startRound);
                roundsToCompletePhase = currentPhaseRounds.length;
                if(player.currentPhase !== phaseNumber) roundsToCompletePhase = 0;
            }

            playerRounds[player.id] = roundsToCompletePhase;
        })


        return {
            phase: phaseNumber,
            description: PHASES[phaseIndex],
            playerRounds
        };
    });


    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-2xl">Rondas por Fase</CardTitle>
                <CardDescription>Cuántas rondas le ha tomado a cada jugador superar cada fase.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableCaption>Un '0' indica que el jugador aún no llega o ya pasó esa fase en esta partida.</TableCaption>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Fase</TableHead>
                            {game.players.map(player => (
                                <TableHead key={player.id} className="text-center">{player.name}</TableHead>
                            ))}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {roundsPerPhase.map(({ phase, description, playerRounds }) => (
                            <TableRow key={phase}>
                                <TableCell>
                                    <div className="font-medium">{`Fase ${phase}`}</div>
                                    <div className="text-xs text-muted-foreground">{description}</div>
                                </TableCell>
                                {game.players.map(player => {
                                    const rounds = playerRounds[player.id];
                                    const hasCompleted = player.completedPhases.includes(phase);
                                    return (
                                        <TableCell key={player.id} className="text-center font-semibold">
                                           <span className={hasCompleted ? 'text-green-600' : 'text-foreground'}>
                                                {rounds > 0 ? rounds : '-'}
                                            </span>
                                        </TableCell>
                                    )
                                })}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}