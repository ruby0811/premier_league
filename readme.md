# ⚽ EPL Nations Hub: Premier League Player Stats by Nationality

유럽 프리미어리그(EPL)에서 활약하는 전 세계 선수들의 데이터를 국가별로 분석하고 시각화하여 제공하는 웹 서비스 프로젝트입니다.

---

## 📌 프로젝트 개요
* **목표**: 프리미어리그 선수의 성적을 국가별로 집계하여 사용자에게 직관적인 데이터 통계를 제공.
* **핵심 가치**: "어떤 나라가 EPL을 지배하고 있는가?"에 대한 답을 데이터로 제시.
* **대상**: 축구 통계 분석가, 베팅 유저, 국가별 선수의 활약을 추적하고 싶은 팬.

---

## 🛠 주요 메뉴 구성 (Information Architecture)

### 1. Home (대시보드)
* **Top Performers**: 실시간 국가별 최고 평점 선수 슬라이더.
* **Global Map**: 지도 아이콘을 클릭하여 해당 국가 선수 명단으로 즉시 이동.
* **Quick Stats**: 리그 전체 외국인 선수 비율 및 총 득점 현황 요약.

### 2. Nationalities (국가별 탐색)
* **Continent Filter**: 유럽, 남미, 아시아, 아프리카 등 대륙별 필터링.
* **A-Z List**: 알파벳순 또는 선수 배출 수 순으로 국가 정렬.
* **Nationality Detail**: 특정 국가 선택 시 통산/시즌별 데이터 제공.

### 3. Statistics (통계 랭킹)
* **Leaderboard**: 득점(Goals), 도움(Assists), 클린시트(Clean Sheets) 국가별 합산 순위.
* **Efficiency**: 국가별 출전 시간 대비 공격 포인트 효율 분석.

### 4. Clubs (구단별 분석)
* **Squad Diversity**: 각 구단이 보유한 국적 수 및 비중 시각화 (파이 차트).
* **National Connection**: 특정 클럽과 특정 국가 간의 역사적 연결고리(예: 울버햄튼-포르투갈) 소개.

---

## 🖼 주요 화면 설계 (Wireframe)

### 📂 국가 상세 페이지 (Nationality Detail View)
| 섹션 | 포함 내용 |
| :--- | :--- |
| **Header** | 국기, FIFA 랭킹, EPL 등록 선수 총합, 통산 총 득점 |
| **Active Players** | 현재 시즌 활약 중인 선수 카드 (소속팀, 포지션, 주요 스탯) |
| **Historical Icons** | 해당 국적의 은퇴 레전드 명예의 전당 |
| **Performance Graph** | 최근 5시즌 동안 해당 국가 선수들의 성적 추이 그래프 |

### 📂 선수 상세 페이지 (Player Profile View)
* **Radar Chart**: 슈팅, 패스, 드리블, 수비, 피지컬 능력치 시각화.
* **Comparison**: 동일 국가 내 같은 포지션 경쟁자와의 스탯 비교 분석.

---

## 🚀 주요 기능 및 기술 스택 (Proposed)

* **Data Visualization**: `D3.js` 또는 `Chart.js`를 활용한 역동적인 데이터 차트.
* **Search & Filter**: 다중 조건 필터링 (시즌, 포지션, 클럽).
* **Responsive Web**: 모바일, 태블릿, 데스크톱 등 모든 기기 최적화.
* **API Integration**: 축구 전문 데이터 API(API-Football 등) 연동을 통한 실시간 업데이트.

---

## 📅 향후 업데이트 계획
* [ ] 국가별 '이달의 선수' 투표 기능 추가
* [ ] 과거 시즌 데이터 아카이브 구축 (1992년~현재)
* [ ] 다국어 지원 (영어, 한국어, 스페인어 등)