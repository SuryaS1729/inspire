import {
    Collection,
    Inspiration,
    createCollection,
    createInspiration,
    deleteCollection,
    deleteInspiration,
    getAllCollections,
    getInspirations,
    updateCollection,
} from '@/lib/database';
import { useCallback, useEffect, useState } from 'react';

// Hook for managing collections
export function useCollections() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAllCollections();
      setCollections(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load collections');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const add = useCallback(
    async (name: string, description?: string, color?: string) => {
      const id = await createCollection(name, description, color);
      await refresh();
      return id;
    },
    [refresh]
  );

  const update = useCallback(
    async (id: number, name: string, description?: string, color?: string) => {
      await updateCollection(id, name, description, color);
      await refresh();
    },
    [refresh]
  );

  const remove = useCallback(
    async (id: number) => {
      await deleteCollection(id);
      await refresh();
    },
    [refresh]
  );

  return { collections, loading, error, refresh, add, update, remove };
}

// Hook for managing inspirations
export function useInspirations(collectionId?: number) {
  const [inspirations, setInspirations] = useState<Inspiration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getInspirations(collectionId);
      setInspirations(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load inspirations');
    } finally {
      setLoading(false);
    }
  }, [collectionId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const add = useCallback(
    async (
      targetCollectionId: number,
      type: Inspiration['type'],
      content: string,
      title?: string,
      thumbnailUri?: string,
      metadata?: object
    ) => {
      const id = await createInspiration(
        targetCollectionId,
        type,
        content,
        title,
        thumbnailUri,
        metadata
      );
      await refresh();
      return id;
    },
    [refresh]
  );

  const remove = useCallback(
    async (id: number) => {
      await deleteInspiration(id);
      await refresh();
    },
    [refresh]
  );

  return { inspirations, loading, error, refresh, add, remove };
}
