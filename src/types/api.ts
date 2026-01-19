import { FavoriteType, FixtureStatus } from "./enums";

// CommonResponse
export interface CommonResponse<T> {
  isSuccess: boolean;
  code: string;
  message: string;
  data: T | null;
}

// 인증
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  memberId: number;
  accessToken: string;
  refreshToken: string;
}

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
  username: string;
  bio?: string;
  phoneNumber?: string;
}

export interface SignupResponse {
  memberId: number;
}

export interface PasswordChangeRequest {
  currentPassword: string;
  newPassword: string;
}

// 회원
export interface MyProfile {
  memberId: number;
  name: string;
  username: string;
  email: string;
  bio: string;
  phoneNumber: string;
}

export interface MemberProfile {
  memberId: number;
  username: string;
  bio: string;
}

export interface UpdateProfileRequest {
  name?: string;
  username?: string;
  bio?: string;
  phoneNumber?: string;
}

export interface UpdateProfileResponse {
  memberId: number;
}

export interface DeleteMemberResponse {
  memberId: number;
}

// 댓글
export interface Comment {
  commentId: number;
  body: string;
  writerId: number;
  writerName: string;
}

export interface CommentList {
  comments: Comment[];
}

export interface CreateCommentRequest {
  body: string;
}

export interface CreateCommentResponse {
  commentId: number;
}

export interface UpdateCommentRequest {
  body: string;
}

export interface UpdateCommentResponse {
  commentId: number;
}

// 즐겨찾기
export interface AddFavoriteRequest {
  targetId: number;
  favoriteType: FavoriteType;
}

export interface Favorite {
  id: number;
  favoriteType: FavoriteType;
  targetId: number;
}

export interface FavoriteList {
  favorites: Favorite[];
}

export interface AddFavoriteResponse {
  id: number;
  favoriteType: string;
  targetId: number;
}

// 경기 이벤트
export interface FixtureEvent {
  type: string; // 이벤트 타입 (예: "Goal", "Card", "subst" 등)
  time: number | null; // 이벤트 발생 시간 (분)
  detail: string | null; // 이벤트 상세 (예: "Normal Goal", "Yellow Card" 등)
  comments: string | null; // 이벤트 코멘트
  teamId: number | null; // 팀 ID
  teamName: string | null; // 팀 이름
  playerId: number | null; // 선수 ID
  playerName: string | null; // 선수 이름
  assistId: number | null; // 어시스트 선수 ID
  assistName: string | null; // 어시스트 선수 이름
}

// 경기 정보
export interface Fixture {
  fixtureId: number;
  league: string;
  homeTeam: string;
  awayTeam: string;
  scores: {
    homeTeamScore: number | null;
    awayTeamScore: number | null;
  };
  fixtureDate: string; // ISO-8601 형식
  fixtureStatus: FixtureStatus;
  events?: FixtureEvent[]; // 경기 이벤트 (종료된 경기의 경우에만 포함)
}

export interface FixtureList {
  fixtures: Fixture[];
}

// 위키
export interface WikiCategory {
  id: number;
  name: string;
  description: string;
  orderIndex: number; // 목차 순서 (나무위키의 목차처럼)
}

export interface Wiki {
  id: number;
  title: string;
  categories: WikiCategory[];
}

export interface CreateCategoryRequest {
  name: string; // 카테고리 이름 (필수)
  description: string; // 카테고리 내용 (필수)
}

export interface UpdateWikiRequest {
  name?: string; // 카테고리 이름 (선택)
  description?: string; // 카테고리 내용 (선택)
}

export interface CreateWikiRequest {
  title: string;
  teamId?: number;
  leagueId?: number;
}

// 헬스체크
export interface HealthStatus {
  status: string;
  database: {
    status: string;
    message: string;
  };
}
