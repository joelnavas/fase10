import FinalSimulatorForm from "@/components/game/FinalSimulatorForm";

export default function SimulateFinalPage() {
    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold text-center mb-8 font-headline">Simulador de Ronda Final</h1>
            <p className="text-center text-muted-foreground mb-8 max-w-2xl mx-auto">
                Usa esta herramienta para probar diferentes escenarios de la ronda final y verificar cómo se determina el ganador según las reglas del juego.
                Configura la fase y el puntaje de cada jugador, indica quién cerró y quiénes avanzaron para ver el resultado.
            </p>
            <FinalSimulatorForm />
        </div>
    );
}
