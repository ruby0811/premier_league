'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

const DonutChart = dynamic(() => import('@/components/DonutChart'), { ssr: false });

const NATIONAL_CONNECTIONS = [
  { club: '맨체스터 시티', country: '벨기에', emoji: '🇧🇪', note: '케빈 드 브라위너의 레거시, 2015년부터 벨기에 핵심 미드필더 공급' },
  { club: '아스널', country: '프랑스', emoji: '🇫🇷', note: '아르센 벵거 감독 시절부터 프랑스 선수들의 성적지. Henry, Pires, Vieira' },
  { club: '리버풀', country: '브라질', emoji: '🇧🇷', note: '알리송, 파비뉴 등 브라질 수비 라인의 핵심 공급처' },
  { club: '토트넘', country: '대한민국', emoji: '🇰🇷', note: '손흥민이 세운 아시아 선수 최다 득점 레코드의 현장' },
  { club: '첼시', country: '프랑스', emoji: '🇫🇷', note: '드록바, 앙리 등 수많은 프랑스-아프리카 스타 배출' },
  { club: '맨유', country: '포르투갈', emoji: '🇵🇹', note: '호날두, 나니, 페르난데스 등 포르투갈 클러스터의 성지' },
];

export default function ClubsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedClub, setSelectedClub] = useState<any>(null);

  useEffect(() => {
    fetch('/api/clubs')
      .then(r => r.json())
      .then(d => {
        setData(d);
        if (d.clubs?.[0]) setSelectedClub(d.clubs[0]);
        setLoading(false);
      });
  }, []);

  const getClubNationalities = (clubId: number) => {
    if (!data?.nationalityBreakdown) return [];
    return data.nationalityBreakdown.filter((n: any) => n.club_id === clubId);
  };

  const selectedNat = selectedClub ? getClubNationalities(selectedClub.id) : [];
  const donutLabels = selectedNat.slice(0, 8).map((n: any) => `${n.flag_emoji} ${n.nation_name}`);
  const donutData = selectedNat.slice(0, 8).map((n: any) => n.player_count);
  const donutColors = [
    '#6366f1', '#8b5cf6', '#06b6d4', '#10b981',
    '#f59e0b', '#ef4444', '#ec4899', '#14b8a6'
  ];

  return (
    <div style={{ paddingTop: '64px' }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(180deg, rgba(245,158,11,0.08) 0%, transparent 100%)',
        padding: '60px 24px 48px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>
        <div className="container">
          <div className="badge badge-gold" style={{ marginBottom: '16px' }}>🏟️ 구단별 분석</div>
          <h1 className="section-title" style={{ fontSize: '44px', marginBottom: '12px' }}>
            구단별 <span className="gradient-text">분석</span>
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '16px', maxWidth: '560px' }}>
            각 EPL 구단의 국적 다양성과 스쿼드 구성을 시각화합니다.
            어떤 나라의 선수가 어느 클럽을 장악하고 있을까요?
          </p>
        </div>
      </div>

      <div className="container section">
        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : (
          <>
            {/* Squad Diversity Section */}
            <div style={{ marginBottom: '60px' }}>
              <div className="section-header">
                <h2 className="section-title" style={{ fontSize: '28px' }}>🌐 스쿼드 다양성</h2>
                <p className="section-subtitle">구단별 보유 국적 수와 선수分布를 확인하세요.</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
                {/* Club list */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '520px', overflowY: 'auto' }}>
                  {data.clubs.map((club: any) => (
                    <div key={club.id}
                      onClick={() => setSelectedClub(club)}
                      style={{
                        padding: '16px 20px',
                        borderRadius: '12px',
                        background: selectedClub?.id === club.id ? 'rgba(99,102,241,0.12)' : 'rgba(255,255,255,0.03)',
                        border: `1px solid ${selectedClub?.id === club.id ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.08)'}`,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '16px',
                      }}
                      id={`club-${club.id}`}
                    >
                      <div style={{
                        width: '40px', height: '40px',
                        borderRadius: '10px',
                        background: `${club.color || '#6366f1'}20`,
                        border: `2px solid ${club.color || '#6366f1'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '12px', fontWeight: 800, color: club.color || '#a5b4fc',
                        fontFamily: 'Outfit, sans-serif',
                      }}>
                        {club.short_name}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '14px' }}>{club.name}</div>
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                          {club.city} · 창립 {club.founded}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 800, fontSize: '16px', color: '#a5b4fc', fontFamily: 'Outfit, sans-serif' }}>{club.nationality_count}</div>
                        <div style={{ fontSize: '10px', color: '#64748b' }}>국적</div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Donut chart for selected club */}
                {selectedClub && (
                  <div>
                    <div className="glass-card" style={{ padding: '28px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                        <div>
                          <h3 style={{ fontSize: '20px', fontWeight: 800, fontFamily: 'Outfit, sans-serif', marginBottom: '4px' }}>
                            {selectedClub.name}
                          </h3>
                          <div className="badge badge-purple">{selectedClub.nationality_count}개 국적 · {selectedClub.squad_size}명</div>
                        </div>
                      </div>

                      {donutData.length > 0 ? (
                        <>
                          <DonutChart
                            labels={donutLabels}
                            data={donutData}
                            colors={donutColors}
                          />
                          {/* Legend */}
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '20px' }}>
                            {selectedNat.slice(0, 8).map((n: any, i: number) => (
                              <div key={n.code} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
                                <div style={{ width: '10px', height: '10px', borderRadius: '3px', background: donutColors[i % donutColors.length] }} />
                                <span style={{ color: '#94a3b8' }}>{n.flag_emoji} {n.nation_name} ({n.player_count})</span>
                              </div>
                            ))}
                          </div>
                        </>
                      ) : (
                        <div style={{ textAlign: 'center', color: '#64748b', padding: '40px' }}>데이터 없음</div>
                      )}

                      {/* Club stats */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginTop: '20px', paddingTop: '20px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                        {[
                          { l: '총 득점', v: selectedClub.total_goals },
                          { l: '평균 평점', v: Number(selectedClub.avg_rating).toFixed(2) },
                          { l: '스쿼드', v: `${selectedClub.squad_size}명` },
                        ].map((s, i) => (
                          <div key={i} style={{ textAlign: 'center', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', padding: '12px' }}>
                            <div style={{ fontSize: '18px', fontWeight: 800, fontFamily: 'Outfit, sans-serif' }}>{s.v}</div>
                            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>{s.l}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* National Connection Section */}
            <div>
              <div className="section-header">
                <h2 className="section-title" style={{ fontSize: '28px' }}>🔗 역사적 연결고리</h2>
                <p className="section-subtitle">특정 클럽과 국가 사이의 역사적 연결고리를 소개합니다.</p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                {NATIONAL_CONNECTIONS.map((c, i) => (
                  <div key={i} className="glass-card" style={{ padding: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                      <div style={{ fontSize: '36px' }}>{c.emoji}</div>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '15px', fontFamily: 'Outfit, sans-serif' }}>{c.club}</div>
                        <div style={{ fontSize: '13px', color: '#a5b4fc' }}>× {c.country}</div>
                      </div>
                    </div>
                    <p style={{ fontSize: '13px', color: '#94a3b8', lineHeight: 1.6 }}>{c.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
