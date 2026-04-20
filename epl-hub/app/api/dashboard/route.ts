import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = getDb();

    // Top performers by nationality (best rated active player per nation)
    const topPerformers = db.prepare(`
      SELECT p.*, c.name as club_name, c.short_name as club_short,
             n.name as nation_name, n.flag_emoji, n.code as nation_code
      FROM players p
      JOIN clubs c ON c.id = p.club_id
      JOIN nations n ON n.code = p.nationality_code
      WHERE p.is_legend = 0 AND p.rating > 0
      ORDER BY p.rating DESC
      LIMIT 10
    `).all();

    // Quick stats
    const stats = db.prepare(`
      SELECT 
        COUNT(DISTINCT nationality_code) as total_nations,
        COUNT(*) as total_players,
        SUM(goals) as total_goals,
        SUM(assists) as total_assists,
        SUM(clean_sheets) as total_clean_sheets,
        AVG(rating) as avg_rating
      FROM players
      WHERE is_legend = 0
    `).get();

    // Top scorers
    const topScorers = db.prepare(`
      SELECT p.name, p.goals, p.matches, p.position,
             n.flag_emoji, n.name as nation_name,
             c.name as club_name, c.short_name as club_short
      FROM players p
      JOIN nations n ON n.code = p.nationality_code
      JOIN clubs c ON c.id = p.club_id
      WHERE p.is_legend = 0
      ORDER BY p.goals DESC LIMIT 5
    `).all();

    // Nation leaderboard
    const nationLeaderboard = db.prepare(`
      SELECT n.code, n.name, n.flag_emoji, n.continent,
             COUNT(p.id) as player_count,
             SUM(p.goals) as total_goals,
             SUM(p.assists) as total_assists,
             AVG(p.rating) as avg_rating
      FROM nations n
      JOIN players p ON p.nationality_code = n.code
      WHERE p.is_legend = 0
      GROUP BY n.code
      ORDER BY total_goals DESC
      LIMIT 8
    `).all();

    return NextResponse.json({ topPerformers, stats, topScorers, nationLeaderboard });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}
