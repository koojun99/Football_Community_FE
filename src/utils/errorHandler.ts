import { AxiosError } from "axios";
import { CommonResponse } from "@/types";

export const getErrorMessage = (error: unknown): string => {
  if (error instanceof AxiosError) {
    const response = error.response?.data as CommonResponse<unknown> | undefined;
    if (response?.message) {
      return response.message;
    }
    if (error.response?.status === 401) {
      return "인증이 필요합니다. 로그인해주세요.";
    }
    if (error.response?.status === 403) {
      return "권한이 없습니다.";
    }
    if (error.response?.status === 404) {
      return "요청한 리소스를 찾을 수 없습니다.";
    }
    if (error.response?.status === 429) {
      return "너무 많은 요청이 발생했습니다. 잠시 후 다시 시도해주세요.";
    }
    if (error.response?.status === 500) {
      return "서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.";
    }
    if (error.message) {
      return error.message;
    }
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "알 수 없는 오류가 발생했습니다.";
};
