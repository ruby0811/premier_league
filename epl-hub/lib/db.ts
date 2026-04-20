import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    console.log('DEBUG: Initializing Database connection');
    console.log('DEBUG: CWD =', process.cwd());
    
    // In Vercel, files are sometimes in the root, sometimes in .next/server/
    const possiblePaths = [
      path.resolve(process.cwd(), 'epl.db'),
      path.resolve(process.cwd(), 'epl-hub', 'epl.db'),
      path.join(process.cwd(), '.next', 'server', 'epl.db'),
    ];

    console.log('DEBUG: Checking paths:', possiblePaths);
    
    let dbPath = '';
    for (const p of possiblePaths) {
      if (fs.existsSync(p)) {
        console.log('DEBUG: Found database at:', p);
        dbPath = p;
        break;
      }
    }

    if (!dbPath) {
      // Emergency: List files in CWD to see what's there
      try {
        const files = fs.readdirSync(process.cwd());
        console.log('DEBUG: Files in CWD:', files);
      } catch (e) {
        console.error('DEBUG: Failed to read CWD', e);
      }
      throw new Error(`Database file not found in any of the checked paths. CWD: ${process.cwd()}`);
    }

    db = new Database(dbPath, { readonly: true });
    db.pragma('journal_mode = delete'); 
  }
  return db;
}
