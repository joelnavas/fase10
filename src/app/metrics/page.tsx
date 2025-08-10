import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ExternalLink } from "lucide-react";

export default function MetricsPage() {
    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold text-center mb-8 font-headline">Métricas y Costos</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Consola de Firebase</CardTitle>
                    <CardDescription>
                        Tu aplicación está conectada a Firebase. Puedes ver las métricas de uso,
                        el rendimiento y los costos asociados directamente en tu panel de Firebase.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="mb-4">
                        Firebase Analytics te ayuda a entender cómo los usuarios interactúan con tu aplicación.
                        Puedes ver datos demográficos, eventos personalizados, y mucho más. Para los costos,
                        puedes configurar presupuestos y alertas para mantenerte informado sobre el consumo
                        de servicios como la IA de Genkit.
                    </p>
                    <Button asChild>
                        <a href="https://console.firebase.google.com" target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="mr-2 h-4 w-4" />
                            Ir a la Consola de Firebase
                        </a>
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
