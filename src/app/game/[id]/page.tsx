import GameBoard from "@/components/game/GameBoard";
import { Suspense } from "react";

export default function GamePage({ params }: { params: { id: string } }) {
  return (
    <Suspense fallback={<div>Loading Game...</div>}>
      <GameBoard gameId={params.id} />
    </Suspense>
  );
}
