'use client';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { History, BarChart3, Users, Eye, Home, ArrowLeft } from "lucide-react";
import Link from "next/link";

type GameView = 'round' | 'scores' | 'stats' | 'history';

interface GameViewToggleProps {
    currentView: GameView;
    setView: (view: GameView) => void;
    isReadOnly?: boolean;
}

export default function GameViewToggle({ currentView, setView, isReadOnly = false }: GameViewToggleProps) {
    
    const views: { id: GameView, label: string, icon: React.ElementType}[] = [
        { id: 'scores', label: 'Ver Tabla de Posiciones', icon: Users },
        { id: 'stats', label: 'Ver Rondas por Fase', icon: BarChart3 },
        { id: 'history', label: 'Ver Historial de Rondas', icon: History }
    ]

    return (
        <Card>
            <CardHeader className="pb-4">
                <CardTitle className="text-xl font-headline flex items-center gap-2">
                    <Eye className="h-5 w-5"/>
                    Vistas del Juego
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col gap-2">
                     {!isReadOnly && currentView !== 'round' && (
                        <Button
                            variant={'outline'}
                            onClick={() => setView('round')}
                            className="justify-start"
                        >
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Volver a la Ronda
                        </Button>
                    )}
                    {views.map(view => (
                         <Button 
                            key={view.id}
                            variant={currentView === view.id ? 'secondary' : 'ghost'}
                            onClick={() => setView(view.id)}
                            className="justify-start"
                        >
                            <view.icon className="mr-2 h-4 w-4"/>
                            {view.label}
                        </Button>
                    ))}
                     <Button asChild variant="ghost" className="justify-start">
                        <Link href="/">
                            <Home className="mr-2 h-4 w-4" />
                            Volver al Inicio
                        </Link>
                    </Button>
                     {isReadOnly && (
                         <Button asChild variant="ghost" className="justify-start">
                            <Link href="/history">
                                <History className="mr-2 h-4 w-4" />
                                Volver al Historial
                            </Link>
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
