import { useState, useEffect, useCallback } from 'react';
import { Stay, StayFilterParams } from '../types/stay';
import { stayApi } from '../api/stayApi';

export const useStays = (initialParams?: StayFilterParams) => {
  const [stays, setStays] = useState<Stay[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState<number>(0);

  const fetchStays = useCallback(async (params?: StayFilterParams) => {
    setLoading(true);
    setError(null);
    try {
      const data = await stayApi.getStays(params);
      setStays(data.stays);
      setTotal(data.total);
    } catch (err: any) {
      setError(err.message || 'Failed to load stays from backend');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStays(initialParams);
  }, [fetchStays]);

  return {
    stays,
    loading,
    error,
    total,
    refetch: fetchStays,
  };
};
