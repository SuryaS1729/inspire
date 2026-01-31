import * as SQLite from 'expo-sqlite';

// Types
export interface Collection {
  id: number;
  name: string;
  description: string | null;
  color: string;
  created_at: number;
  updated_at: number;
  inspiration_count?: number;
}

export interface Inspiration {
  id: number;
  collection_id: number;
  type: 'photo' | 'video' | 'youtube' | 'spotify' | 'article' | 'note';
  title: string | null;
  content: string;
  thumbnail_uri: string | null;
  metadata: string | null;
  created_at: number;
}

// Database instance
let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  
  db = await SQLite.openDatabaseAsync('inspire.db');
  
  // Enable foreign keys and create tables
  await db.execAsync(`
    PRAGMA foreign_keys = ON;
    
    CREATE TABLE IF NOT EXISTS collections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      color TEXT DEFAULT '#E8E4FF',
      created_at INTEGER DEFAULT (strftime('%s', 'now')),
      updated_at INTEGER DEFAULT (strftime('%s', 'now'))
    );
    
    CREATE TABLE IF NOT EXISTS inspirations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      collection_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      title TEXT,
      content TEXT NOT NULL,
      thumbnail_uri TEXT,
      metadata TEXT,
      created_at INTEGER DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE
    );
  `);
  
  return db;
}

// Collection operations
export async function getAllCollections(): Promise<Collection[]> {
  const database = await getDatabase();
  const collections = await database.getAllAsync<Collection>(`
    SELECT c.*, COUNT(i.id) as inspiration_count
    FROM collections c
    LEFT JOIN inspirations i ON c.id = i.collection_id
    GROUP BY c.id
    ORDER BY c.updated_at DESC
  `);
  return collections;
}

export async function getCollection(id: number): Promise<Collection | null> {
  const database = await getDatabase();
  const collection = await database.getFirstAsync<Collection>(
    'SELECT * FROM collections WHERE id = ?',
    [id]
  );
  return collection;
}

export async function createCollection(
  name: string,
  description?: string,
  color?: string
): Promise<number> {
  const database = await getDatabase();
  const result = await database.runAsync(
    'INSERT INTO collections (name, description, color) VALUES (?, ?, ?)',
    [name, description ?? null, color ?? '#E8E4FF']
  );
  return result.lastInsertRowId;
}

export async function updateCollection(
  id: number,
  name: string,
  description?: string,
  color?: string
): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    `UPDATE collections 
     SET name = ?, description = ?, color = ?, updated_at = strftime('%s', 'now')
     WHERE id = ?`,
    [name, description ?? null, color ?? '#E8E4FF', id]
  );
}

export async function deleteCollection(id: number): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM collections WHERE id = ?', [id]);
}

// Inspiration operations
export async function getInspirations(collectionId?: number): Promise<Inspiration[]> {
  const database = await getDatabase();
  
  if (collectionId) {
    return database.getAllAsync<Inspiration>(
      'SELECT * FROM inspirations WHERE collection_id = ? ORDER BY created_at DESC',
      [collectionId]
    );
  }
  
  return database.getAllAsync<Inspiration>(
    'SELECT * FROM inspirations ORDER BY created_at DESC'
  );
}

export async function getInspiration(id: number): Promise<Inspiration | null> {
  const database = await getDatabase();
  return database.getFirstAsync<Inspiration>(
    'SELECT * FROM inspirations WHERE id = ?',
    [id]
  );
}

export async function createInspiration(
  collectionId: number,
  type: Inspiration['type'],
  content: string,
  title?: string,
  thumbnailUri?: string,
  metadata?: object
): Promise<number> {
  const database = await getDatabase();
  const result = await database.runAsync(
    `INSERT INTO inspirations (collection_id, type, content, title, thumbnail_uri, metadata)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      collectionId,
      type,
      content,
      title ?? null,
      thumbnailUri ?? null,
      metadata ? JSON.stringify(metadata) : null,
    ]
  );
  
  // Update collection's updated_at
  await database.runAsync(
    `UPDATE collections SET updated_at = strftime('%s', 'now') WHERE id = ?`,
    [collectionId]
  );
  
  return result.lastInsertRowId;
}

export async function deleteInspiration(id: number): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM inspirations WHERE id = ?', [id]);
}
