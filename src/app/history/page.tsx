import HistoryList from '@/components/game/HistoryList';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function HistoryPage() {
    return (
        <div className="flex justify-center items-start py-4 md:py-8">
            <Card className="w-full max-w-4xl shadow-lg">
                <CardHeader>
                    <CardTitle className="text-3xl font-bold font-headline text-center">Historial de Partidas</CardTitle>
                     <CardDescription className="text-center text-lg">
                        Revisa los resultados de tus partidas finalizadas.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <HistoryList />
                </CardContent>
            </Card>
        </div>
    );
}
