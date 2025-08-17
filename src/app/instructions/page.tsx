
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { CheckCircle2, Gamepad2, Play, Trophy, History, BarChart, ExternalLink, Zap } from "lucide-react"

const InstructionStep = ({ title, children }: { title: string, children: React.ReactNode }) => (
  <li className="flex items-start gap-4">
    <CheckCircle2 className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
    <div>
      <h4 className="font-semibold text-lg">{title}</h4>
      <div className="text-muted-foreground prose prose-sm max-w-none">
        {children}
      </div>
    </div>
  </li>
)

export default function InstructionsPage() {
  return (
    <div className="max-w-4xl mx-auto pb-12">
      <h1 className="text-4xl font-bold text-center mb-2 font-headline">Indicaciones</h1>
      <p className="text-center text-muted-foreground mb-8">
        Aprende a usar Phase Master para gestionar tus partidas de Phase 10.
      </p>

      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline"><Gamepad2 /> Primeros Pasos</CardTitle>
        </CardHeader>
        <CardContent>
            <ul className="space-y-6">
                <InstructionStep title="Crear una Nueva Partida">
                    <p>En la pantalla principal, haz clic en <strong>&quot;Crear Nueva Partida&quot;</strong>. Serás llevado al formulario de configuración.</p>
                </InstructionStep>
                <InstructionStep title="Configurar la Partida">
                    <p>1. <strong>Modalidad de Juego</strong>: Elige entre &quot;Con Puntos&quot; o &quot;Sin Puntos&quot;. La modalidad determina cómo se calcula el ganador al final.</p>
                    <p>2. <strong>Jugadores</strong>: Ingresa el nombre de al menos dos jugadores. Puedes agregar más jugadores con el botón &quot;Agregar Jugador&quot;.</p>
                </InstructionStep>
                <InstructionStep title="Iniciar la Partida">
                    <p>Una vez configurado, presiona <strong>&quot;Iniciar Partida&quot;</strong>. Esto te llevará al tablero de juego para comenzar la Ronda 1.</p>
                </InstructionStep>
            </ul>
        </CardContent>
      </Card>
      
      <div className="my-8" />

      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline"><Play /> Gestionando una Ronda</CardTitle>
        </CardHeader>
        <CardContent>
            <ul className="space-y-6">
                <InstructionStep title="Registrar Avance de Fase">
                    <p>Cuando un jugador complete su fase, activa el interruptor <strong>&quot;Avanzó de fase&quot;</strong> en su tarjeta. Esto es crucial para el seguimiento.</p>
                </InstructionStep>
                <InstructionStep title="Cerrar la Ronda">
                    <p>El jugador que se queda sin cartas en la mano debe presionar el botón <strong>&quot;Cerrar Ronda&quot;</strong> en su propia tarjeta. El sistema te pedirá confirmación.</p>
                </InstructionStep>
                <InstructionStep title="Registro de Datos por Modalidad">
                     <Accordion type="single" collapsible className="w-full">
                        <AccordionItem value="item-1">
                            <AccordionTrigger>Modalidad: Con Puntos</AccordionTrigger>
                            <AccordionContent>
                                <p>Antes de cerrar la ronda, debes registrar los puntos de las cartas que cada jugador tiene en su mano. Todos los jugadores, hayan avanzado de fase o no, suman puntos a su total. El único jugador que no suma puntos es quien cierra la ronda, ya que se queda sin cartas.</p>
                            </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="item-2">
                            <AccordionTrigger>Modalidad: Sin Puntos</AccordionTrigger>
                            <AccordionContent>
                                <p>No es necesario registrar puntos. Simplemente marca quiénes avanzaron de fase. La aplicación asignará una <strong>posición de avance</strong> (1º, 2º, etc.) según el orden en que actives el interruptor &quot;Avanzó de fase&quot;. Esta posición es clave para determinar al ganador si varios finalistas terminan al mismo tiempo.</p>
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                </InstructionStep>
                 <InstructionStep title="Continuar a la Siguiente Ronda">
                    <p>Después de confirmar el cierre de una ronda, la aplicación avanzará automáticamente a la siguiente, actualizando el tablero y la tabla de posiciones.</p>
                </InstructionStep>
                 <InstructionStep title="Opciones Adicionales Durante la Ronda">
                    <p>Puedes agregar nuevos jugadores, corregir la fase/puntaje de alguien, o ajustar el turno actual usando los botones de la parte superior del tablero de juego.</p>
                </InstructionStep>
            </ul>
        </CardContent>
      </Card>

      <div className="my-8" />

       <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline"><Trophy /> Determinar el Ganador</CardTitle>
            <CardDescription>Las reglas para ganar dependen de la modalidad de juego.</CardDescription>
        </CardHeader>
        <CardContent>
            <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="item-1">
                    <AccordionTrigger className="text-xl font-semibold">Modalidad: Con Puntos</AccordionTrigger>
                    <AccordionContent className="prose prose-sm max-w-none text-muted-foreground space-y-2 pt-2">
                       <p>Gana el jugador que cumple las siguientes condiciones:</p>
                        <ol>
                            <li>Completa la Fase 10.</li>
                            <li>Tiene el <strong>puntaje total más bajo</strong> entre todos los jugadores que también completaron la Fase 10 en la misma ronda final.</li>
                        </ol>
                        <p>No importa quién cierra la ronda; solo el puntaje final entre los finalistas decide al ganador.</p>
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2">
                    <AccordionTrigger className="text-xl font-semibold">Modalidad: Sin Puntos</AccordionTrigger>
                    <AccordionContent className="prose prose-sm max-w-none text-muted-foreground space-y-4 pt-2">
                       <p>El ganador se determina según los siguientes escenarios en la ronda final:</p>
                        <ul className="list-disc pl-5 space-y-2">
                            <li><strong>Un solo finalista:</strong> Si solo un jugador completa la Fase 10 y avanza, se convierte en el ganador automáticamente al cerrar esa ronda.</li>
                            <li><strong>Varios finalistas (un finalista cierra):</strong> Si varios jugadores completan la Fase 10 y uno de <i>esos finalistas</i> cierra la ronda, ese jugador es el ganador.</li>
                            <li><strong>Varios finalistas (un no-finalista cierra):</strong> Si varios jugadores completan la Fase 10, pero la ronda es cerrada por un jugador que <i>no</i> completó la Fase 10, el ganador es el finalista que haya avanzado primero (según la <strong>posición de avance</strong> registrada).</li>
                        </ul>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </CardContent>
      </Card>

      <div className="my-8" />
      
      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline"><Zap /> Estadísticas en Partida</CardTitle>
            <CardDescription>Entiende las métricas que ves mientras juegas.</CardDescription>
        </CardHeader>
        <CardContent>
             <ul className="space-y-6">
                <InstructionStep title="Rondas por Fase">
                    <p>En el tablero de juego, verás una tabla llamada &quot;Rondas por Fase&quot;. Esta tabla te muestra cuántas rondas le ha tomado a cada jugador superar una fase específica. Por ejemplo, si un jugador tiene un &quot;2&quot; en la columna de la Fase 5, significa que necesitó dos rondas para completarla. Es una herramienta útil para analizar en qué fases se atascan más los jugadores.</p>
                </InstructionStep>
                <InstructionStep title="Historial por Ronda">
                     <p>La tabla &quot;Historial por Ronda&quot; desglosa qué ocurrió en cada ronda: quién avanzó, qué fase estaban jugando, los puntos obtenidos (si aplica), quién cerró la ronda y cuánto tiempo duró. Permite revisar el progreso de la partida en detalle.</p>
                </InstructionStep>
            </ul>
        </CardContent>
      </Card>

      <div className="my-8" />

       <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline">Funcionalidades Adicionales</CardTitle>
            <CardDescription>Descubre otras herramientas que Phase Master ofrece.</CardDescription>
        </CardHeader>
        <CardContent>
            <ul className="space-y-8">
                <li className="flex items-start gap-4">
                    <History className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                    <div>
                        <h4 className="font-semibold text-lg">Historial de Partidas</h4>
                        <p className="text-muted-foreground">Aquí encontrarás una lista de todas las partidas que has finalizado. Puedes hacer clic en cualquiera de ellas para revisar el tablero de juego final, las posiciones y las estadísticas detalladas de esa partida en específico.</p>
                    </div>
                </li>
                <li className="flex items-start gap-4">
                    <BarChart className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                    <div>
                        <h4 className="font-semibold text-lg">Estadísticas de Jugadores</h4>
                        <p className="text-muted-foreground">Esta sección muestra un ranking de todos los jugadores basado en su número de victorias. Es una forma rápida de ver quién es el campeón reinante de Phase 10 entre tu grupo de amigos.</p>
                    </div>
                </li>
            </ul>
        </CardContent>
      </Card>
    </div>
  )
}
