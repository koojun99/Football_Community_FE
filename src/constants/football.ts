// API-Football 리그 및 팀 ID 상수

// 유럽 5대 리그
export const MAJOR_LEAGUES = [
  { id: 39, name: "프리미어리그 (Premier League)" },
  { id: 140, name: "라리가 (La Liga)" },
  { id: 135, name: "세리에 A (Serie A)" },
  { id: 78, name: "분데스리가 (Bundesliga)" },
  { id: 61, name: "리그 1 (Ligue 1)" },
] as const;

// 프리미어리그 빅6 팀
export const PREMIER_LEAGUE_BIG_6 = [
  { id: 33, name: "맨체스터 유나이티드 (Manchester United)" },
  { id: 50, name: "맨체스터 시티 (Manchester City)" },
  { id: 40, name: "리버풀 (Liverpool)" },
  { id: 49, name: "첼시 (Chelsea)" },
  { id: 42, name: "아스널 (Arsenal)" },
  { id: 47, name: "토트넘 홋스퍼 (Tottenham Hotspur)" },
] as const;
