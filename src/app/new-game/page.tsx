import NewGameForm from "@/components/game/NewGameForm";

export default function NewGamePage() {
    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="text-4xl font-bold text-center mb-8 font-headline">Crear Nueva Partida</h1>
            <NewGameForm />
        </div>
    );
}
