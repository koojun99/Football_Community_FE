import { apiClient } from "@/lib/axios";
import {
  CommonResponse,
  LoginRequest,
  LoginResponse,
  SignupRequest,
  SignupResponse,
  PasswordChangeRequest,
  MyProfile,
} from "@/types";

// 이메일 중복 확인
export const checkEmailVerification = async (email: string): Promise<CommonResponse<null>> => {
  try {
    const response = await apiClient.get(`/auth/email-verification?email=${encodeURIComponent(email)}`);
    // 백엔드가 CommonResponse 형식으로 응답하는 경우
    if (response.data && typeof response.data === 'object' && 'isSuccess' in response.data) {
      return response.data as CommonResponse<null>;
    }
    // 백엔드가 직접 데이터를 보내는 경우 (CommonResponse로 래핑)
    return {
      isSuccess: true,
      code: "SUCCESS",
      message: "",
      data: null,
    };
  } catch (error) {
    console.error("[Auth API] Email verification error:", error);
    throw error;
  }
};

// 회원가입
export const signup = async (data: SignupRequest): Promise<CommonResponse<SignupResponse>> => {
  try {
    const response = await apiClient.post("/auth/signup", data);
    // 백엔드가 CommonResponse 형식으로 응답하는 경우
    if (response.data && typeof response.data === 'object' && 'isSuccess' in response.data) {
      return response.data as CommonResponse<SignupResponse>;
    }
    // 백엔드가 직접 데이터를 보내는 경우
    return {
      isSuccess: true,
      code: "SUCCESS",
      message: "",
      data: response.data as SignupResponse,
    };
  } catch (error) {
    console.error("[Auth API] Signup error:", error);
    throw error;
  }
};

// 로그인
export const login = async (data: LoginRequest): Promise<CommonResponse<LoginResponse>> => {
  try {
    const response = await apiClient.post("/auth/login", data);
    // 백엔드가 CommonResponse 형식으로 응답하는 경우
    if (response.data && typeof response.data === 'object' && 'isSuccess' in response.data) {
      return response.data as CommonResponse<LoginResponse>;
    }
    // 백엔드가 직접 데이터를 보내는 경우
    return {
      isSuccess: true,
      code: "SUCCESS",
      message: "",
      data: response.data as LoginResponse,
    };
  } catch (error) {
    console.error("[Auth API] Login error:", error);
    throw error;
  }
};

// 비밀번호 변경
export const changePassword = async (
  data: PasswordChangeRequest
): Promise<CommonResponse<null>> => {
  const response = await apiClient.patch("/auth/password", data);
  return response.data;
};

// 내 프로필 조회
export const getMyProfile = async (): Promise<CommonResponse<MyProfile>> => {
  try {
    const response = await apiClient.get("/members/my-profile");
    // 백엔드가 CommonResponse 형식으로 응답하는 경우
    if (response.data && typeof response.data === 'object' && 'isSuccess' in response.data) {
      return response.data as CommonResponse<MyProfile>;
    }
    // 백엔드가 직접 데이터를 보내는 경우
    return {
      isSuccess: true,
      code: "SUCCESS",
      message: "",
      data: response.data as MyProfile,
    };
  } catch (error) {
    console.error("[Auth API] Get my profile error:", error);
    throw error;
  }
};
