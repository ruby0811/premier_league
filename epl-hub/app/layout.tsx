import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "EPL Nations Hub — Premier League Player Stats by Nationality",
  description: "유럽 프리미어리그(EPL)에서 활약하는 전 세계 선수들의 데이터를 국가별로 분석하고 시각화하여 제공하는 웹 서비스.",
  keywords: "Premier League, EPL, Football Statistics, Player Stats, Nationality",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>
        <Navbar />
        <main>{children}</main>
        <footer style={{
          borderTop: '1px solid rgba(255,255,255,0.08)',
          padding: '40px 24px',
          textAlign: 'center',
          color: '#475569',
          fontSize: '14px',
          marginTop: '80px',
          fontFamily: 'Inter, sans-serif',
        }}>
          <div style={{ marginBottom: '12px' }}>
            <span style={{ 
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontFamily: 'Outfit, sans-serif',
              fontWeight: 800,
              fontSize: '18px',
            }}>
              ⚽ EPL Nations Hub
            </span>
          </div>
          <p>프리미어리그 선수 국가별 통계 분석 플랫폼 | 2024-25 시즌 데이터</p>
          <p style={{ marginTop: '8px', fontSize: '12px' }}>
            공공 축구 통계 데이터를 기반으로 제작되었습니다 • 축구 분석 팬들을 위한 공간
          </p>
        </footer>
      </body>
    </html>
  );
}
