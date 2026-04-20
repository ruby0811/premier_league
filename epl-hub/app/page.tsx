'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';

interface DashboardData {
  topPerformers: any[];
  stats: any;
  topScorers: any[];
  nationLeaderboard: any[];
}

function AnimatedCounter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        let start = 0;
        const end = value;
        const duration = 1800;
        const step = end / (duration / 16);
        const timer = setInterval(() => {
          start += step;
          if (start >= end) { setCount(end); clearInterval(timer); }
          else setCount(Math.floor(start));
        }, 16);
        observer.disconnect();
      }
    });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [value]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

function PositionTag({ pos }: { pos: string }) {
  const cls = pos === 'Forward' ? 'pos-fw' : pos === 'Midfielder' ? 'pos-mf' : pos === 'Defender' ? 'pos-df' : 'pos-gk';
  const short = pos === 'Forward' ? '공격수' : pos === 'Midfielder' ? '미드필더' : pos === 'Defender' ? '수비수' : '골키퍼';
  return <span className={`pos-tag ${cls}`}>{short}</span>;
}

function RatingBar({ value }: { value: number }) {
  const color = value >= 8.5 ? '#10b981' : value >= 8 ? '#6366f1' : value >= 7.5 ? '#f59e0b' : '#94a3b8';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <div style={{ flex: 1, height: '4px', borderRadius: '2px', background: 'rgba(255,255,255,0.1)' }}>
        <div style={{ width: `${((value - 6) / 4) * 100}%`, height: '100%', borderRadius: '2px', background: color, transition: 'width 1s ease' }} />
      </div>
      <span style={{ color, fontWeight: 700, fontSize: '14px', minWidth: '32px' }}>{value.toFixed(1)}</span>
    </div>
  );
}

