import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const db = getDb();

    const player = db.prepare(`
      SELECT p.*, c.name as club_name, c.color as club_color, c.short_name as club_short,
             n.name as nation_name, n.flag_emoji, n.continent
      FROM players p
      LEFT JOIN clubs c ON c.id = p.club_id
      LEFT JOIN nations n ON n.code = p.nationality_code
      WHERE p.id = ?
    `).get(id);

    if (!player) {
      return NextResponse.json({ error: 'Player not found' }, { status: 404 });
    }

    // Get comparable players (same position, same nationality)
    const comparable = db.prepare(`
      SELECT p.*, c.name as club_name, c.short_name as club_short
      FROM players p
      LEFT JOIN clubs c ON c.id = p.club_id
      WHERE p.nationality_code = ? AND p.position = ? AND p.id != ? AND p.is_legend = 0
      ORDER BY p.rating DESC
      LIMIT 3
    `).all((player as any).nationality_code, (player as any).position, id);

    return NextResponse.json({ player, comparable });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}
