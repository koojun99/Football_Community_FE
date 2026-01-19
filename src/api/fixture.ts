import { apiClient } from "@/lib/axios";
import {
  CommonResponse,
  Fixture,
  FixtureList,
} from "@/types";

// 오늘 기준 예정된 경기 조회
export const getUpcomingFixtures = async (
  leagueId?: number,
  timezone?: string
): Promise<CommonResponse<FixtureList>> => {
  const params = new URLSearchParams();
  if (leagueId) params.append("leagueId", leagueId.toString());
  if (timezone) params.append("timezone", timezone);
  const response = await apiClient.get(`/fixtures/upcoming?${params.toString()}`);
  return response.data;
};

// 오늘 기준 과거 경기 기록 조회
export const getPastFixtures = async (
  leagueId?: number,
  timezone?: string,
  last?: number
): Promise<CommonResponse<FixtureList>> => {
  const params = new URLSearchParams();
  if (leagueId) params.append("leagueId", leagueId.toString());
  if (timezone) params.append("timezone", timezone);
  if (last) params.append("last", last.toString());
  const response = await apiClient.get(`/fixtures/past?${params.toString()}`);
  return response.data;
};

// Follow한 경기 정보 조회
export const getFollowedFixtures = async (): Promise<CommonResponse<FixtureList>> => {
  const response = await apiClient.get("/fixtures/followed");
  return response.data;
};

// 경기 상세 조회
export const getFixtureDetail = async (fixtureId: number): Promise<CommonResponse<Fixture>> => {
  const response = await apiClient.get(`/fixtures/${fixtureId}`);
  return response.data;
};

// 팀의 경기 일정 조회
export const getTeamFixtures = async (teamId: number): Promise<CommonResponse<FixtureList>> => {
  const response = await apiClient.get(`/fixtures/team/${teamId}`);
  return response.data;
};

// 리그의 경기 일정 조회
export const getLeagueFixtures = async (leagueId: number): Promise<CommonResponse<FixtureList>> => {
  const response = await apiClient.get(`/fixtures/league/${leagueId}`);
  return response.data;
};
