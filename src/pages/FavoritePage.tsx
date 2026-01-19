import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getFavorites, deleteFavorite } from "@/api/favorite";
import Layout from "@/components/Layout";
import Card from "@/components/Card";
import Button from "@/components/Button";
import Loading from "@/components/Loading";
import { FavoriteType } from "@/types";

export default function FavoritePage() {
  const queryClient = useQueryClient();

  const { data: favoritesData, isLoading } = useQuery({
    queryKey: ["favorites"],
    queryFn: getFavorites,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteFavorite,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });

  const favorites = favoritesData?.data?.favorites || [];

  const getFavoriteTypeLabel = (type: FavoriteType) => {
    const typeMap: Record<FavoriteType, string> = {
      [FavoriteType.TEAM]: "팀",
      [FavoriteType.LEAGUE]: "리그",
    };
    return typeMap[type] || type;
  };

  if (isLoading) {
    return (
      <Layout>
        <Loading className="py-12" />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-text-primary">즐겨찾기</h1>
        {favorites.length === 0 ? (
          <Card>
            <p className="text-center text-text-secondary py-8">즐겨찾기가 없습니다.</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {favorites.map((favorite) => (
              <Card key={favorite.id}>
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-semibold text-lg mb-1 text-text-primary">
                      {getFavoriteTypeLabel(favorite.favoriteType)}
                    </div>
                    <div className="text-text-secondary">ID: {favorite.targetId}</div>
                  </div>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      if (window.confirm("즐겨찾기에서 제거하시겠습니까?")) {
                        deleteMutation.mutate(favorite.id);
                      }
                    }}
                    isLoading={deleteMutation.isPending}
                  >
                    삭제
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
