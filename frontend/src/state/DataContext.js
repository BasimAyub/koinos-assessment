import React, { createContext, useCallback, useContext, useState } from 'react';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchItems = useCallback(async (signal = null, options = {}) => {
    const { page = 1, limit = 10, search = '' } = options;
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (page) params.append('page', page);
      if (limit) params.append('limit', limit);
      if (search) params.append('q', search);

      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:3001';
      const res = await fetch(
        `${apiUrl}/api/items?${params.toString()}`,
        {
          signal,
        }
      );

      if (signal?.aborted) {
        return;
      }

      if (!res.ok) {
        throw new Error(`Failed to fetch items: ${res.statusText}`);
      }

      const json = await res.json();

      if (signal?.aborted) {
        return;
      }

      // Handle both old format (array) and new format (object with items and pagination)
      if (Array.isArray(json)) {
        setItems(json);
        setPagination(null);
      } else {
        setItems(json.items || []);
        setPagination(json.pagination || null);
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message);
        setItems([]);
        setPagination(null);
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  return (
    <DataContext.Provider
      value={{ items, pagination, loading, error, fetchItems }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);
