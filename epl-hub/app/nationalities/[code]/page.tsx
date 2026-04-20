'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';

const RadarChart = dynamic(() => import('@/components/RadarChart'), { ssr: false });
const BarChart = dynamic(() => import('@/components/BarChart'), { ssr: false });

function PositionTag({ pos }: { pos: string }) {
  const cls = pos === 'Forward' ? 'pos-fw' : pos === 'Midfielder' ? 'pos-mf' : pos === 'Defender' ? 'pos-df' : 'pos-gk';
  const short = pos === 'Forward' ? '공격수' : pos === 'Midfielder' ? '미드필더' : pos === 'Defender' ? '수비수' : '골키퍼';
  return <span className={`pos-tag ${cls}`}>{short}</span>;
}

function PlayerCard({ player }: { player: any }) {
  return (
    <Link href={`/players/${player.id}`} style={{ textDecoration: 'none' }} id={`player-card-${player.id}`}>
      <div className="glass-card" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '4px' }}>{player.name}</div>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <PositionTag pos={player.position} />
              <span style={{
                display: 'inline-block',
                padding: '2px 8px',
                borderRadius: '6px',
                fontSize: '11px',
                color: '#94a3b8',
                background: 'rgba(255,255,255,0.04)',
              }}>{player.club_short || player.club_name}</span>
            </div>
          </div>
          <div style={{
            width: '40px', height: '40px',
            borderRadius: '10px',
            background: `${player.club_color || '#6366f1'}20`,
            border: `1px solid ${player.club_color || '#6366f1'}40`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '14px', fontWeight: 800, color: player.club_color || '#a5b4fc',
            fontFamily: 'Outfit, sans-serif',
          }}>
            {player.rating?.toFixed(1)}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
          {[
            { l: '⚽', v: player.goals, label: '득점' },
            { l: '🎯', v: player.assists, label: '도움' },
            { l: '🏃', v: player.matches, label: '경기' },
          ].map((s, i) => (
            <div key={i} style={{ textAlign: 'center', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', padding: '8px 4px' }}>
              <div style={{ fontSize: '16px', fontWeight: 800, fontFamily: 'Outfit, sans-serif' }}>{s.v}</div>
              <div style={{ fontSize: '10px', color: '#64748b' }}>{s.l} {s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </Link>
  );
}

function LegendCard({ legend }: { legend: any }) {
  return (
    <div className="glass-card" style={{ padding: '20px', borderColor: 'rgba(245,158,11,0.2)' }}>
      <div className="badge badge-gold" style={{ marginBottom: '12px', fontSize: '11px' }}>
        🏆 전설 · {legend.legend_era}
      </div>
      <div style={{ fontWeight: 800, fontSize: '17px', marginBottom: '4px', fontFamily: 'Outfit, sans-serif' }}>{legend.name}</div>
      <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '14px' }}>
        {legend.position === 'Forward' ? '공격수' : legend.position === 'Midfielder' ? '미드필더' : legend.position === 'Defender' ? '수비수' : '골키퍼'}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
        {[
          { l: '득점', v: legend.goals },
          { l: '도움', v: legend.assists },
          { l: '경기', v: legend.matches },
        ].map((s, i) => (
          <div key={i} style={{ textAlign: 'center', background: 'rgba(245,158,11,0.06)', borderRadius: '8px', padding: '10px 6px', border: '1px solid rgba(245,158,11,0.1)' }}>
            <div style={{ fontSize: '18px', fontWeight: 800, fontFamily: 'Outfit, sans-serif', color: '#fcd34d' }}>{s.v}</div>
            <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '2px' }}>{s.l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function NationalityDetailPage({ params }: { params: Promise<{ code: string }> }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState('');
  const [posFilter, setPosFilter] = useState('All');
  const [tab, setTab] = useState<'players' | 'legends'>('players');

  useEffect(() => {
    params.then(p => {
      const c = p.code.toUpperCase();
      setCode(c);
      fetch(`/api/nationalities/${c}`)
        .then(r => r.json())
        .then(d => { setData(d); setLoading(false); })
        .catch(() => setLoading(false));
    });
  }, [params]);

  if (loading) return <div className="loading" style={{ minHeight: '100vh' }}><div className="spinner" /></div>;
  if (!data?.nation) return (
    <div style={{ textAlign: 'center', padding: '120px 24px', color: '#94a3b8' }}>
      <div style={{ fontSize: '40px', marginBottom: '16px' }}>🌍</div>
      <p>국가를 찾을 수 없습니다.</p>
      <Link href="/nationalities" className="btn btn-primary" style={{ marginTop: '16px', display: 'inline-flex' }}>← 돌아가기</Link>
    </div>
  );

  const { nation, players, legends } = data;
  const positions = ['전체', '공격수', '미드필더', '수비수', '골키퍼'];
  const posMap: { [key: string]: string } = {
    '전체': 'All',
    '공격수': 'Forward',
    '미드필더': 'Midfielder',
    '수비수': 'Defender',
    '골키퍼': 'Goalkeeper'
  };
  const filteredPlayers = posFilter === '전체' ? players : players.filter((p: any) => p.position === posMap[posFilter]);

  // Radar chart data: avg of all players
  const avgStats = players.length > 0 ? {
    shooting: Math.round(players.reduce((s: number, p: any) => s + p.shooting, 0) / players.length),
    passing: Math.round(players.reduce((s: number, p: any) => s + p.passing, 0) / players.length),
    dribbling: Math.round(players.reduce((s: number, p: any) => s + p.dribbling, 0) / players.length),
    defending: Math.round(players.reduce((s: number, p: any) => s + p.defending, 0) / players.length),
    physical: Math.round(players.reduce((s: number, p: any) => s + p.physical, 0) / players.length),
  } : null;

  return (
    <div style={{ paddingTop: '64px' }}>
      {/* Hero */}
      <div style={{
        background: 'linear-gradient(180deg, rgba(99,102,241,0.08) 0%, transparent 100%)',
        padding: '60px 24px 48px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>
        <div className="container">
          <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
            <Link href="/nationalities" style={{ color: '#64748b', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              ← Nationalities
            </Link>
            <span style={{ color: '#334155' }}>/</span>
            <span style={{ color: '#94a3b8', fontSize: '13px' }}>{nation.name}</span>
          </div>

          <div style={{ display: 'flex', gap: '32px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ fontSize: '80px', lineHeight: 1 }}>{nation.flag_emoji}</div>
            <div>
              <h1 style={{ fontSize: '48px', fontWeight: 900, fontFamily: 'Outfit, sans-serif', marginBottom: '8px' }}>
                {nation.name}
              </h1>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <span className="badge badge-purple">{nation.continent}</span>
                {nation.fifa_ranking && <span className="badge badge-gold">FIFA #{nation.fifa_ranking}</span>}
                <span className="badge badge-green">{nation.player_count}명 활약 중</span>
              </div>
            </div>

            {/* Key stats */}
            <div style={{
              marginLeft: 'auto',
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '20px',
            }}>
              {[
                { label: '선수 수', val: nation.player_count },
                { label: '총 득점', val: Math.round(nation.total_goals || 0) },
                { label: '총 도움', val: Math.round(nation.total_assists || 0) },
                { label: '클린시트', val: Math.round(nation.total_clean_sheets || 0) },
              ].map((s, i) => (
                <div key={i} style={{
                  textAlign: 'center',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '12px',
                  padding: '16px 12px',
                }}>
                  <div style={{ fontSize: '28px', fontWeight: 800, fontFamily: 'Outfit, sans-serif', color: '#f8fafc' }}>{s.val}</div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="container section">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '40px', alignItems: 'start' }}>
          {/* Main content */}
          <div>
            {/* Tabs */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '28px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px' }}>
              <button onClick={() => setTab('players')}
                className={`btn btn-ghost ${tab === 'players' ? 'active' : ''}`}
                id="tab-players">
                👤 현재 선수 ({players.length})
              </button>
              <button onClick={() => setTab('legends')}
                className={`btn btn-ghost ${tab === 'legends' ? 'active' : ''}`}
                id="tab-legends">
                🏆 레전드 ({legends.length})
              </button>
            </div>

            {tab === 'players' && (
              <>
                {/* Position filter */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
                  {positions.map(p => (
                    <button key={p} onClick={() => setPosFilter(p)}
                      className={`btn btn-ghost ${posFilter === p ? 'active' : ''}`}
                      style={{ fontSize: '12px', padding: '6px 12px' }}
                      id={`pos-filter-${p.toLowerCase()}`}>
                      {p}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
                  {filteredPlayers.map((p: any) => <PlayerCard key={p.id} player={p} />)}
                </div>
                {filteredPlayers.length === 0 && (
                  <div style={{ textAlign: 'center', color: '#64748b', padding: '40px' }}>해당 포지션 선수가 없습니다.</div>
                )}
              </>
            )}

            {tab === 'legends' && (
              <>
                {legends.length === 0
                  ? <div style={{ textAlign: 'center', color: '#64748b', padding: '40px' }}>등록된 레전드가 없습니다.</div>
                  : <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(236px, 1fr))', gap: '16px' }}>
                    {legends.map((l: any) => <LegendCard key={l.id} legend={l} />)}
                  </div>
                }
              </>
            )}
          </div>

          {/* Sidebar: radar chart */}
          <div style={{ position: 'sticky', top: '84px' }}>
            {avgStats && (
              <div className="glass-card" style={{ padding: '24px', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '20px', fontFamily: 'Outfit, sans-serif' }}>
                  📊 국가 평균 능력치
                </h3>
                <RadarChart
                  data={[avgStats.shooting, avgStats.passing, avgStats.dribbling, avgStats.defending, avgStats.physical]}
                  labels={['슈팅', '패스', '드리블', '수비', '피지컬']}
                  label={nation.name}
                  color="#6366f1"
                />
              </div>
            )}

            {/* Top scorer in this nation */}
            {players.length > 0 && (
              <div className="glass-card" style={{ padding: '24px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '16px', color: '#94a3b8' }}>
                  ⭐ 최고 선수
                </h3>
                <div style={{ fontWeight: 800, fontSize: '18px', marginBottom: '4px', fontFamily: 'Outfit, sans-serif' }}>
                  {players[0].name}
                </div>
                <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '16px' }}>
                  {players[0].club_name} · <PositionTag pos={players[0].position} />
                </div>
                <div style={{
                  display: 'grid', gridTemplateColumns: '1fr 1fr',
                  gap: '10px',
                }}>
                  {[
                    { l: '득점', v: players[0].goals, icon: '⚽' },
                    { l: '도움', v: players[0].assists, icon: '🎯' },
                    { l: '평점', v: players[0].rating?.toFixed(1), icon: '⭐' },
                    { l: '경기', v: players[0].matches, icon: '🏃' },
                  ].map((s, i) => (
                    <div key={i} style={{
                      background: 'rgba(255,255,255,0.04)',
                      borderRadius: '10px', padding: '12px',
                      textAlign: 'center',
                    }}>
                      <div style={{ fontSize: '18px', marginBottom: '4px' }}>{s.icon}</div>
                      <div style={{ fontWeight: 800, fontSize: '16px', fontFamily: 'Outfit, sans-serif' }}>{s.v}</div>
                      <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>{s.l}</div>
                    </div>
                  ))}
                </div>
                <Link href={`/players/${players[0].id}`}
                  className="btn btn-primary"
                  style={{ width: '100%', marginTop: '16px', justifyContent: 'center', fontSize: '13px' }}
                  id={`view-top-player-${players[0].id}`}>
                  선수 상세 보기 →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
