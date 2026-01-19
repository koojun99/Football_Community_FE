import { useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getWiki, createCategory, updateCategory, deleteCategory } from "@/api/wiki";
import { getWikiComments, createWikiComment, updateWikiComment, deleteWikiComment } from "@/api/comment";
import { useAuthStore } from "@/store/authStore";
import Layout from "@/components/Layout";
import Card from "@/components/Card";
import Loading from "@/components/Loading";
import Button from "@/components/Button";
import Input from "@/components/Input";
import Textarea from "@/components/Textarea";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { getErrorMessage } from "@/utils/errorHandler";
import { CreateCategoryRequest, UpdateWikiRequest } from "@/types";

interface CommentForm {
  body: string;
}

interface CategoryForm {
  name: string;
  description: string;
}

interface CategoryUpdateForm {
  name?: string;
  description?: string;
}

export default function WikiPage() {
  const { wikiId } = useParams<{ wikiId: string }>();
  const { isAuthenticated, user } = useAuthStore();
  const queryClient = useQueryClient();
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(null);

  const { data: wikiData, isLoading: wikiLoading } = useQuery({
    queryKey: ["wiki", wikiId],
    queryFn: () => getWiki(Number(wikiId)),
    enabled: !!wikiId,
  });

  const { data: commentsData, isLoading: commentsLoading } = useQuery({
    queryKey: ["wikiComments", wikiId],
    queryFn: () => getWikiComments(Number(wikiId)),
    enabled: !!wikiId,
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CommentForm>();
  const { register: registerEdit, handleSubmit: handleEditSubmit, reset: resetEdit } = useForm<CommentForm>();
  const { register: registerCategory, handleSubmit: handleCategorySubmit, reset: resetCategory, formState: { errors: categoryErrors } } = useForm<CategoryForm>();
  const { register: registerCategoryUpdate, handleSubmit: handleCategoryUpdateSubmit, reset: resetCategoryUpdate, formState: { errors: categoryUpdateErrors } } = useForm<CategoryUpdateForm>();

  const createMutation = useMutation({
    mutationFn: (data: CommentForm) => createWikiComment(Number(wikiId!), data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wikiComments", wikiId] });
      reset();
    },
    onError: (error) => {
      alert(getErrorMessage(error));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ commentId, data }: { commentId: number; data: CommentForm }) =>
      updateWikiComment(Number(wikiId!), commentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wikiComments", wikiId] });
      setEditingCommentId(null);
      resetEdit();
    },
    onError: (error) => {
      alert(getErrorMessage(error));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (commentId: number) => deleteWikiComment(Number(wikiId!), commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wikiComments", wikiId] });
    },
    onError: (error) => {
      alert(getErrorMessage(error));
    },
  });

  const createCategoryMutation = useMutation({
    mutationFn: (data: CreateCategoryRequest) => createCategory(Number(wikiId!), data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wiki", wikiId] });
      resetCategory();
      setShowCategoryForm(false);
      alert("카테고리가 생성되었습니다.");
    },
    onError: (error) => {
      alert(getErrorMessage(error));
    },
  });

  const updateCategoryMutation = useMutation({
    mutationFn: ({ categoryId, data }: { categoryId: number; data: UpdateWikiRequest }) =>
      updateCategory(Number(wikiId!), categoryId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wiki", wikiId] });
      setEditingCategoryId(null);
      resetCategoryUpdate();
      alert("카테고리가 수정되었습니다.");
    },
    onError: (error) => {
      alert(getErrorMessage(error));
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: (categoryId: number) => deleteCategory(Number(wikiId!), categoryId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wiki", wikiId] });
      alert("카테고리가 삭제되었습니다.");
    },
    onError: (error) => {
      alert(getErrorMessage(error));
    },
  });

  const onSubmit = (data: CommentForm) => {
    createMutation.mutate(data);
  };

  const onEditSubmit = (commentId: number) => (data: CommentForm) => {
    updateMutation.mutate({ commentId, data });
  };

  const onCategorySubmit = (data: CategoryForm) => {
    createCategoryMutation.mutate(data);
  };

  const onCategoryUpdateSubmit = (categoryId: number) => (data: CategoryUpdateForm) => {
    updateCategoryMutation.mutate({ categoryId, data });
  };

  if (wikiLoading) {
    return (
      <Layout>
        <Loading className="py-12" />
      </Layout>
    );
  }

  const wiki = wikiData?.data;
  if (!wiki) {
    return (
      <Layout>
        <Card>
          <p className="text-center text-text-secondary py-8">위키를 찾을 수 없습니다.</p>
        </Card>
      </Layout>
    );
  }

  const comments = commentsData?.data?.comments || [];

  // 카테고리를 orderIndex 순서대로 정렬
  const sortedCategories = wiki.categories
    ? [...wiki.categories].sort((a, b) => a.orderIndex - b.orderIndex)
    : [];

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <Card className="mb-6">
          <div className="flex justify-between items-start mb-4">
            <h1 className="text-3xl font-bold text-text-primary">{wiki.title}</h1>
            {isAuthenticated && (
              <div className="flex gap-2">
                {!showCategoryForm && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setShowCategoryForm(true)}
                  >
                    카테고리 추가
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* 카테고리 생성 폼 */}
          {isAuthenticated && showCategoryForm && (
            <Card className="mb-4 bg-background-gray">
              <h3 className="text-lg font-semibold mb-4 text-text-primary">카테고리 생성</h3>
              <form onSubmit={handleCategorySubmit(onCategorySubmit)} className="space-y-4">
                <Input
                  label="카테고리 이름"
                  {...registerCategory("name", {
                    required: "카테고리 이름을 입력해주세요",
                  })}
                  error={categoryErrors.name?.message}
                />
                <Textarea
                  label="설명"
                  {...registerCategory("description", {
                    required: "설명을 입력해주세요",
                  })}
                  error={categoryErrors.description?.message}
                />
                <div className="flex gap-2">
                  <Button type="submit" isLoading={createCategoryMutation.isPending}>
                    생성
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setShowCategoryForm(false);
                      resetCategory();
                    }}
                  >
                    취소
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {/* 카테고리 목록 */}
          {sortedCategories.length > 0 ? (
            <div className="mb-4 space-y-4">
              {sortedCategories.map((category) => (
                <div key={category.id}>
                  {editingCategoryId === category.id ? (
                    <Card className="bg-background-gray">
                      <h3 className="text-lg font-semibold mb-4 text-text-primary">
                        카테고리 수정
                      </h3>
                      <form
                        onSubmit={handleCategoryUpdateSubmit(onCategoryUpdateSubmit(category.id))}
                        className="space-y-4"
                      >
                        <Input
                          label="카테고리 이름"
                          {...registerCategoryUpdate("name")}
                          error={categoryUpdateErrors.name?.message}
                          defaultValue={category.name}
                        />
                        <Textarea
                          label="설명"
                          {...registerCategoryUpdate("description")}
                          error={categoryUpdateErrors.description?.message}
                          defaultValue={category.description}
                        />
                        <div className="flex gap-2">
                          <Button type="submit" isLoading={updateCategoryMutation.isPending}>
                            저장
                          </Button>
                          <Button
                            type="button"
                            variant="secondary"
                            onClick={() => {
                              setEditingCategoryId(null);
                              resetCategoryUpdate();
                            }}
                          >
                            취소
                          </Button>
                        </div>
                      </form>
                    </Card>
                  ) : (
                    <Card>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="px-3 py-1 bg-primary-blue-light text-primary-blue rounded-full text-sm font-medium">
                              {category.name}
                            </span>
                          </div>
                          {category.description && (
                            <div className="mt-2">
                              <p className="text-text-primary whitespace-pre-wrap">{category.description}</p>
                            </div>
                          )}
                        </div>
                        {isAuthenticated && (
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setEditingCategoryId(category.id);
                                resetCategoryUpdate({ name: category.name, description: category.description });
                              }}
                            >
                              수정
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                if (window.confirm("카테고리를 삭제하시겠습니까?")) {
                                  deleteCategoryMutation.mutate(category.id);
                                }
                              }}
                              isLoading={deleteCategoryMutation.isPending}
                            >
                              삭제
                            </Button>
                          </div>
                        )}
                      </div>
                    </Card>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="mb-4">
              <Card className="bg-background-gray">
                <p className="text-center text-text-secondary py-4">
                  등록된 카테고리가 없습니다. {isAuthenticated && "카테고리 추가 버튼을 클릭하여 카테고리를 생성해보세요."}
                </p>
              </Card>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="text-2xl font-bold mb-4 text-text-primary">댓글</h2>

          {/* 댓글 목록 */}
          {commentsLoading ? (
            <Loading className="py-8" />
          ) : comments.length === 0 ? (
            <p className="text-text-secondary py-4">댓글이 없습니다.</p>
          ) : (
            <div className="space-y-4 mb-6">
              {comments.map((comment) => (
                <div
                  key={comment.commentId}
                  className="p-4 border border-border-color rounded-lg bg-background-white"
                >
                  {editingCommentId === comment.commentId ? (
                    <form
                      onSubmit={handleEditSubmit(onEditSubmit(comment.commentId))}
                      className="space-y-3"
                    >
                      <Textarea
                        defaultValue={comment.body}
                        {...registerEdit("body", {
                          required: "댓글 내용을 입력해주세요",
                        })}
                        error={errors.body?.message}
                      />
                      <div className="flex gap-2">
                        <Button
                          type="submit"
                          size="sm"
                          isLoading={updateMutation.isPending}
                        >
                          저장
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setEditingCommentId(null);
                            resetEdit();
                          }}
                        >
                          취소
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="font-medium text-text-primary">{comment.writerName}</span>
                        </div>
                        {isAuthenticated && user?.memberId === comment.writerId && (
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setEditingCommentId(comment.commentId);
                                resetEdit({ body: comment.body });
                              }}
                            >
                              수정
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                if (window.confirm("댓글을 삭제하시겠습니까?")) {
                                  deleteMutation.mutate(comment.commentId);
                                }
                              }}
                              isLoading={deleteMutation.isPending}
                            >
                              삭제
                            </Button>
                          </div>
                        )}
                      </div>
                      <p className="text-text-primary whitespace-pre-wrap">{comment.body}</p>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* 댓글 작성 폼 */}
          {isAuthenticated ? (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Textarea
                label="댓글 작성"
                placeholder="댓글을 입력하세요..."
                {...register("body", {
                  required: "댓글 내용을 입력해주세요",
                })}
                error={errors.body?.message}
              />
              <Button type="submit" isLoading={createMutation.isPending}>
                댓글 작성
              </Button>
            </form>
          ) : (
            <p className="text-text-secondary text-center py-4">
              댓글을 작성하려면 <a href="/login" className="text-primary-blue hover:underline">로그인</a>이 필요합니다.
            </p>
          )}
        </Card>
      </div>
    </Layout>
  );
}

