import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const db = getDb();

    const nation = db.prepare(`
      SELECT 
        n.*,
        COUNT(DISTINCT CASE WHEN p.is_legend = 0 THEN p.id END) as player_count,
        COALESCE(SUM(CASE WHEN p.is_legend = 0 THEN p.goals ELSE 0 END), 0) as total_goals,
        COALESCE(SUM(CASE WHEN p.is_legend = 0 THEN p.assists ELSE 0 END), 0) as total_assists,
        COALESCE(SUM(CASE WHEN p.is_legend = 0 THEN p.clean_sheets ELSE 0 END), 0) as total_clean_sheets,
        COALESCE(AVG(CASE WHEN p.is_legend = 0 THEN p.rating END), 0) as avg_rating
      FROM nations n
      LEFT JOIN players p ON p.nationality_code = n.code
      WHERE n.code = ?
      GROUP BY n.code
    `).get(code.toUpperCase());

    if (!nation) {
      return NextResponse.json({ error: 'Nation not found' }, { status: 404 });
    }

    const players = db.prepare(`
      SELECT p.*, c.name as club_name, c.color as club_color, c.short_name as club_short
      FROM players p
      LEFT JOIN clubs c ON c.id = p.club_id
      WHERE p.nationality_code = ? AND p.is_legend = 0
      ORDER BY p.goals DESC, p.rating DESC
    `).all(code.toUpperCase());

    const legends = db.prepare(`
      SELECT p.*, c.name as club_name
      FROM players p
      LEFT JOIN clubs c ON c.id = p.club_id
      WHERE p.nationality_code = ? AND p.is_legend = 1
      ORDER BY p.goals DESC
    `).all(code.toUpperCase());

    return NextResponse.json({ nation, players, legends });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}
