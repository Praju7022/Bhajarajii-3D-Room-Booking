import { useState, useEffect, useCallback } from 'react';
import { Stay } from '../types/stay';
import { favoriteApi } from '../api/favoriteApi';
import { useAuth } from './useAuth';

export const useFavorites = () => {
  const { user } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [favoriteStays, setFavoriteStays] = useState<Stay[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const fetchFavorites = useCallback(async () => {
    if (!user) {
      setFavoriteIds([]);
      setFavoriteStays([]);
      return;
    }
    setLoading(true);
    try {
      const [ids, stays] = await Promise.all([
        favoriteApi.getMyFavoriteIds(),
        favoriteApi.getMyFavorites(),
      ]);
      setFavoriteIds(ids);
      setFavoriteStays(stays);
    } catch (err) {
      console.error('Error fetching favorites:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const toggleFavorite = async (stayId: string): Promise<boolean> => {
    if (!user) {
      throw new Error('Please sign in to save properties to your favorites');
    }

    const isFav = favoriteIds.includes(stayId);

    // Optimistic UI update
    setFavoriteIds((prev) =>
      isFav ? prev.filter((id) => id !== stayId) : [...prev, stayId]
    );

    try {
      if (isFav) {
        await favoriteApi.removeFavorite(stayId);
      } else {
        await favoriteApi.addFavorite(stayId);
      }
      return !isFav;
    } catch (err) {
      // Revert optimistic update on failure
      setFavoriteIds((prev) =>
        isFav ? [...prev, stayId] : prev.filter((id) => id !== stayId)
      );
      throw err;
    }
  };

  return {
    favoriteIds,
    favoriteStays,
    loading,
    toggleFavorite,
    refetch: fetchFavorites,
  };
};
