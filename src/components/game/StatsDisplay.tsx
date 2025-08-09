'use client';

import { useGameStore } from "@/hooks/useGameStore";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Trophy } from "lucide-react";

export default function StatsDisplay() {
    const { getPlayerStats } = useGameStore();
    const stats = getPlayerStats();

    if (stats.length === 0) {
        return (
            <div className="text-center text-muted-foreground py-10">
                <Trophy className="mx-auto h-12 w-12" />
                <p className="mt-4 text-lg">No hay estadísticas disponibles.</p>
                <p>Finaliza algunas partidas para generar estadísticas de victorias.</p>
            </div>
        )
    }
    
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Trophy className="text-primary" />
                    Ranking de Victorias
                </CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[50px]">Pos</TableHead>
                            <TableHead>Jugador</TableHead>
                            <TableHead className="text-right">Victorias</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {stats.map((player, index) => (
                             <TableRow key={player.name} className={index === 0 ? 'bg-primary/10' : ''}>
                                <TableCell className="font-bold">{index + 1}</TableCell>
                                <TableCell className="font-medium">{player.name}</TableCell>
                                <TableCell className="text-right font-mono font-bold">{player.wins}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
