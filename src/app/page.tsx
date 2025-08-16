import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, History, Trophy, TestTube2 } from "lucide-react";
import Link from "next/link";
import OngoingGamesList from "@/components/game/OngoingGamesList";
import { Suspense } from "react";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] gap-8">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center">
          <CardTitle className="text-4xl font-bold font-headline">Phase Master</CardTitle>
          <CardDescription className="text-lg pt-2">
            The ultimate companion for your Phase 10 games.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 p-6">
          <Button asChild size="lg" className="w-full text-lg py-7">
            <Link href="/new-game">
              <PlusCircle className="mr-2 h-6 w-6" />
              Crear Nueva Partida
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="w-full text-lg py-7">
            <Link href="/simulate-final">
              <TestTube2 className="mr-2 h-6 w-6" />
              Simular Final
            </Link>
          </Button>
          <div className="grid grid-cols-2 gap-4">
            <Button asChild variant="secondary" size="lg">
              <Link href="/history">
                <History className="mr-2 h-5 w-5" />
                Historial
              </Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="/stats">
                <Trophy className="mr-2 h-5 w-5" />
                Estadísticas
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Suspense fallback={<p>Cargando partidas...</p>}>
        <OngoingGamesList />
      </Suspense>

      <p className="mt-8 text-muted-foreground text-sm">
        Press <kbd className="px-2 py-1.5 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded-lg">Ctrl + B</kbd> to toggle sidebar in game view.
      </p>
    </div>
  );
}
