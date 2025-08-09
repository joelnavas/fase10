import StatsDisplay from "@/components/game/StatsDisplay";
import { Suspense } from "react";

export default function StatsPage() {
    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold text-center mb-8 font-headline">Estadísticas de Jugadores</h1>
            <Suspense fallback={<div>Loading stats...</div>}>
                <StatsDisplay />
            </Suspense>
        </div>
    );
}
