import { apiClient } from "@/lib/axios";
import { CommonResponse } from "@/types";

export interface FollowRequest {
  fixtureId: number;
}

export interface FollowResponse {
  id: number;
  fixtureId: number;
}

export interface FollowListResponse {
  follows: FollowResponse[];
}

// 경기 Follow 추가
export const addFollow = async (
  data: FollowRequest
): Promise<CommonResponse<FollowResponse>> => {
  const response = await apiClient.post("/follows", data);
  return response.data;
};

// Follow 삭제
export const deleteFollow = async (followId: number): Promise<CommonResponse<null>> => {
  const response = await apiClient.delete(`/follows/${followId}`);
  return response.data;
};

// Follow 목록 조회
export const getFollows = async (): Promise<CommonResponse<FollowListResponse>> => {
  const response = await apiClient.get("/follows");
  return response.data;
};

