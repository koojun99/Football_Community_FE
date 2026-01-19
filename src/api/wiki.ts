import { apiClient } from "@/lib/axios";
import {
  CommonResponse,
  Wiki,
  CreateCategoryRequest,
  UpdateWikiRequest,
  CreateWikiRequest,
} from "@/types";

// 위키 생성
export const createWiki = async (
  data: CreateWikiRequest
): Promise<CommonResponse<Wiki>> => {
  const response = await apiClient.post("/wikis", data);
  return response.data;
};

// 팀/리그 위키 조회
export const getWiki = async (wikiId: number): Promise<CommonResponse<Wiki>> => {
  const response = await apiClient.get(`/wikis/${wikiId}`);
  return response.data;
};

// 카테고리 생성
export const createCategory = async (
  wikiId: number,
  data: CreateCategoryRequest
): Promise<CommonResponse<null>> => {
  const response = await apiClient.post(`/wikis/${wikiId}/categories`, data);
  return response.data;
};

// 카테고리 수정
export const updateCategory = async (
  wikiId: number,
  wikiCategoryId: number,
  data: UpdateWikiRequest
): Promise<CommonResponse<null>> => {
  const response = await apiClient.put(`/wikis/${wikiId}/categories/${wikiCategoryId}`, data);
  return response.data;
};

// 카테고리 삭제
export const deleteCategory = async (
  wikiId: number,
  wikiCategoryId: number
): Promise<CommonResponse<null>> => {
  const response = await apiClient.delete(`/wikis/${wikiId}/categories/${wikiCategoryId}`);
  return response.data;
};
