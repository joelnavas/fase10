import {ai} from '@/ai/genkit';
import {defineFlow} from 'genkit/flow';
import {z} from 'zod';

export const suggestionFlow = defineFlow(
  {
    name: 'suggestionFlow',
    inputSchema: z.object({
      playerPhase: z.number(),
      playerScore: z.number(),
      otherPlayers: z.array(z.object({
        phase: z.number(),
        score: z.number(),
      })),
    }),
    outputSchema: z.string(),
    authPolicy: (auth, input) => {
        // Allow all client-side requests.
    }
  },
  async (input) => {
    const { playerPhase, playerScore, otherPlayers } = input;
    
    // This is a mock implementation that provides simple rule-based advice.
    // A more advanced implementation would use a generative model.

    const allPlayers = [{phase: playerPhase, score: playerScore}, ...otherPlayers];
    const highestPhase = Math.max(...allPlayers.map(p => p.phase));
    const averageScore = allPlayers.reduce((acc, p) => acc + p.score, 0) / allPlayers.length;

    if (playerPhase >= 9) {
        return `Estás muy cerca de ganar en la fase ${playerPhase}. Concéntrate en obtener la menor cantidad de puntos posible para cerrar la partida. ¡Evita quedarte atascado!`;
    }
    
    if (playerPhase > highestPhase - 2) {
        if (playerScore < averageScore) {
            return `¡Estás en una excelente posición en la fase ${playerPhase} y con un puntaje bajo! Sigue avanzando de manera constante. Si tienes una buena mano, intenta cerrar la ronda para presionar a los demás.`;
        } else {
            return `Lideras en fases (estás en la ${playerPhase}), pero tu puntaje es un poco alto. Intenta avanzar con el mínimo de puntos para no arriesgarte al final.`
        }
    }

    if (playerScore > averageScore + 20) {
        return `Tu puntaje (${playerScore}) es un poco elevado en comparación con los demás. En la fase ${playerPhase}, tu prioridad debería ser completar la fase con la menor cantidad de puntos posible.`;
    }

    return `Estás en la fase ${playerPhase}, en una posición estable. Sigue avanzando de forma segura. Si se presenta la oportunidad de cerrar con pocos puntos, ¡aprovéchala!`;
  }
);
