import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getUpcomingFixtures, getPastFixtures, getFollowedFixtures, getTeamFixtures } from "@/api/fixture";
import { useAuthStore } from "@/store/authStore";
import Layout from "@/components/Layout";
import Card from "@/components/Card";
import Loading from "@/components/Loading";
import Input from "@/components/Input";
import Select from "@/components/Select";
import { FixtureStatus, Fixture } from "@/types";
import { Link } from "react-router-dom";
import Button from "@/components/Button";
import { PREMIER_LEAGUE_BIG_6 } from "@/constants/football";

type TabType = "upcoming" | "past" | "followed" | "team";

export default function FixturePage() {
  const { isAuthenticated } = useAuthStore();
  const [activeTab, setActiveTab] = useState<TabType>("upcoming");
  const [leagueId] = useState<number>(39); // 프리미어리그 기본값
  const [teamId, setTeamId] = useState<number | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState<string>("");

  const teamOptions = PREMIER_LEAGUE_BIG_6.map((team) => ({
    value: team.id.toString(),
    label: team.name,
  }));

  const { data: upcomingData, isLoading: upcomingLoading } = useQuery({
    queryKey: ["upcomingFixtures", leagueId],
    queryFn: () => getUpcomingFixtures(leagueId, "Asia/Seoul"),
  });

  const { data: pastData, isLoading: pastLoading } = useQuery({
    queryKey: ["pastFixtures", leagueId],
    queryFn: () => getPastFixtures(leagueId, "Asia/Seoul", 10),
  });

  const { data: followedData, isLoading: followedLoading } = useQuery({
    queryKey: ["followedFixtures"],
    queryFn: getFollowedFixtures,
    enabled: isAuthenticated,
  });

  const { data: teamData, isLoading: teamLoading } = useQuery({
    queryKey: ["teamFixtures", teamId],
    queryFn: () => getTeamFixtures(teamId!),
    enabled: activeTab === "team" && teamId !== null && teamId > 0,
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("ko-KR", {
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

  const getStatusColor = (status: FixtureStatus) => {
    if (status === FixtureStatus.FT || status === FixtureStatus.AET || status === FixtureStatus.PEN) {
      return "text-text-secondary";
    }
    if (status === FixtureStatus.LIVE || status === FixtureStatus.H1 || status === FixtureStatus.H2) {
      return "text-red-600 font-semibold";
    }
    return "text-primary-blue";
  };

  const renderFixtureCard = (fixture: Fixture) => (
    <Link key={fixture.fixtureId} to={`/fixtures/${fixture.fixtureId}`}>
      <Card className="hover:shadow-md transition-shadow">
        <div className="mb-2">
          <span className="text-sm text-text-secondary">{fixture.league}</span>
        </div>
        <div className="flex items-center justify-between mb-2">
          <div className="flex-1 text-right font-medium">{fixture.homeTeam}</div>
          <div className="mx-4 text-2xl font-bold text-primary-blue">
            {fixture.scores.homeTeamScore !== null ? fixture.scores.homeTeamScore : "-"} :{" "}
            {fixture.scores.awayTeamScore !== null ? fixture.scores.awayTeamScore : "-"}
          </div>
          <div className="flex-1 font-medium">{fixture.awayTeam}</div>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-secondary">{formatDate(fixture.fixtureDate)}</span>
          <span className={getStatusColor(fixture.fixtureStatus)}>
            {getStatusText(fixture.fixtureStatus)}
          </span>
        </div>
      </Card>
    </Link>
  );

  const upcomingFixtures = upcomingData?.data?.fixtures || [];
  const pastFixtures = pastData?.data?.fixtures || [];
  const followedFixtures = followedData?.data?.fixtures || [];
  const teamFixtures = teamData?.data?.fixtures || [];

  const handleTeamIdSubmit = () => {
    if (selectedTeamId) {
      setTeamId(Number(selectedTeamId));
    } else {
      alert("팀을 선택해주세요.");
    }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-text-primary">경기 일정</h1>

        {/* 탭 메뉴 */}
        <div className="flex gap-4 mb-6 border-b border-border-color">
          <button
            onClick={() => setActiveTab("upcoming")}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === "upcoming"
                ? "text-primary-blue border-b-2 border-primary-blue"
                : "text-text-secondary hover:text-primary-blue"
            }`}
          >
            예정된 경기
          </button>
          <button
            onClick={() => setActiveTab("past")}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === "past"
                ? "text-primary-blue border-b-2 border-primary-blue"
                : "text-text-secondary hover:text-primary-blue"
            }`}
          >
            과거 경기
          </button>
          {isAuthenticated && (
            <button
              onClick={() => setActiveTab("followed")}
              className={`px-4 py-2 font-medium transition-colors ${
                activeTab === "followed"
                  ? "text-primary-blue border-b-2 border-primary-blue"
                  : "text-text-secondary hover:text-primary-blue"
              }`}
            >
              Follow한 경기
            </button>
          )}
          <button
            onClick={() => setActiveTab("team")}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === "team"
                ? "text-primary-blue border-b-2 border-primary-blue"
                : "text-text-secondary hover:text-primary-blue"
            }`}
          >
            팀별 경기일정
          </button>
        </div>

        {/* 콘텐츠 영역 */}
        {activeTab === "upcoming" && (
          <div>
            {upcomingLoading ? (
              <Loading className="py-12" />
            ) : upcomingFixtures.length === 0 ? (
              <Card>
                <p className="text-center text-text-secondary py-8">예정된 경기가 없습니다.</p>
              </Card>
            ) : (
              <div className="space-y-4">
                {upcomingFixtures.map(renderFixtureCard)}
              </div>
            )}
          </div>
        )}

        {activeTab === "past" && (
          <div>
            {pastLoading ? (
              <Loading className="py-12" />
            ) : pastFixtures.length === 0 ? (
              <Card>
                <p className="text-center text-text-secondary py-8">과거 경기 기록이 없습니다.</p>
              </Card>
            ) : (
              <div className="space-y-4">
                {pastFixtures.map(renderFixtureCard)}
              </div>
            )}
          </div>
        )}

        {activeTab === "followed" && (
          <div>
            {!isAuthenticated ? (
              <Card>
                <p className="text-center text-text-secondary py-8">
                  Follow한 경기를 보려면 로그인이 필요합니다.
                </p>
              </Card>
            ) : followedLoading ? (
              <Loading className="py-12" />
            ) : followedFixtures.length === 0 ? (
              <Card>
                <p className="text-center text-text-secondary py-8">Follow한 경기가 없습니다.</p>
              </Card>
            ) : (
              <div className="space-y-4">
                {followedFixtures.map(renderFixtureCard)}
              </div>
            )}
          </div>
        )}

        {activeTab === "team" && (
          <div>
            <Card className="mb-6">
              <div className="flex gap-4 items-end">
                <div className="flex-1">
                  <Select
                    label="팀 선택"
                    value={selectedTeamId}
                    onChange={(e) => setSelectedTeamId(e.target.value)}
                    options={teamOptions}
                  />
                </div>
                <Button onClick={handleTeamIdSubmit} disabled={!selectedTeamId}>
                  조회
                </Button>
              </div>
            </Card>
            {teamId === null ? (
              <Card>
                <p className="text-center text-text-secondary py-8">
                  팀을 선택하고 조회 버튼을 클릭하세요.
                </p>
              </Card>
            ) : teamLoading ? (
              <Loading className="py-12" />
            ) : teamFixtures.length === 0 ? (
              <Card>
                <p className="text-center text-text-secondary py-8">
                  선택한 팀의 경기 일정이 없습니다.
                </p>
              </Card>
            ) : (
              <div className="space-y-4">
                {teamFixtures.map(renderFixtureCard)}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
