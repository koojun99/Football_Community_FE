import { apiClient } from "@/lib/axios";
import {
  CommonResponse,
  MemberProfile,
  UpdateProfileRequest,
  UpdateProfileResponse,
  DeleteMemberResponse,
} from "@/types";

// 회원 프로필 조회
export const getMemberProfile = async (memberId: number): Promise<CommonResponse<MemberProfile>> => {
  const response = await apiClient.get(`/members/${memberId}`);
  return response.data;
};

// 회원 정보 수정
export const updateProfile = async (
  data: UpdateProfileRequest
): Promise<CommonResponse<UpdateProfileResponse>> => {
  const response = await apiClient.put("/members", data);
  return response.data;
};

// 회원 탈퇴
export const deleteMember = async (): Promise<CommonResponse<DeleteMemberResponse>> => {
  const response = await apiClient.delete("/members");
  return response.data;
};

// 회원 블라인드
export const blindMember = async (memberId: number): Promise<CommonResponse<null>> => {
  const response = await apiClient.post(`/members/${memberId}/blind`);
  return response.data;
};

// 회원 블라인드 해제
export const unblindMember = async (memberId: number): Promise<CommonResponse<null>> => {
  const response = await apiClient.patch(`/members/${memberId}/blind`);
  return response.data;
};
