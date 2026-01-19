import { apiClient } from "@/lib/axios";
import { CommonResponse } from "@/types";

export interface HealthStatus {
  status: string;
  database: {
    status: string;
    message: string;
  };
}

// 헬스체크
export const getHealth = async (): Promise<CommonResponse<HealthStatus>> => {
  const response = await apiClient.get("/health");
  return response.data;
};
