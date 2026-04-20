import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = getDb();
    
    const nations = db.prepare(`
      SELECT 
        n.code, n.name, n.continent, n.fifa_ranking, n.flag_emoji,
        COUNT(DISTINCT CASE WHEN p.is_legend = 0 THEN p.id END) as player_count,
        COALESCE(SUM(CASE WHEN p.is_legend = 0 THEN p.goals ELSE 0 END), 0) as total_goals,
        COALESCE(SUM(CASE WHEN p.is_legend = 0 THEN p.assists ELSE 0 END), 0) as total_assists,
        COALESCE(AVG(CASE WHEN p.is_legend = 0 THEN p.rating END), 0) as avg_rating
      FROM nations n
      LEFT JOIN players p ON p.nationality_code = n.code
      GROUP BY n.code
      ORDER BY player_count DESC
    `).all();

    return NextResponse.json(nations);
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}
