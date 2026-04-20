'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';

const RadarChart = dynamic(() => import('@/components/RadarChart'), { ssr: false });

function PositionTag({ pos }: { pos: string }) {
  const cls = pos === 'Forward' ? 'pos-fw' : pos === 'Midfielder' ? 'pos-mf' : pos === 'Defender' ? 'pos-df' : 'pos-gk';
  const short = pos === 'Forward' ? '공격수' : pos === 'Midfielder' ? '미드필더' : pos === 'Defender' ? '수비수' : '골키퍼';
  return <span className={`pos-tag ${cls}`}>{short}</span>;
}

function StatBar({ label, value, max = 100, color = '#6366f1' }: { label: string; value: number; max?: number; color?: string }) {
  return (
    <div style={{ marginBottom: '14px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
        <span style={{ fontSize: '13px', color: '#94a3b8' }}>{label}</span>
        <span style={{ fontWeight: 700, fontSize: '14px', color: '#f8fafc' }}>{value}</span>
      </div>
      <div style={{ height: '6px', borderRadius: '3px', background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
        <div style={{
          height: '100%', borderRadius: '3px',
          width: `${(value / max) * 100}%`,
          background: `linear-gradient(90deg, ${color}, ${color}cc)`,
          transition: 'width 1s ease',
        }} />
      </div>
    </div>
  );
}

export default function PlayerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    params.then(p => {
      fetch(`/api/players/${p.id}`)
        .then(r => r.json())
        .then(d => { setData(d); setLoading(false); })
        .catch(() => setLoading(false));
    });
  }, [params]);

  if (loading) return <div className="loading" style={{ minHeight: '100vh' }}><div className="spinner" /></div>;
  if (!data?.player) return (
    <div style={{ textAlign: 'center', padding: '120px 24px', color: '#94a3b8' }}>
      <div style={{ fontSize: '40px', marginBottom: '16px' }}>👤</div>
      <p>선수를 찾을 수 없습니다.</p>
      <Link href="/statistics" className="btn btn-primary" style={{ marginTop: '16px', display: 'inline-flex' }}>← 선수 목록</Link>
    </div>
  );

  const { player, comparable } = data;
  const radarData = [player.shooting, player.passing, player.dribbling, player.defending, player.physical];
  const radarLabels = ['슈팅', '패스', '드리블', '수비', '피지컬'];

  const ratingColor = player.rating >= 8.5 ? '#10b981' : player.rating >= 8 ? '#6366f1' : player.rating >= 7.5 ? '#f59e0b' : '#94a3b8';

  return (
    <div style={{ paddingTop: '64px' }}>
      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(99,102,241,0.12) 0%, rgba(139,92,246,0.06) 100%)',
        padding: '60px 24px 48px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* BG orb */}
        <div style={{
          position: 'absolute', right: '-100px', top: '-100px',
          width: '400px', height: '400px', borderRadius: '50%',
          background: `radial-gradient(circle, ${player.club_color || '#6366f1'}15, transparent 70%)`,
          pointerEvents: 'none',
        }} />

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          {/* Breadcrumb */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', alignItems: 'center', fontSize: '13px', color: '#64748b' }}>
            <Link href="/statistics" style={{ color: '#64748b', textDecoration: 'none' }}>Statistics</Link>
            <span>/</span>
            <Link href={`/nationalities/${player.nationality_code}`} style={{ color: '#64748b', textDecoration: 'none' }}>{player.nation_name}</Link>
            <span>/</span>
            <span style={{ color: '#94a3b8' }}>{player.name}</span>
          </div>

          <div style={{ display: 'flex', gap: '40px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            {/* Player avatar placeholder */}
            <div style={{
              width: '120px', height: '120px',
              borderRadius: '24px',
              background: `linear-gradient(135deg, ${player.club_color || '#6366f1'}30, rgba(255,255,255,0.05))`,
              border: `2px solid ${player.club_color || '#6366f1'}50`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '52px',
            }}>
              {player.position === 'Goalkeeper' ? '🧤' : player.position === 'Defender' ? '🛡️' : player.position === 'Midfielder' ? '⚙️' : '⚡'}
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '32px' }}>{player.flag_emoji}</span>
                <PositionTag pos={player.position} />
                <span className="badge badge-purple">{player.age}세</span>
                <span className="badge badge-blue">{player.season} 시즌</span>
              </div>

              <h1 style={{ fontSize: '44px', fontWeight: 900, fontFamily: 'Outfit, sans-serif', marginBottom: '8px', color: '#f8fafc' }}>
                {player.name}
              </h1>

              <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{
                  padding: '6px 16px',
                  borderRadius: '20px',
                  background: `${player.club_color || '#6366f1'}20`,
                  border: `1px solid ${player.club_color || '#6366f1'}40`,
                  color: player.club_color || '#a5b4fc',
                  fontWeight: 700,
                  fontSize: '14px',
                }}>
                  {player.club_name}
                </div>
                <span style={{ color: '#94a3b8', fontSize: '14px' }}>
                  {player.nation_name} · {player.continent}
                </span>
              </div>
            </div>

            {/* Rating badge */}
            <div style={{
              padding: '20px 28px',
              background: `${ratingColor}15`,
              border: `2px solid ${ratingColor}40`,
              borderRadius: '20px',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: '48px', fontWeight: 900, fontFamily: 'Outfit, sans-serif', color: ratingColor, lineHeight: 1 }}>
                {player.rating?.toFixed(1)}
              </div>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px', fontWeight: 600 }}>
                시즌 평점
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(6, 1fr)',
            gap: '16px',
            marginTop: '36px',
          }}>
            {[
              { l: '⚽ 득점', v: player.goals, color: '#6366f1' },
              { l: '🎯 도움', v: player.assists, color: '#10b981' },
              { l: '🏃 경기 수', v: player.matches, color: '#06b6d4' },
              { l: '⏱️ 출전 시간', v: `${player.minutes?.toLocaleString()}분`, color: '#8b5cf6' },
              { l: '🥅 클린시트', v: player.clean_sheets, color: '#f59e0b' },
              { l: '📅 시즌', v: player.season, color: '#94a3b8' },
            ].map((s, i) => (
              <div key={i} style={{
                textAlign: 'center',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '14px',
                padding: '18px 12px',
              }}>
                <div style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'Outfit, sans-serif', color: s.color }}>{s.v}</div>
                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '6px' }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container section">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', alignItems: 'start' }}>
          {/* Radar Chart */}
          <div className="glass-card" style={{ padding: '28px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 800, fontFamily: 'Outfit, sans-serif', marginBottom: '8px' }}>
              📡 능력치 레이더
            </h2>
            <p style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '24px' }}>
              슈팅·패스·드리블·수비·피지컬 5개 항목
            </p>
            <RadarChart
              data={radarData}
              labels={radarLabels}
              label={player.name}
              color={player.club_color || '#6366f1'}
            />
            <div style={{ marginTop: '28px' }}>
              <StatBar label="슈팅" value={player.shooting} color="#ef4444" />
              <StatBar label="패스" value={player.passing} color="#6366f1" />
              <StatBar label="드리블" value={player.dribbling} color="#10b981" />
              <StatBar label="수비" value={player.defending} color="#f59e0b" />
              <StatBar label="피지컬" value={player.physical} color="#8b5cf6" />
            </div>
          </div>

          {/* Comparable players */}
          <div>
            <div className="glass-card" style={{ padding: '28px', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 800, fontFamily: 'Outfit, sans-serif', marginBottom: '6px' }}>
                🔄 동국가 동포지션 비교
              </h2>
              <p style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '20px' }}>
                {player.flag_emoji} {player.nation_name} · {player.position}
              </p>

              {comparable.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#64748b', padding: '32px 0' }}>
                  비교할 선수가 없습니다.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {comparable.map((c: any) => (
                    <Link key={c.id} href={`/players/${c.id}`} style={{ textDecoration: 'none' }} id={`comparable-${c.id}`}>
                      <div style={{
                        display: 'flex', alignItems: 'center', gap: '14px',
                        padding: '14px 16px',
                        background: 'rgba(255,255,255,0.03)',
                        borderRadius: '12px',
                        border: '1px solid rgba(255,255,255,0.06)',
                        transition: 'all 0.2s ease',
                      }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(99,102,241,0.08)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.03)')}
                      >
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '3px' }}>{c.name}</div>
                          <div style={{ fontSize: '12px', color: '#64748b' }}>{c.club_short || c.club_name}</div>
                        </div>
                        <div style={{ marginLeft: 'auto', display: 'flex', gap: '16px', alignItems: 'center' }}>
                          {[
                            { l: '골', v: c.goals },
                            { l: '도움', v: c.assists },
                          ].map((s, i) => (
                            <div key={i} style={{ textAlign: 'center' }}>
                              <div style={{ fontWeight: 800, fontSize: '15px' }}>{s.v}</div>
                              <div style={{ fontSize: '10px', color: '#64748b' }}>{s.l}</div>
                            </div>
                          ))}
                          <div style={{
                            padding: '4px 10px', borderRadius: '8px',
                            background: 'rgba(99,102,241,0.12)',
                            fontWeight: 700, fontSize: '14px', color: '#a5b4fc',
                          }}>
                            {c.rating?.toFixed(1)}
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Back link */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <Link href={`/nationalities/${player.nationality_code}`}
                className="btn btn-ghost" style={{ flex: 1, justifyContent: 'center' }}
                id="back-to-nation"
              >
                {player.flag_emoji} {player.nation_name} 보기
              </Link>
              <Link href="/statistics"
                className="btn btn-ghost"
                style={{ flex: 1, justifyContent: 'center' }}
                id="back-to-stats"
              >
                ← 통계 목록
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
