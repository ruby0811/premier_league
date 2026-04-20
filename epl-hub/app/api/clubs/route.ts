import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = getDb();

    const clubs = db.prepare(`
      SELECT 
        c.*,
        COUNT(DISTINCT p.nationality_code) as nationality_count,
        COUNT(p.id) as squad_size,
        COALESCE(SUM(p.goals), 0) as total_goals,
        COALESCE(AVG(p.rating), 0) as avg_rating
      FROM clubs c
      LEFT JOIN players p ON p.club_id = c.id AND p.is_legend = 0
      GROUP BY c.id
      HAVING squad_size > 0
      ORDER BY nationality_count DESC, total_goals DESC
    `).all();

    // Get nationality breakdown per club
    const nationalityBreakdown = db.prepare(`
      SELECT p.club_id, n.name as nation_name, n.flag_emoji, n.code,
             COUNT(*) as player_count
      FROM players p
      JOIN nations n ON n.code = p.nationality_code
      WHERE p.is_legend = 0
      GROUP BY p.club_id, p.nationality_code
      ORDER BY p.club_id, player_count DESC
    `).all();

    return NextResponse.json({ clubs, nationalityBreakdown });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}
