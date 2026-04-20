'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';

const BarChartComponent = dynamic(() => import('@/components/BarChart'), { ssr: false });

function PositionTag({ pos }: { pos: string }) {
  const cls = pos === 'Forward' ? 'pos-fw' : pos === 'Midfielder' ? 'pos-mf' : pos === 'Defender' ? 'pos-df' : 'pos-gk';
  const short = pos === 'Forward' ? '공격수' : pos === 'Midfielder' ? '미드필더' : pos === 'Defender' ? '수비수' : '골키퍼';
  return <span className={`pos-tag ${cls}`}>{short}</span>;
}

export default function StatisticsPage() {
  const [players, setPlayers] = useState<any[]>([]);
  const [nations, setNations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('goals');
  const [posFilter, setPosFilter] = useState('All');
  const [view, setView] = useState<'players' | 'nations'>('nations');

  useEffect(() => {
    Promise.all([
      fetch(`/api/players?sort=${sortBy}`).then(r => r.json()),
      fetch('/api/nationalities').then(r => r.json()),
    ]).then(([p, n]) => {
      setPlayers(p);
      setNations(n.filter((x: any) => x.player_count > 0));
      setLoading(false);
    });
  }, [sortBy]);

  const posMap: { [key: string]: string } = {
    '전체': 'All',
    '공격수': 'Forward',
    '미드필더': 'Midfielder',
    '수비수': 'Defender',
    '골키퍼': 'Goalkeeper'
  };
  const filteredPlayers = posFilter === '전체' ? players : players.filter(p => p.position === posMap[posFilter]);

  const sortedNations = [...nations].sort((a, b) => {
    if (sortBy === 'goals') return b.total_goals - a.total_goals;
    if (sortBy === 'assists') return b.total_assists - a.total_assists;
    return b.avg_rating - a.avg_rating;
  });

  const chartLabels = sortedNations.slice(0, 12).map(n => `${n.flag_emoji} ${n.name}`);
  const chartData = sortedNations.slice(0, 12).map(n =>
    sortBy === 'goals' ? n.total_goals : sortBy === 'assists' ? n.total_assists : n.avg_rating
  );

  const statOptions = [
    { key: 'goals', label: '⚽ 득점', color: '#6366f1' },
    { key: 'assists', label: '🎯 도움', color: '#10b981' },
    { key: 'rating', label: '⭐ 평점', color: '#f59e0b' },
    { key: 'clean_sheets', label: '🥅 클린시트', color: '#06b6d4' },
    { key: 'matches', label: '🏃 출전', color: '#8b5cf6' },
  ];
  const currentStat = statOptions.find(s => s.key === sortBy) || statOptions[0];

  return (
    <div style={{ paddingTop: '64px' }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(180deg, rgba(16,185,129,0.08) 0%, transparent 100%)',
        padding: '60px 24px 48px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>
        <div className="container">
          <div className="badge badge-green" style={{ marginBottom: '16px' }}>📊 Statistics</div>
          <h1 className="section-title" style={{ fontSize: '44px', marginBottom: '12px' }}>
            통계 <span className="gradient-text">랭킹</span>
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '16px', maxWidth: '560px' }}>
            국가별·선수별 성적을 비교하고 효율을 분석하세요.
          </p>
        </div>
      </div>

      <div className="container section">
        {/* Stat selector */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '32px', flexWrap: 'wrap' }}>
          {statOptions.map(opt => (
            <button key={opt.key} onClick={() => setSortBy(opt.key)}
              style={{
                padding: '10px 20px',
                borderRadius: '10px',
                border: `1px solid ${sortBy === opt.key ? opt.color + '50' : 'rgba(255,255,255,0.08)'}`,
                background: sortBy === opt.key ? `${opt.color}15` : 'rgba(255,255,255,0.03)',
                color: sortBy === opt.key ? opt.color : '#94a3b8',
                fontWeight: sortBy === opt.key ? 700 : 500,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                fontFamily: 'Inter, sans-serif',
              }}
              id={`stat-${opt.key}`}
            >{opt.label}</button>
          ))}
        </div>

        {/* View toggle */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '28px' }}>
          <button onClick={() => setView('nations')} className={`btn btn-ghost ${view === 'nations' ? 'active' : ''}`} id="view-nations">🌍 국가별</button>
          <button onClick={() => setView('players')} className={`btn btn-ghost ${view === 'players' ? 'active' : ''}`} id="view-players">👤 선수별</button>
        </div>

        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : view === 'nations' ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', alignItems: 'start' }}>
            {/* Chart */}
            <div className="glass-card" style={{ padding: '28px' }}>
              <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '24px', fontFamily: 'Outfit, sans-serif' }}>
                국가별 {currentStat.label} 차트
              </h3>
              <BarChartComponent
                labels={chartLabels}
                data={chartData}
                label={currentStat.label}
                color={currentStat.color}
              />
            </div>

            {/* Table */}
            <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
              <div style={{ padding: '22px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <h3 style={{ fontSize: '17px', fontWeight: 700, fontFamily: 'Outfit, sans-serif' }}>국가 랭킹</h3>
              </div>
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: '40px' }}>#</th>
                    <th>국가</th>
                    <th>선수</th>
                    <th>{currentStat.label}</th>
                    <th>평점</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedNations.map((n, i) => (
                    <tr key={n.code}>
                      <td style={{ color: i < 3 ? '#f59e0b' : '#94a3b8', fontWeight: 700 }}>{i + 1}</td>
                      <td>
                        <Link href={`/nationalities/${n.code}`} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px', color: '#f8fafc' }} id={`stats-nation-${n.code}`}>
                          <span style={{ fontSize: '18px' }}>{n.flag_emoji}</span>
                          <span>{n.name}</span>
                        </Link>
                      </td>
                      <td>{n.player_count}명</td>
                      <td style={{ fontWeight: 700, color: currentStat.color }}>
                        {sortBy === 'goals' ? n.total_goals : sortBy === 'assists' ? n.total_assists : Number(n.avg_rating).toFixed(2)}
                      </td>
                      <td style={{ color: '#a5b4fc' }}>{Number(n.avg_rating).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <>
            {/* Position filter */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
              {['전체', '공격수', '미드필더', '수비수', '골키퍼'].map(p => (
                <button key={p} onClick={() => setPosFilter(p)}
                  className={`btn btn-ghost ${posFilter === p ? 'active' : ''}`}
                  style={{ fontSize: '12px', padding: '6px 12px' }}
                  id={`pos-${p.toLowerCase()}`}>
                  {p}
                </button>
              ))}
            </div>
            <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: '40px' }}>#</th>
                    <th>선수</th>
                    <th>국가</th>
                    <th>클럽</th>
                    <th>포지션</th>
                    <th>⚽ 골</th>
                    <th>🎯 도움</th>
                    <th>🏃 경기</th>
                    <th>⭐ 평점</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPlayers.slice(0, 50).map((p, i) => (
                    <tr key={p.id}>
                      <td style={{ color: i < 3 ? '#f59e0b' : '#94a3b8', fontWeight: 700 }}>{i + 1}</td>
                      <td>
                        <Link href={`/players/${p.id}`} style={{ textDecoration: 'none', color: '#f8fafc', fontWeight: 600 }} id={`stats-player-${p.id}`}>
                          {p.name}
                        </Link>
                      </td>
                      <td>
                        <span style={{ fontSize: '16px' }}>{p.flag_emoji}</span>{' '}
                        <span style={{ color: '#94a3b8', fontSize: '12px' }}>{p.nation_name}</span>
                      </td>
                      <td style={{ color: '#94a3b8', fontSize: '13px' }}>{p.club_short}</td>
                      <td><PositionTag pos={p.position} /></td>
                      <td style={{ fontWeight: 700 }}>{p.goals}</td>
                      <td style={{ color: '#10b981' }}>{p.assists}</td>
                      <td style={{ color: '#94a3b8' }}>{p.matches}</td>
                      <td>
                        <span style={{
                          fontWeight: 700,
                          color: p.rating >= 8.5 ? '#10b981' : p.rating >= 8 ? '#6366f1' : p.rating >= 7.5 ? '#f59e0b' : '#94a3b8',
                        }}>
                          {p.rating?.toFixed(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
