import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getFixtureDetail } from "@/api/fixture";
import { getFollows, addFollow, deleteFollow } from "@/api/follow";
import { useAuthStore } from "@/store/authStore";
import Layout from "@/components/Layout";
import Card from "@/components/Card";
import Loading from "@/components/Loading";
import Button from "@/components/Button";
import { FixtureStatus, FixtureEvent } from "@/types";
import { getErrorMessage } from "@/utils/errorHandler";
import { isFinishedFixture, isInProgressFixture } from "@/utils/fixture";
import { useState, useEffect } from "react";
import { useSSE } from "@/hooks/useSSE";

export default function FixtureDetailPage() {
  const { fixtureId } = useParams<{ fixtureId: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();
  const [isFollowing, setIsFollowing] = useState(false);
  const [followId, setFollowId] = useState<number | null>(null);

  const { data: fixtureData, isLoading } = useQuery({
    queryKey: ["fixture", fixtureId],
    queryFn: () => getFixtureDetail(Number(fixtureId)),
    enabled: !!fixtureId,
  });

  const { data: followsData } = useQuery({
    queryKey: ["follows"],
    queryFn: getFollows,
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (followsData?.data?.follows && fixtureId) {
      const follow = followsData.data.follows.find(
        (f) => f.fixtureId === Number(fixtureId)
      );
      if (follow) {
        setIsFollowing(true);
        setFollowId(follow.id);
      }
    }
  }, [followsData, fixtureId]);

  // 경기 상태 확인
  const fixture = fixtureData?.data;
  const finished = fixture ? isFinishedFixture(fixture.fixtureStatus) : false;
  const inProgress = fixture ? isInProgressFixture(fixture.fixtureStatus) : false;

  // SSE 연결 (진행 중인 경기만, Follow한 경우만)
  // - 종료된 경기는 SSE 연결하지 않음 (events 필드 사용)
  const { isConnected, events: sseEvents } = useSSE(
    inProgress && isFollowing && fixtureId ? Number(fixtureId) : null,
    {
      onEvent: (event) => {
        console.log("Fixture event received:", event);
      },
    }
  );

  const followMutation = useMutation({
    mutationFn: addFollow,
    onSuccess: (response) => {
      if (response.isSuccess && response.data) {
        setIsFollowing(true);
        setFollowId(response.data.id);
        queryClient.invalidateQueries({ queryKey: ["follows"] });
        queryClient.invalidateQueries({ queryKey: ["followedFixtures"] });
      } else {
        alert(response.message || "Follow 추가에 실패했습니다.");
      }
    },
    onError: (error) => {
      console.error("[Follow] Add follow error:", error);
      alert(getErrorMessage(error));
    },
  });

  const unfollowMutation = useMutation({
    mutationFn: deleteFollow,
    onSuccess: () => {
      setIsFollowing(false);
      setFollowId(null);
      queryClient.invalidateQueries({ queryKey: ["follows"] });
      queryClient.invalidateQueries({ queryKey: ["followedFixtures"] });
    },
    onError: (error) => {
      alert(getErrorMessage(error));
    },
  });

  const handleFollow = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    if (!fixtureId) {
      return;
    }
    
    // 이미 Follow 중인 경우
    if (isFollowing && followId) {
      if (window.confirm("Follow를 취소하시겠습니까?")) {
        unfollowMutation.mutate(followId);
      }
      return;
    }
    
    // 중복 체크 (이미 Follow 목록에 있는지 확인)
    if (followsData?.data?.follows) {
      const existingFollow = followsData.data.follows.find(
        (f) => f.fixtureId === Number(fixtureId)
      );
      if (existingFollow) {
        setIsFollowing(true);
        setFollowId(existingFollow.id);
        alert("이미 Follow한 경기입니다.");
        return;
      }
    }
    
    // Follow 생성
    followMutation.mutate({ fixtureId: Number(fixtureId) });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("ko-KR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusText = (status: FixtureStatus) => {
    const statusMap: Record<FixtureStatus, string> = {
      [FixtureStatus.TBD]: "일정 미정",
      [FixtureStatus.NS]: "시작 전",
      [FixtureStatus.H1]: "전반",
      [FixtureStatus.HT]: "하프타임",
      [FixtureStatus.H2]: "후반",
      [FixtureStatus.ET]: "연장전",
      [FixtureStatus.BT]: "휴식시간",
      [FixtureStatus.P]: "승부차기",
      [FixtureStatus.SUSP]: "일시중단",
      [FixtureStatus.INT]: "중단",
      [FixtureStatus.FT]: "종료",
      [FixtureStatus.AET]: "연장 종료",
      [FixtureStatus.PEN]: "승부차기 종료",
      [FixtureStatus.PST]: "연기",
      [FixtureStatus.CANC]: "취소",
      [FixtureStatus.ABD]: "기권",
      [FixtureStatus.AWD]: "몰수승",
      [FixtureStatus.WO]: "기권승",
      [FixtureStatus.LIVE]: "진행중",
    };
    return statusMap[status] || status;
  };

  // 이벤트 아이콘 가져오기
  const getEventIcon = (type: string) => {
    const lowerType = type.toLowerCase();
    if (lowerType.includes("goal")) {
      return "⚽";
    }
    if (lowerType.includes("card")) {
      return "🟨";
    }
    if (lowerType.includes("subst") || lowerType.includes("substitution")) {
      return "🔄";
    }
    return "📢";
  };

  // 이벤트 색상 가져오기
  const getEventColor = (type: string) => {
    const lowerType = type.toLowerCase();
    if (lowerType.includes("goal")) {
      return "bg-blue-50 border-blue-200";
    }
    if (lowerType.includes("card")) {
      return "bg-yellow-50 border-yellow-200";
    }
    if (lowerType.includes("subst") || lowerType.includes("substitution")) {
      return "bg-green-50 border-green-200";
    }
    return "bg-gray-50 border-gray-200";
  };

  // API 이벤트 렌더링 (종료된 경기의 events 필드)
  const renderApiEvent = (event: FixtureEvent, index: number) => {
    return (
      <div
        key={index}
        className={`p-3 rounded-lg border ${getEventColor(event.type)}`}
      >
        <div className="flex items-start gap-2">
          <span className="text-xl">{getEventIcon(event.type)}</span>
          <div className="flex-1">
            <div className="font-medium text-text-primary mb-1">
              {event.type}
              {event.detail && ` - ${event.detail}`}
            </div>
            {event.playerName && (
              <div className="text-sm text-text-primary mb-1">
                {event.playerName}
                {event.assistName && ` (도움: ${event.assistName})`}
              </div>
            )}
            {event.teamName && (
              <div className="text-sm text-text-secondary mb-1">
                {event.teamName}
              </div>
            )}
            {event.comments && (
              <div className="text-sm text-text-secondary mb-1">
                {event.comments}
              </div>
            )}
            {event.time !== null && (
              <div className="text-xs text-text-secondary mt-1">
                {event.time}분
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // SSE 이벤트 렌더링 (진행 중인 경기의 실시간 이벤트)
  const renderSSEEvent = (event: any, index: number) => {
    let eventData;
    try {
      eventData = JSON.parse(event.eventData);
    } catch {
      eventData = { message: event.eventData };
    }

    return (
      <div
        key={index}
        className={`p-3 rounded-lg border ${getEventColor(event.eventType)}`}
      >
        <div className="flex items-start gap-2">
          <span className="text-xl">{getEventIcon(event.eventType)}</span>
          <div className="flex-1">
            <div className="font-medium text-text-primary mb-1">
              {event.eventType}
            </div>
            <div className="text-sm text-text-secondary">
              {typeof eventData === "object"
                ? JSON.stringify(eventData, null, 2)
                : eventData}
            </div>
            <div className="text-xs text-text-secondary mt-1">
              {new Date(event.timestamp).toLocaleString("ko-KR")}
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <Layout>
        <Loading className="py-12" />
      </Layout>
    );
  }

  if (!fixture) {
    return (
      <Layout>
        <Card>
          <p className="text-center text-text-secondary py-8">경기 정보를 찾을 수 없습니다.</p>
        </Card>
      </Layout>
    );
  }

  // 종료된 경기는 fixture.events 사용, 진행 중인 경기는 SSE 이벤트 사용
  const apiEvents = finished && fixture.events ? fixture.events : [];
  const displayEvents = finished ? apiEvents : sseEvents;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4">
          ← 뒤로가기
        </Button>

        <Card>
          <div className="mb-4">
            <span className="text-sm text-text-secondary">{fixture.league}</span>
          </div>
          <div className="flex items-center justify-between mb-6">
            <div className="flex-1 text-right">
              <div className="text-xl font-bold mb-2">{fixture.homeTeam}</div>
            </div>
            <div className="mx-8 text-4xl font-bold text-primary-blue">
              {fixture.scores.homeTeamScore !== null ? fixture.scores.homeTeamScore : "-"} :{" "}
              {fixture.scores.awayTeamScore !== null ? fixture.scores.awayTeamScore : "-"}
            </div>
            <div className="flex-1">
              <div className="text-xl font-bold mb-2">{fixture.awayTeam}</div>
            </div>
          </div>
          <div className="flex items-center justify-between mb-6">
            <span className="text-text-secondary">{formatDate(fixture.fixtureDate)}</span>
            <span className="text-primary-blue font-medium">
              {getStatusText(fixture.fixtureStatus)}
            </span>
          </div>
          {isAuthenticated && !finished && (
            <div className="pt-4 border-t border-border-color">
              <Button
                variant={isFollowing ? "secondary" : "primary"}
                onClick={handleFollow}
                disabled={followMutation.isPending || unfollowMutation.isPending}
              >
                {isFollowing ? "Follow 취소" : "Follow"}
              </Button>
            </div>
          )}
        </Card>

        {/* 실시간 이벤트 / 경기 기록 영역 */}
        <Card className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">
              {finished ? "경기 기록" : "실시간 이벤트"}
            </h2>
            {isFollowing && !finished && (
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  isConnected
                    ? "bg-green-100 text-green-800"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {isConnected ? "연결됨" : "연결 중..."}
              </span>
            )}
          </div>
          {finished ? (
            // 종료된 경기: fixture.events 필드 사용
            apiEvents.length === 0 ? (
              <p className="text-text-secondary">경기 기록이 없습니다.</p>
            ) : (
              <div className="space-y-3">
                {apiEvents.map((event, index) => renderApiEvent(event, index))}
              </div>
            )
          ) : !isFollowing ? (
            // 진행 중인 경기: Follow하지 않은 경우
            <p className="text-text-secondary">
              경기를 Follow하면 실시간 이벤트를 받을 수 있습니다.
            </p>
          ) : sseEvents.length === 0 ? (
            // 진행 중인 경기: Follow했지만 이벤트가 없는 경우
            <p className="text-text-secondary">
              {isConnected
                ? "아직 이벤트가 발생하지 않았습니다."
                : "연결 중..."}
            </p>
          ) : (
            <div className="space-y-3">
              {sseEvents.map((event, index) => renderSSEEvent(event, index))}
            </div>
          )}
        </Card>
      </div>
    </Layout>
  );
}
