import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const db = getDb();
    const { searchParams } = new URL(request.url);
    const position = searchParams.get('position');
    const nationality = searchParams.get('nationality');
    const sort = searchParams.get('sort') || 'goals';

    let query = `
      SELECT p.*, c.name as club_name, c.color as club_color, c.short_name as club_short,
             n.name as nation_name, n.flag_emoji
      FROM players p
      LEFT JOIN clubs c ON c.id = p.club_id
      LEFT JOIN nations n ON n.code = p.nationality_code
      WHERE p.is_legend = 0
    `;
    const queryParams: string[] = [];

    if (position) {
      query += ` AND p.position = ?`;
      queryParams.push(position);
    }
    if (nationality) {
      query += ` AND p.nationality_code = ?`;
      queryParams.push(nationality.toUpperCase());
    }

    const validSorts: { [key: string]: string } = {
      goals: 'p.goals DESC',
      assists: 'p.assists DESC',
      rating: 'p.rating DESC',
      clean_sheets: 'p.clean_sheets DESC',
      matches: 'p.matches DESC',
    };
    query += ` ORDER BY ${validSorts[sort] || 'p.goals DESC'} LIMIT 100`;

    const players = db.prepare(query).all(...queryParams);
    return NextResponse.json(players);
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}
