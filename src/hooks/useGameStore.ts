'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Game } from '@/lib/types';

const STORE_KEY = 'phase-master-games';

// State to prevent hydration errors
let hasLoadedFromStorage = false;
let initialGames: Game[] = [];

export function useGameStore() {
  const [games, setGames] = useState<Game[]>(initialGames);

  useEffect(() => {
    // Load from localStorage only once on the client
    if (!hasLoadedFromStorage && typeof window !== 'undefined') {
      try {
        const item = window.localStorage.getItem(STORE_KEY);
        if (item) {
          initialGames = JSON.parse(item);
          setGames(initialGames);
        }
      } catch (error) {
        console.error("Failed to load games from localStorage", error);
      }
      hasLoadedFromStorage = true;
    }
  }, []);

  const saveGamesToStorage = useCallback((updatedGames: Game[]) => {
    try {
      initialGames = updatedGames; // Keep in-memory cache in sync
      setGames(updatedGames);
      window.localStorage.setItem(STORE_KEY, JSON.stringify(updatedGames));
    } catch (error) {
      console.error("Failed to save games to localStorage", error);
    }
  }, []);

  const addGame = useCallback((newGame: Game) => {
    const updatedGames = [...games, newGame];
    saveGamesToStorage(updatedGames);
  }, [games, saveGamesToStorage]);

  const getGameById = useCallback((id: string): Game | undefined => {
    return games.find(g => g.id === id);
  }, [games]);

  const updateGame = useCallback((updatedGame: Game) => {
    const updatedGames = games.map(g => (g.id === updatedGame.id ? updatedGame : g));
    saveGamesToStorage(updatedGames);
  }, [games, saveGamesToStorage]);

  const deleteGame = useCallback((id: string) => {
    const updatedGames = games.filter(g => g.id !== id);
    saveGamesToStorage(updatedGames);
  }, [games, saveGamesToStorage]);
  
  const getPlayerStats = useCallback(() => {
    const finishedGames = games.filter(g => g.status === 'finished' && g.winner);
    const stats: Record<string, { name: string, wins: number }> = {};

    finishedGames.forEach(game => {
        if (game.winner) {
            if (!stats[game.winner.playerId]) {
                stats[game.winner.playerId] = { name: game.winner.name, wins: 0 };
            }
            stats[game.winner.playerId].wins += 1;
        }
    });

    return Object.values(stats).sort((a, b) => b.wins - a.wins);
  }, [games]);

  return { games, addGame, getGameById, updateGame, deleteGame, getPlayerStats };
}
