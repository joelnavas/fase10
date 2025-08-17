import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ListChecks, Gamepad2, Trophy, Eye, History, BarChart, ArrowLeft, Home, Users, Flag, Trash2, CheckCircle, XCircle } from "lucide-react";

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
                    <CardTitle className="flex items-center gap-2 text-2xl font-headline"><Gamepad2 /> Cómo Funciona</CardTitle>
                </CardHeader>
                <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                        <AccordionItem value="item-1">
                            <AccordionTrigger className="text-lg md:text-xl">1. Iniciar una Nueva Partida</AccordionTrigger>
                            <AccordionContent className="text-base space-y-2 pl-6">
                                <p>Desde la pantalla de inicio, haz clic en <strong>"Nueva Partida"</strong>.</p>
                                <p>Ingresa los nombres de los jugadores que participarán.</p>
                                <p>Selecciona la <strong>Modalidad de Juego</strong> (con o sin puntos).</p>
                                <p>Haz clic en <strong>"Iniciar Partida"</strong> para comenzar.</p>
                            </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="item-2">
                            <AccordionTrigger className="text-lg md:text-xl">2. Gestionar la Ronda</AccordionTrigger>
                            <AccordionContent className="text-base space-y-2 pl-6">
                                <p>La pantalla de juego está diseñada para ser clara y funcional. En la parte superior, verás siempre un encabezado fijo con el número de la <strong>Ronda</strong> actual y un cronómetro.</p>
                                <p>Debajo, encontrarás las tarjetas para cada jugador con los controles necesarios:</p>
                                <ul className="list-disc pl-6 space-y-2">
                                    <li><strong className="flex items-center gap-1"><span className="font-mono bg-muted px-2 py-0.5 rounded">Avanzó</span></strong>: Marca esta casilla si el jugador completó su fase. Esto es crucial para el seguimiento.</li>
                                    <li><strong className="flex items-center gap-1"><span className="font-mono bg-muted px-2 py-0.5 rounded">Puntos</span></strong>: Si juegas "Con Puntos", ingresa aquí el puntaje de las cartas que le quedaron en la mano a cada jugador. El jugador que avanza y cierra la ronda automáticamente recibe 0 puntos.</li>
                                    <li><strong className="flex items-center gap-1"><Flag className="h-4 w-4 text-blue-600" /> <span className="font-mono bg-muted px-2 py-0.5 rounded">Cerró</span></strong>: Cuando un jugador se queda sin cartas, él "cierra". Pulsa este botón para ese jugador. El botón solo se activará si el jugador avanzó de fase y, en modo con puntos, si ya has ingresado los puntos de todos los demás.</li>
                                </ul>
                            </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="item-3">
                            <AccordionTrigger className="text-lg md:text-xl">3. Consultar Estadísticas (Vistas del Juego)</AccordionTrigger>
                            <AccordionContent className="text-base space-y-2 pl-6">
                                <p>La pantalla de juego principal se centra en la ronda actual para evitar distracciones. Puedes acceder a toda la información de la partida usando el panel <strong>"Vistas del Juego"</strong> a la derecha (o abajo en móvil).</p>
                                <ul className="list-disc pl-6 space-y-2">
                                    <li><strong className="flex items-center gap-1"><Users className="h-4 w-4" /> Ver Tabla de Posiciones</strong>: Muestra la clasificación actual, con las fases y los puntos acumulados de cada jugador.</li>
                                    <li><strong className="flex items-center gap-1"><BarChart className="h-4 w-4" /> Ver Rondas por Fase</strong>: Analiza cuántas rondas le ha costado a cada jugador superar cada fase. La primera columna está fija para facilitar la lectura.</li>
                                    <li><strong className="flex items-center gap-1"><History className="h-4 w-4" /> Ver Historial de Rondas</strong>: Revisa el detalle de cada ronda pasada, incluyendo puntos y quién cerró. La tabla muestra claramente si un jugador avanzó (<CheckCircle className="inline h-4 w-4 text-green-600" />) o se quedó (<XCircle className="inline h-4 w-4 text-red-600" />) y quién cerró la ronda (<Flag className="inline h-4 w-4 text-blue-600" />).</li>
                                </ul>
                                <p className="mt-2">Cuando estés en una de estas vistas, aparecerá un botón <strong className="flex items-center gap-1"><ArrowLeft className="h-4 w-4" /> Volver a la Ronda</strong> para que regreses fácilmente a la acción.</p>
                                <p>También encontrarás un botón <strong className="flex items-center gap-1"><Home className="h-4 w-4" /> Volver al Inicio</strong> para navegar al menú principal.</p>
                            </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="item-4">
                            <AccordionTrigger className="text-lg md:text-xl">4. Finalizar la Partida</AccordionTrigger>
                            <AccordionContent className="text-base space-y-4 pl-6">
                                <div>
                                    <h4 className="font-semibold text-base mb-2">Reglas Generales de Finalización</h4>
                                    <p className="mb-2">La partida termina automáticamente cuando uno o más jugadores completan la Fase 10 al final de una ronda. Un jugador es considerado "finalista" si está en la Fase 10 durante esa ronda decisiva.</p>
                                     <ul className="list-disc pl-5 space-y-1">
                                        <li><strong>Ganador Único:</strong> Si solo un jugador está en la Fase 10 y la completa, se convierte en el ganador automáticamente, sin importar el modo de juego.</li>
                                        <li><strong>Múltiples Finalistas:</strong> Si varios jugadores están en la Fase 10 en la misma ronda, se aplican las siguientes reglas de desempate.</li>
                                    </ul>
                                </div>
                                <div className="p-4 bg-muted/50 rounded-lg">
                                    <h5 className="font-bold mb-2">Desempate en Modalidad "Con Puntos"</h5>
                                    <ul className="list-decimal pl-5 space-y-1">
                                        <li>Si solo un finalista completa la Fase 10, ese jugador gana.</li>
                                        <li>Si varios finalistas completan la Fase 10 en la misma ronda, el ganador es el finalista que tenga el <strong>menor puntaje total acumulado</strong>, sin importar quién haya cerrado la ronda.</li>
                                    </ul>
                                </div>
                                 <div className="p-4 bg-muted/50 rounded-lg">
                                    <h5 className="font-bold mb-2">Desempate en Modalidad "Sin Puntos"</h5>
                                    <ul className="list-decimal pl-5 space-y-1">
                                        <li>Si solo un finalista completa la Fase 10, ese jugador gana.</li>
                                        <li>Si varios finalistas completan la Fase 10 y <strong>uno de ellos cierra la ronda</strong>, ese finalista que cerró es el ganador.</li>
                                        <li>Si varios finalistas completan la Fase 10 pero <strong>cierra un jugador que no era finalista</strong>, el ganador es el finalista que haya <strong>completado su fase primero</strong> en esa ronda. La aplicación registra el orden en que se marcan las casillas "Avanzó", y el historial lo mostrará (ej. `Finalizó (1º)`).</li>
                                    </ul>
                                </div>
                                
                                <p>Si necesitas abandonar una partida, puedes eliminarla desde la lista de "Partidas en Curso" en la pantalla principal usando el ícono <Trash2 className="inline h-4 w-4 text-destructive" />.</p>
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-2xl font-headline"><ListChecks /> Otras Funcionalidades</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="space-y-1">
                        <h3 className="font-semibold text-lg flex items-center gap-2"><History /> Historial de Partidas</h3>
                        <p className="text-muted-foreground pl-6">En la pantalla de inicio, accede al historial para ver todas tus partidas finalizadas. Ideal para recordar viejas glorias. Cada partida muestra al ganador, la duración y si se jugó con o sin puntos.</p>
                    </div>
                     <div className="space-y-1">
                        <h3 className="font-semibold text-lg flex items-center gap-2"><Trophy /> Estadísticas de Jugadores</h3>
                        <p className="text-muted-foreground pl-6">La sección de estadísticas ha sido rediseñada. Ahora verás una lista de todos los jugadores. Puedes hacer clic en cada uno para desplegar un resumen de todas sus partidas, viendo contra quién jugó, el resultado (y quién ganó si fue una derrota), y su puntaje.</p>
                    </div>
                </CardContent>
            </Card>

        </div>
    );
}
