import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ListChecks, Gamepad2, Trophy, BrainCircuit, History, BarChart } from "lucide-react";

export default function InstructionsPage() {
    return (
        <div className="max-w-4xl mx-auto space-y-6 md:space-y-8">
            <div className="text-center px-2">
                <h1 className="text-3xl md:text-4xl font-bold text-center mb-2 font-headline">Indicaciones de Phase Master</h1>
                <p className="text-base md:text-lg text-muted-foreground">
                    Tu guía completa para usar la aplicación y dominar el juego.
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-2xl font-headline"><Gamepad2 /> Cómo Jugar</CardTitle>
                </CardHeader>
                <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                        <AccordionItem value="item-1">
                            <AccordionTrigger className="text-lg md:text-xl">1. Iniciar una Nueva Partida</AccordionTrigger>
                            <AccordionContent className="text-base space-y-2 pl-6">
                                <p>Desde la pantalla de inicio, haz clic en <strong>"Nueva Partida"</strong>.</p>
                                <p>Ingresa los nombres de 2 a 6 jugadores. Puedes añadir o eliminar jugadores con los botones.</p>
                                <p>Selecciona la <strong>Modalidad de Juego</strong>:</p>
                                <ul className="list-disc pl-6 space-y-1">
                                    <li><strong>Con Puntos (Recomendado):</strong> La modalidad clásica. El ganador es quien completa la fase 10 y tiene menos puntos. Si varios completan la fase 10 en la misma ronda, el que tenga menos puntos acumulados gana.</li>
                                    <li><strong>Sin Puntos:</strong> Una versión más rápida. El primer jugador que complete la fase 10 gana, sin importar los puntos.</li>
                                </ul>
                                <p>Haz clic en <strong>"Iniciar Partida"</strong> para comenzar.</p>
                            </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="item-2">
                            <AccordionTrigger className="text-lg md:text-xl">2. Gestionar una Ronda</AccordionTrigger>
                            <AccordionContent className="text-base space-y-2 pl-6">
                                <p>En cada ronda, la aplicación te mostrará la tarjeta <strong>"Ronda X"</strong>.</p>
                                <p>Para cada jugador, indica si <strong>"Avanzó de Fase"</strong> marcando la casilla. Esto es crucial para el seguimiento del progreso.</p>
                                <p>Cuando un jugador se queda sin cartas, él es quien "cierra" la ronda. Selecciona <strong>"Cerró Ronda"</strong> para ese jugador. Automáticamente, sus puntos se marcarán como 0 y su fase se considerará avanzada.</p>
                                <p>Si juegas en la modalidad <strong>"Con Puntos"</strong>, ingresa los puntos que cada uno de los otros jugadores sumó (el valor de las cartas que les quedaron en la mano). Recuerda, todos los jugadores que no cerraron la ronda suman puntos, hayan avanzado de fase o no.</p>
                            </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="item-3">
                            <AccordionTrigger className="text-lg md:text-xl">3. Cerrar la Ronda</AccordionTrigger>
                            <AccordionContent className="text-base space-y-2 pl-6">
                                <p>Una vez que hayas ingresado todos los datos (fases avanzadas y puntos, si aplica), el botón <strong>"Cerró Ronda"</strong> se activará para los jugadores que hayan avanzado. </p>
                                <p>Al hacer clic, aparecerá un cuadro de confirmación. Revisa que todo esté correcto.</p>
                                <p>Al confirmar, la aplicación calculará los puntajes, actualizará las fases de los jugadores y preparará automáticamente la siguiente ronda. No necesitas hacer nada más, la aplicación te guiará al siguiente turno.</p>
                            </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="item-4">
                            <AccordionTrigger className="text-lg md:text-xl">4. Finalizar la Partida y Determinar al Ganador</AccordionTrigger>
                            <AccordionContent className="text-base space-y-2 pl-6">
                                <p>La partida termina automáticamente cuando uno o más jugadores completan la Fase 10.</p>
                                <ul className="list-disc pl-6 space-y-1">
                                    <li><strong>Modalidad "Con Puntos":</strong> Si un solo jugador completa la fase 10, es el ganador. Si varios jugadores la completan en la misma ronda, el ganador es el que tenga el <strong>menor puntaje total acumulado</strong> entre ellos.</li>
                                    <li><strong>Modalidad "Sin Puntos":</strong> El primer jugador en completar la Fase 10 es el ganador.</li>
                                </ul>
                                <p>También puedes <strong>"Finalizar Partida Manualmente"</strong> en cualquier momento. El ganador se determinará por quién está en la fase más avanzada. En caso de empate en la fase, ganará el que tenga menos puntos.</p>
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-2xl font-headline"><ListChecks /> Funcionalidades Adicionales</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="space-y-1">
                        <h3 className="font-semibold text-lg flex items-center gap-2"><History /> Historial de Partidas</h3>
                        <p className="text-muted-foreground pl-6">Aquí puedes ver todas tus partidas finalizadas. Te muestra quién ganó, la fecha, la duración y los puntajes finales. Es perfecto para recordar viejas glorias o analizar derrotas.</p>
                    </div>
                     <div className="space-y-1">
                        <h3 className="font-semibold text-lg flex items-center gap-2"><BarChart /> Estadísticas Globales</h3>
                        <p className="text-muted-foreground pl-6">En la sección de Estadísticas, encontrarás una tabla con el rendimiento de todos los jugadores a lo largo del tiempo. Compara victorias, porcentajes, puntajes promedio y más para ver quién es el verdadero campeón de Phase 10.</p>
                    </div>
                    <div className="space-y-1">
                        <h3 className="font-semibold text-lg flex items-center gap-2"><BarChart /> Rondas por Fase (Durante la Partida)</h3>
                        <p className="text-muted-foreground pl-6">Dentro de una partida en curso, verás la tabla "Rondas por Fase". Esta métrica te indica cuántas rondas le costó a cada jugador superar una fase específica. Es una herramienta muy útil para analizar en qué fases sufren más tus oponentes (¡o tú!).</p>
                    </div>
                </CardContent>
            </Card>

        </div>
    );
}
