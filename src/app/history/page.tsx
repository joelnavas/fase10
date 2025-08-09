import HistoryList from "@/components/game/HistoryList";
import { Suspense } from "react";

export default function HistoryPage() {
    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold text-center mb-8 font-headline">Historial de Partidas</h1>
            <Suspense fallback={<div>Loading history...</div>}>
                <HistoryList />
            </Suspense>
        </div>
    );
}
