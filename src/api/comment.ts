import { apiClient } from "@/lib/axios";
import {
  CommonResponse,
  CommentList,
  CreateCommentRequest,
  CreateCommentResponse,
  UpdateCommentRequest,
  UpdateCommentResponse,
} from "@/types";

// 위키 댓글 작성
export const createWikiComment = async (
  wikiId: number,
  data: CreateCommentRequest
): Promise<CommonResponse<CreateCommentResponse>> => {
  const response = await apiClient.post(`/wikis/${wikiId}/comments`, data);
  return response.data;
};

// 위키 댓글 조회
export const getWikiComments = async (wikiId: number): Promise<CommonResponse<CommentList>> => {
  const response = await apiClient.get(`/wikis/${wikiId}/comments`);
  return response.data;
};

// 위키 댓글 수정
export const updateWikiComment = async (
  wikiId: number,
  commentId: number,
  data: UpdateCommentRequest
): Promise<CommonResponse<UpdateCommentResponse>> => {
  const response = await apiClient.put(`/wikis/${wikiId}/comments/${commentId}`, data);
  return response.data;
};

// 위키 댓글 삭제
export const deleteWikiComment = async (
  wikiId: number,
  commentId: number
): Promise<CommonResponse<null>> => {
  const response = await apiClient.delete(`/wikis/${wikiId}/comments/${commentId}`);
  return response.data;
};
