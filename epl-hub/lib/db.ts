import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    // In Vercel, process.cwd() is the root of the project.
    // We try to find the database in the root first.
    const dbPath = path.resolve(process.cwd(), 'epl.db');
    
    if (!fs.existsSync(dbPath)) {
      throw new Error(`Database file not found at ${dbPath}. Current working directory: ${process.cwd()}`);
    }

    db = new Database(dbPath, { readonly: true });
    
    // Disable WAL mode for Vercel's read-only filesystem
    // WAL creates -shm and -wal files which fail on Vercel
    db.pragma('journal_mode = delete'); 
  }
  return db;
}
