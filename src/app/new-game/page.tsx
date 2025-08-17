import NewGameForm from '@/components/game/NewGameForm';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function NewGamePage() {
    return (
        <div className="flex justify-center items-start py-4 md:py-8">
            <Card className="w-full max-w-3xl shadow-lg">
                <CardHeader>
                    <CardTitle className="text-3xl font-bold font-headline text-center">Configurar Nueva Partida</CardTitle>
                    <CardDescription className="text-center text-lg">
                        Define los jugadores y el modo de juego para empezar.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <NewGameForm />
                </CardContent>
            </Card>
        </div>
    );
}