export default function HomePage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [sliderIdx, setSliderIdx] = useState(0);
  const [continentFilter, setContinentFilter] = useState('All');

  useEffect(() => {
    fetch('/api/dashboard')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!data?.topPerformers?.length) return;
    const t = setInterval(() => setSliderIdx(i => (i + 1) % data.topPerformers.length), 3500);
    return () => clearInterval(t);
  }, [data]);

  if (loading) return (
    <div className="loading" style={{ minHeight: '100vh' }}>
      <div className="spinner" />
    </div>
  );
  if (!data) return <div style={{ textAlign: 'center', padding: '100px', color: '#94a3b8' }}>데이터를 불러올 수 없습니다.</div>;

  const continents = ['전체', 'Europe', 'South America', 'Asia', 'Africa'];
  const continentMap: { [key: string]: string } = {
    '전체': 'All',
    '유럽': 'Europe',
    '남미': 'South America',
    '아시아': 'Asia',
    '아프리카': 'Africa'
  };
  const displayContinents = ['전체', '유럽', '남미', '아시아', '아프리카'];
  const filteredLeaderboard = continentFilter === '전체'
    ? data.nationLeaderboard
    : data.nationLeaderboard.filter((n: any) => n.continent === continentMap[continentFilter]);

  const currentPlayer = data.topPerformers[sliderIdx];

  return (
    <div style={{ paddingTop: '64px' }}>
      {/* ── HERO ── */}
      <section style={{
        position: 'relative',
        minHeight: '680px',
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #0a0e1a 0%, #1a0e2e 50%, #0a1628 100%)',
      }}>
        {/* Animated orbs */}
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
          {[
            { size: 400, x: -100, y: -100, color: 'rgba(99,102,241,0.15)' },
            { size: 300, x: '60%', y: '20%', color: 'rgba(139,92,246,0.12)' },
            { size: 250, x: '30%', y: '60%', color: 'rgba(6,182,212,0.08)' },
          ].map((orb, i) => (
            <div key={i} style={{
              position: 'absolute',
              width: orb.size, height: orb.size,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${orb.color}, transparent 70%)`,
              left: orb.x, top: orb.y,
              animation: `float ${4 + i}s ease-in-out infinite`,
            }} />
          ))}
        </div>

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '64px', alignItems: 'center' }}>
            {/* Left: text */}
            <div className="animate-fade-in">
              <div className="badge badge-purple" style={{ marginBottom: '20px' }}>
                ⚽ 2024-25 Premier League Season
              </div>
              <h1 style={{ fontSize: '56px', fontWeight: 900, lineHeight: 1.1, marginBottom: '20px', fontFamily: 'Outfit, sans-serif' }}>
                <span style={{ color: '#f8fafc' }}>EPL </span>
                <span className="gradient-text">Nations</span>
                <br />
                <span style={{ color: '#f8fafc' }}>Hub</span>
              </h1>
              <p style={{ fontSize: '18px', color: '#94a3b8', lineHeight: 1.7, marginBottom: '36px', maxWidth: '480px' }}>
                어떤 나라가 프리미어리그를 지배하고 있는가? —
                전 세계 선수들의 성적을 국가별로 분석합니다.
              </p>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <Link href="/nationalities" className="btn btn-primary" id="explore-nations-btn">
                  🌍 국가별 탐색
                </Link>
                <Link href="/statistics" className="btn btn-ghost" id="view-stats-btn">
                  📊 통계 랭킹
                </Link>
              </div>

              {/* Quick stats row */}
              {data.stats && (
                <div style={{ display: 'flex', gap: '32px', marginTop: '48px', paddingTop: '32px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                  {[
                    { label: '참가 국가', val: data.stats.total_nations, suffix: '' },
                    { label: '총 선수', val: data.stats.total_players, suffix: '명' },
                    { label: '시즌 득점', val: data.stats.total_goals, suffix: '골' },
                  ].map((s, i) => (
                    <div key={i}>
                      <div className="stat-number" style={{ fontSize: '32px' }}>
                        <AnimatedCounter value={s.val} suffix={s.suffix} />
                      </div>
                      <div className="stat-label">{s.label}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right: player slider card */}
            {currentPlayer && (
              <div key={sliderIdx} style={{ animation: 'fadeInUp 0.5s ease-out' }}>
                <div style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '20px',
                  padding: '32px',
                  backdropFilter: 'blur(20px)',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.4), 0 0 40px rgba(99,102,241,0.15)',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                    <div className="badge badge-purple">⭐ 최고 활약 선수</div>
                    <div style={{ fontSize: '28px' }}>{currentPlayer.flag_emoji}</div>
                  </div>

                  <div style={{ marginBottom: '20px' }}>
                    <div style={{ fontSize: '26px', fontWeight: 800, fontFamily: 'Outfit, sans-serif', color: '#f8fafc', marginBottom: '6px' }}>
                      {currentPlayer.name}
                    </div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <PositionTag pos={currentPlayer.position} />
                      <span style={{ color: '#94a3b8', fontSize: '13px' }}>{currentPlayer.club_name}</span>
                      <span style={{ color: '#475569' }}>•</span>
                      <span style={{ color: '#94a3b8', fontSize: '13px' }}>{currentPlayer.nation_name}</span>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' }}>
                    {[
                      { label: '⚽ 득점', val: currentPlayer.goals },
                      { label: '🎯 도움', val: currentPlayer.assists },
                      { label: '🏃 경기 수', val: currentPlayer.matches },
                    ].map((s, i) => (
                      <div key={i} style={{
                        background: 'rgba(99,102,241,0.08)',
                        borderRadius: '12px',
                        padding: '14px',
                        textAlign: 'center',
                        border: '1px solid rgba(99,102,241,0.15)',
                      }}>
                        <div style={{ fontSize: '22px', fontWeight: 800, color: '#f8fafc', fontFamily: 'Outfit, sans-serif' }}>{s.val}</div>
                        <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>{s.label}</div>
                      </div>
                    ))}
                  </div>

                  <div style={{ marginBottom: '20px' }}>
                    <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '8px', fontWeight: 600 }}>시즌 평점</div>
                    <RatingBar value={currentPlayer.rating} />
                  </div>

                  <Link href={`/nationalities/${currentPlayer.nation_code}`}
                    style={{
                      display: 'block',
                      textAlign: 'center',
                      padding: '10px',
                      borderRadius: '10px',
                      background: 'rgba(99,102,241,0.1)',
                      border: '1px solid rgba(99,102,241,0.25)',
                      color: '#a5b4fc',
                      fontSize: '13px',
                      fontWeight: 600,
                      transition: 'all 0.2s ease',
                    }}
                    id={`view-nation-${currentPlayer.nation_code}`}
                  >
                    {currentPlayer.flag_emoji} {currentPlayer.nation_name} 선수 전체 보기 →
                  </Link>

                  {/* slider dots */}
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginTop: '20px' }}>
                    {data.topPerformers.map((_: any, i: number) => (
                      <div key={i} onClick={() => setSliderIdx(i)} style={{
                        width: i === sliderIdx ? '20px' : '6px',
                        height: '6px',
                        borderRadius: '3px',
                        background: i === sliderIdx ? '#6366f1' : 'rgba(255,255,255,0.2)',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                      }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── TOP SCORERS ── */}
      <section className="section">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', alignItems: 'start' }}>
            {/* Top Scorers */}
            <div>
              <div className="section-header" style={{ marginBottom: '24px' }}>
                <div className="badge badge-gold" style={{ marginBottom: '12px' }}>🏆 시즌 리더</div>
                <h2 className="section-title" style={{ fontSize: '28px' }}>시즌 득점 TOP 5</h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {data.topScorers.map((p: any, i: number) => (
                  <div key={i} className="glass-card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{
                      width: '36px', height: '36px',
                      borderRadius: '10px',
                      background: i === 0 ? 'linear-gradient(135deg, #f59e0b, #f97316)' :
                        i === 1 ? 'linear-gradient(135deg, #94a3b8, #64748b)' :
                          i === 2 ? 'linear-gradient(135deg, #92400e, #78350f)' : 'rgba(255,255,255,0.08)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 800, fontSize: '14px', color: 'white', fontFamily: 'Outfit, sans-serif',
                    }}>
                      {i + 1}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '2px' }}>{p.name}</div>
                      <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                        {p.flag_emoji} {p.nation_name} · {p.club_short}
                      </div>
                    </div>
                    <PositionTag pos={p.position} />
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '22px', fontWeight: 800, fontFamily: 'Outfit, sans-serif', color: '#f8fafc' }}>{p.goals}</div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>득점</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Nation Leaderboard */}
            <div>
              <div className="section-header" style={{ marginBottom: '24px' }}>
                <div className="badge badge-blue" style={{ marginBottom: '12px' }}>🌍 국가 랭킹</div>
                <h2 className="section-title" style={{ fontSize: '28px' }}>국가별 득점 순위</h2>
              </div>
              {/* Continent filter */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
                {displayContinents.map(c => (
                  <button key={c} onClick={() => setContinentFilter(c)}
                    className={`btn btn-ghost ${continentFilter === c ? 'active' : ''}`}
                    style={{ padding: '6px 14px', fontSize: '12px' }}
                    id={`filter-${c.toLowerCase().replace(' ', '-')}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {filteredLeaderboard.map((n: any, i: number) => (
                  <Link key={n.code} href={`/nationalities/${n.code}`}
                    style={{ textDecoration: 'none' }}
                    id={`nation-rank-${n.code}`}>
                    <div className="glass-card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div style={{ fontSize: '24px', minWidth: '32px', textAlign: 'center' }}>{n.flag_emoji}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: '14px' }}>{n.name}</div>
                        <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
                          선수 {n.player_count}명 · 도움 {n.total_assists}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 800, fontSize: '18px', fontFamily: 'Outfit, sans-serif', color: '#f8fafc' }}>{n.total_goals}</div>
                        <div style={{ fontSize: '10px', color: '#94a3b8' }}>득점</div>
                      </div>
                      <div style={{
                        width: '60px', height: '4px', borderRadius: '2px',
                        background: 'rgba(255,255,255,0.05)',
                        overflow: 'hidden',
                      }}>
                        <div style={{
                          height: '100%', borderRadius: '2px',
                          background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
                          width: `${Math.min((n.total_goals / (data.nationLeaderboard[0]?.total_goals || 1)) * 100, 100)}%`,
                        }} />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── QUICK LINKS ── */}
      <section style={{ padding: '0 0 80px' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
            {[
              {
                href: '/nationalities', icon: '🌍', title: '국가별 탐색',
                desc: '전 세계 선수들의 프리미어리그 활약상을 대륙별로 탐색하세요.',
                badge: '28개 국가', color: '#6366f1',
              },
              {
                href: '/statistics', icon: '📊', title: '통계 데이터',
                desc: '득점, 도움, 클린시트 국가별 합산 순위와 효율 분석.',
                badge: '리더보드', color: '#10b981',
              },
              {
                href: '/clubs', icon: '🏟️', title: '구단 분석',
                desc: '각 구단의 국적 다양성과 스쿼드 구성을 시각화합니다.',
                badge: '20개 구단', color: '#f59e0b',
              },
            ].map(card => (
              <Link key={card.href} href={card.href} style={{ textDecoration: 'none' }} id={`quick-link-${card.title.toLowerCase()}`}>
                <div className="glass-card" style={{ padding: '32px', height: '100%' }}>
                  <div style={{
                    width: '56px', height: '56px',
                    borderRadius: '16px',
                    background: `${card.color}20`,
                    border: `1px solid ${card.color}30`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '26px', marginBottom: '20px',
                  }}>
                    {card.icon}
                  </div>
                  <div className="badge badge-purple" style={{ marginBottom: '12px', fontSize: '11px' }}>{card.badge}</div>
                  <h3 style={{ fontSize: '22px', fontWeight: 800, marginBottom: '10px', fontFamily: 'Outfit, sans-serif' }}>{card.title}</h3>
                  <p style={{ fontSize: '14px', color: '#94a3b8', lineHeight: 1.6 }}>{card.desc}</p>
                  <div style={{
                    marginTop: '20px', color: card.color,
                    fontSize: '13px', fontWeight: 600,
                    display: 'flex', alignItems: 'center', gap: '6px',
                  }}>
                    탐색하기 <span>→</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
