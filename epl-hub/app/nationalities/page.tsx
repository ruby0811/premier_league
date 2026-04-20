'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const CONTINENTS_MAP: { [key: string]: string } = {
  '전체': 'All',
  '유럽': 'Europe',
  '남미': 'South America',
  '아시아': 'Asia',
  '아프리카': 'Africa',
  '북미': 'North America'
};
const CONTINENTS_DISPLAY = ['전체', '유럽', '남미', '아시아', '아프리카', '북미'];

function NationCard({ nation }: { nation: any }) {
  return (
    <Link href={`/nationalities/${nation.code}`} style={{ textDecoration: 'none' }} id={`nation-card-${nation.code}`}>
      <div className="glass-card" style={{ padding: '24px', height: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div style={{ fontSize: '48px', lineHeight: 1 }}>{nation.flag_emoji}</div>
          <div style={{
            padding: '4px 10px',
            borderRadius: '20px',
            background: 'rgba(99,102,241,0.1)',
            border: '1px solid rgba(99,102,241,0.2)',
            fontSize: '11px',
            color: '#a5b4fc',
            fontWeight: 600,
          }}>
            {nation.continent}
          </div>
        </div>

        <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '6px', fontFamily: 'Outfit, sans-serif' }}>
          {nation.name}
        </h3>
        {nation.fifa_ranking && (
          <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '16px' }}>
            FIFA 랭킹 #{nation.fifa_ranking}
          </p>
        )}

        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '8px', marginBottom: '16px',
        }}>
          {[
            { label: '선수', val: nation.player_count || 0 },
            { label: '득점', val: Math.round(nation.total_goals || 0) },
            { label: '도움', val: Math.round(nation.total_assists || 0) },
          ].map((s, i) => (
            <div key={i} style={{
              background: 'rgba(255,255,255,0.04)',
              borderRadius: '8px',
              padding: '10px 8px',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: '18px', fontWeight: 800, fontFamily: 'Outfit, sans-serif', color: '#f8fafc' }}>{s.val}</div>
              <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '2px' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {nation.avg_rating > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ flex: 1, height: '3px', borderRadius: '2px', background: 'rgba(255,255,255,0.08)' }}>
              <div style={{
                height: '100%', borderRadius: '2px',
                width: `${((nation.avg_rating - 6) / 4) * 100}%`,
                background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
              }} />
            </div>
            <span style={{ fontSize: '12px', color: '#a5b4fc', fontWeight: 700 }}>
              평점 {Number(nation.avg_rating).toFixed(1)}
            </span>
          </div>
        )}
      </div>
    </Link>
  );
}

export default function NationalitiesPage() {
  const [nations, setNations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [continent, setContinent] = useState('전체');
  const [sort, setSort] = useState<'player_count' | 'total_goals'>('total_goals');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/nationalities')
      .then(r => r.json())
      .then(d => { setNations(d); setLoading(false); });
  }, []);

  const filtered = nations
    .filter(n => continent === '전체' || n.continent === CONTINENTS_MAP[continent])
    .filter(n => n.player_count > 0)
    .filter(n => n.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b[sort] - a[sort]);

  return (
    <div style={{ paddingTop: '64px' }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(180deg, rgba(99,102,241,0.1) 0%, transparent 100%)',
        padding: '60px 24px 48px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>
        <div className="container">
          <div className="badge badge-purple" style={{ marginBottom: '16px' }}>🌍 글로벌 국가 탐색</div>
          <h1 className="section-title" style={{ fontSize: '44px', marginBottom: '12px' }}>
            국가별 <span className="gradient-text">선수 탐색</span>
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '16px', maxWidth: '560px' }}>
            프리미어리그에서 활약하는 전 세계 선수들을 국가별로 탐색하세요.
            대륙 필터와 정렬로 원하는 국적을 빠르게 찾을 수 있습니다.
          </p>
        </div>
      </div>

      <div className="container section">
        {/* Filters */}
        <div style={{ display: 'flex', gap: '16px', marginBottom: '32px', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Search */}
          <div style={{ position: 'relative', flex: '1', minWidth: '200px', maxWidth: '300px' }}>
            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}>🔍</span>
            <input
              type="text"
              placeholder="국가 검색..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px 10px 36px',
                borderRadius: '10px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#f8fafc',
                fontSize: '14px',
                outline: 'none',
                fontFamily: 'Inter, sans-serif',
              }}
              id="nation-search"
            />
          </div>

          {/* Continent filters */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {CONTINENTS_DISPLAY.map(c => (
              <button key={c} onClick={() => setContinent(c)}
                className={`btn btn-ghost ${continent === c ? 'active' : ''}`}
                style={{ padding: '8px 14px', fontSize: '13px' }}
                id={`continent-${c.toLowerCase().replace(' ', '-')}`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Sort */}
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
            <button onClick={() => setSort('total_goals')}
              className={`btn btn-ghost ${sort === 'total_goals' ? 'active' : ''}`}
              style={{ fontSize: '12px', padding: '8px 14px' }} id="sort-goals">
              ⚽ 득점순
            </button>
            <button onClick={() => setSort('player_count')}
              className={`btn btn-ghost ${sort === 'player_count' ? 'active' : ''}`}
              style={{ fontSize: '12px', padding: '8px 14px' }} id="sort-players">
              👤 선수순
            </button>
          </div>
        </div>

        {/* Count */}
        <div style={{ marginBottom: '24px', color: '#94a3b8', fontSize: '14px' }}>
          <span style={{ color: '#a5b4fc', fontWeight: 700 }}>{filtered.length}</span>개 국가
        </div>

        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
            {filtered.map(n => <NationCard key={n.code} nation={n} />)}
          </div>
        )}
      </div>
    </div>
  );
}
