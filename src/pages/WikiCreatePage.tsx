import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createWiki } from "@/api/wiki";
import { useAuthStore } from "@/store/authStore";
import Layout from "@/components/Layout";
import Card from "@/components/Card";
import Button from "@/components/Button";
import Input from "@/components/Input";
import Select from "@/components/Select";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { getErrorMessage } from "@/utils/errorHandler";
import { CreateWikiRequest } from "@/types";
import { MAJOR_LEAGUES, PREMIER_LEAGUE_BIG_6 } from "@/constants/football";

export default function WikiCreatePage() {
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [wikiType, setWikiType] = useState<"team" | "league" | "general">("general");

  const { register, handleSubmit, formState: { errors } } = useForm<CreateWikiRequest & { teamId?: string; leagueId?: string }>();

  const leagueOptions = MAJOR_LEAGUES.map((league) => ({
    value: league.id,
    label: league.name,
  }));

  const teamOptions = PREMIER_LEAGUE_BIG_6.map((team) => ({
    value: team.id,
    label: team.name,
  }));

  const createMutation = useMutation({
    mutationFn: (data: CreateWikiRequest) => createWiki(data),
    onSuccess: (response) => {
      if (response.data) {
        queryClient.invalidateQueries({ queryKey: ["wikiList"] });
        navigate(`/wikis/${response.data.id}`);
      }
    },
    onError: (error) => {
      alert(getErrorMessage(error));
    },
  });

  const onSubmit = (data: CreateWikiRequest & { teamId?: string; leagueId?: string }) => {
    const requestData: CreateWikiRequest = {
      title: data.title,
    };

    if (wikiType === "team" && data.teamId) {
      requestData.teamId = Number(data.teamId);
    } else if (wikiType === "league" && data.leagueId) {
      requestData.leagueId = Number(data.leagueId);
    }

    createMutation.mutate(requestData);
  };

  if (!isAuthenticated) {
    return (
      <Layout>
        <Card>
          <p className="text-center text-text-secondary py-8">
            위키를 생성하려면 <a href="/login" className="text-primary-blue hover:underline">로그인</a>이 필요합니다.
          </p>
        </Card>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4">
          ← 뒤로가기
        </Button>

        <Card>
          <h1 className="text-3xl font-bold mb-6 text-text-primary">위키 생성</h1>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="위키 제목"
              {...register("title", {
                required: "위키 제목을 입력해주세요",
              })}
              error={errors.title?.message}
              placeholder="예: 맨체스터 유나이티드"
            />

            <div className="mb-4">
              <label className="block mb-2 font-medium text-text-primary">
                위키 타입
              </label>
              <div className="flex gap-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="general"
                    checked={wikiType === "general"}
                    onChange={() => setWikiType("general")}
                    className="mr-2"
                  />
                  <span className="text-text-primary">일반</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="team"
                    checked={wikiType === "team"}
                    onChange={() => setWikiType("team")}
                    className="mr-2"
                  />
                  <span className="text-text-primary">팀</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="league"
                    checked={wikiType === "league"}
                    onChange={() => setWikiType("league")}
                    className="mr-2"
                  />
                  <span className="text-text-primary">리그</span>
                </label>
              </div>
            </div>

            {wikiType === "team" && (
              <Select
                label="팀 선택"
                {...register("teamId", {
                  required: "팀을 선택해주세요",
                })}
                error={errors.teamId?.message}
                options={teamOptions}
              />
            )}

            {wikiType === "league" && (
              <Select
                label="리그 선택"
                {...register("leagueId", {
                  required: "리그를 선택해주세요",
                })}
                error={errors.leagueId?.message}
                options={leagueOptions}
              />
            )}

            <div className="flex gap-2 pt-4">
              <Button type="submit" isLoading={createMutation.isPending}>
                생성
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate(-1)}
              >
                취소
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </Layout>
  );
}
