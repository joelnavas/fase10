'use client';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useGameStore } from '@/hooks/useGameStore';
import { useRouter } from 'next/navigation';

interface GameControlsProps {
    onFinishGame: () => void;
}

export default function GameControls({ onFinishGame }: GameControlsProps) {
    const router = useRouter();
    const gameId = useGameStore(state => state.activeGameId);
    const deleteGame = useGameStore(state => state.deleteGame);

    const handleDeleteGame = () => {
        if (gameId) {
            deleteGame(gameId);
            router.push('/');
        }
    }

    return (
        <div className="flex flex-col gap-2">
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="outline">Finalizar Partida Manualmente</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Finalizar la partida?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Esto terminará la partida actual y determinará un ganador basado en la fase más alta y la puntuación más baja.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={onFinishGame}>Confirmar</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive">Eliminar Partida</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Estás seguro de eliminar esta partida?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Esta acción es permanente y no se puede deshacer. Se borrará todo el historial y las estadísticas asociadas a esta partida.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteGame} className="bg-destructive hover:bg-destructive/90">
                            Sí, eliminar
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}