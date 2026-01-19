import { apiClient } from "@/lib/axios";
import {
  CommonResponse,
  AddFavoriteRequest,
  AddFavoriteResponse,
  FavoriteList,
} from "@/types";

// 즐겨찾기 추가
export const addFavorite = async (
  data: AddFavoriteRequest
): Promise<CommonResponse<AddFavoriteResponse>> => {
  const response = await apiClient.post("/favorites", data);
  return response.data;
};

// 즐겨찾기 삭제
export const deleteFavorite = async (favoriteId: number): Promise<CommonResponse<null>> => {
  const response = await apiClient.delete(`/favorites/${favoriteId}`);
  return response.data;
};

// 즐겨찾기 목록 조회
export const getFavorites = async (): Promise<CommonResponse<FavoriteList>> => {
  const response = await apiClient.get("/favorites");
  return response.data;
};
