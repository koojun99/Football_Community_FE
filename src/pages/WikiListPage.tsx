import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import Card from "@/components/Card";
import Loading from "@/components/Loading";
import Button from "@/components/Button";
import { apiClient } from "@/lib/axios";
import { CommonResponse, Wiki } from "@/types";
import { useAuthStore } from "@/store/authStore";

export interface WikiList {
  wikis: Wiki[];
}

// 위키 목록 조회 (백엔드에 위키 목록 API가 있다고 가정)
const getWikiList = async (): Promise<CommonResponse<WikiList>> => {
  try {
    const response = await apiClient.get("/wikis");
    // 백엔드가 CommonResponse 형식으로 응답하는 경우
    if (response.data && typeof response.data === 'object' && 'isSuccess' in response.data) {
      return response.data as CommonResponse<WikiList>;
    }
    // 백엔드가 직접 데이터를 보내는 경우 (배열로 오는 경우)
    const wikis = Array.isArray(response.data) ? response.data : [];
    return {
      isSuccess: true,
      code: "SUCCESS",
      message: "",
      data: { wikis },
    };
  } catch (error) {
    console.error("[Wiki List] API error:", error);
    return {
      isSuccess: false,
      code: "NOT_FOUND",
      message: "위키 목록 API를 사용할 수 없습니다.",
      data: { wikis: [] },
    };
  }
};

export default function WikiListPage() {
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const { data: wikiListData, isLoading } = useQuery({
    queryKey: ["wikiList"],
    queryFn: getWikiList,
  });

  const wikis = wikiListData?.data?.wikis || [];

  if (isLoading) {
    return (
      <Layout>
        <Loading className="py-12" />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-text-primary">위키 목록</h1>
          {isAuthenticated && (
            <Button
              onClick={() => navigate("/wikis/create")}
            >
              위키 생성
            </Button>
          )}
        </div>

        {wikis.length === 0 ? (
          <Card>
            <p className="text-center text-text-secondary py-8">
              {wikiListData?.isSuccess === false
                ? wikiListData.message || "위키 목록을 불러올 수 없습니다."
                : "등록된 위키가 없습니다."}
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wikis.map((wiki) => (
              <Link key={wiki.id} to={`/wikis/${wiki.id}`}>
                <Card className="h-full hover:shadow-md transition-shadow">
                  <h2 className="text-xl font-bold mb-3 text-text-primary">{wiki.title}</h2>
                  {wiki.categories && wiki.categories.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {wiki.categories.slice(0, 3).map((category) => (
                        <span
                          key={category.id}
                          className="px-2 py-1 bg-primary-blue-light text-primary-blue rounded-full text-xs"
                        >
                          {category.name}
                        </span>
                      ))}
                      {wiki.categories.length > 3 && (
                        <span className="px-2 py-1 text-text-secondary text-xs">
                          +{wiki.categories.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                  <p className="text-text-secondary text-sm">
                    카테고리 {wiki.categories?.length || 0}개
                  </p>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
