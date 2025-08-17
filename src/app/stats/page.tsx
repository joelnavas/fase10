import PlayerStats from '@/components/game/PlayerStats';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function StatsPage() {
    return (
        <div className="flex justify-center items-start py-4 md:py-8">
            <Card className="w-full max-w-4xl shadow-lg">
                <CardHeader>
                    <CardTitle className="text-3xl font-bold font-headline text-center">Estadísticas de Jugadores</CardTitle>
                    <CardDescription className="text-center text-lg">
                        Analiza el rendimiento de todos los jugadores.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <PlayerStats />
                </CardContent>
            </Card>
        </div>
    );
}
