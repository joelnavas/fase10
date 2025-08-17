
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Gamepad2, PlusCircle, History, Trophy, HelpCircle } from "lucide-react";
import Link from "next/link";
import OngoingGamesList from "@/components/game/OngoingGamesList";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] gap-4 md:gap-8">
      <Card className="w-full max-w-2xl shadow-xl">
        <CardHeader className="text-center pb-4 md:pb-6">
          <div className="flex justify-center items-center mb-2 md:mb-4">
            <Gamepad2 className="h-10 w-10 md:h-12 md:w-12 text-primary" />
          </div>
          <CardTitle className="text-4xl md:text-5xl font-bold font-headline">Phase Master</CardTitle>
          <CardDescription className="text-base md:text-lg pt-1 md:pt-2 px-4">
            ¡Bienvenido al asistente definitivo para Phase 10! Di adiós al engorroso proceso de usar papel y lápiz. Phase Master simplifica la gestión de tus partidas, manejando automáticamente los puntajes, las fases de cada jugador y las complejas reglas de desempate. Esto te permite disfrutar del juego sin interrupciones, ahorrar tiempo y evitar errores de conteo. Con nuestras estadísticas detalladas, podrás entender cómo se desarrolló cada partida y quién es el verdadero campeón. ¡Es hora de jugar más y contar menos!
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 p-4 md:p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
            <Button asChild size="lg" className="h-14 md:h-16 text-lg">
              <Link href="/new-game">
                <PlusCircle className="mr-3 h-6 w-6" />
                Nueva Partida
              </Link>
            </Button>
             <Button asChild size="lg" className="h-14 md:h-16 text-lg" variant="secondary">
              <Link href="/history">
                <History className="mr-3 h-6 w-6" />
                Historial
              </Link>
            </Button>
            <Button asChild size="lg" className="h-14 md:h-16 text-lg" variant="secondary">
              <Link href="/stats">
                <Trophy className="mr-3 h-6 w-6" />
                Estadísticas
              </Link>
            </Button>
            <Button asChild size="lg" className="h-14 md:h-16 text-lg" variant="outline">
                <Link href="/instructions">
                    <HelpCircle className="mr-3 h-6 w-6" />
                    Indicaciones
                </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
      <OngoingGamesList />
    </div>
  );
}
