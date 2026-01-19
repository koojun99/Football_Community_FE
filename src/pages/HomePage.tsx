import Layout from "@/components/Layout";
import { Link } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import Button from "@/components/Button";
import Card from "@/components/Card";

export default function HomePage() {
  const { isAuthenticated } = useAuthStore();

  return (
    <Layout>
      <div className="text-center py-12">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 text-text-primary">
          MultiMatch에 오신 것을 환영합니다
        </h1>
        <p className="text-xl text-text-secondary mb-8">
          축구 팬들을 위한 커뮤니티 플랫폼
        </p>
        <div className="flex gap-4 justify-center">
          <Link to="/fixtures">
            <Button size="lg">경기 일정 보기</Button>
          </Link>
          <Link to="/wikis">
            <Button variant="secondary" size="lg">위키</Button>
          </Link>
          {isAuthenticated && (
            <Link to="/favorites">
              <Button variant="secondary" size="lg">즐겨찾기</Button>
            </Link>
          )}
        </div>
      </div>
      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-6 text-text-primary">주요 기능</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <h3 className="text-xl font-semibold mb-2 text-text-primary">경기 정보</h3>
            <p className="text-text-secondary">
              예정된 경기와 과거 경기 기록을 확인하고, 관심 있는 경기를 Follow하세요
            </p>
          </Card>
          <Card>
            <h3 className="text-xl font-semibold mb-2 text-text-primary">실시간 이벤트</h3>
            <p className="text-text-secondary">
              Follow한 경기의 실시간 이벤트(골, 카드, 교체 등)를 받아보세요
            </p>
          </Card>
          <Card>
            <h3 className="text-xl font-semibold mb-2 text-text-primary">위키</h3>
            <p className="text-text-secondary">
              팀과 리그에 대한 정보를 위키에서 확인하고, 댓글로 소통하세요
            </p>
          </Card>
          <Card>
            <h3 className="text-xl font-semibold mb-2 text-text-primary">즐겨찾기</h3>
            <p className="text-text-secondary">
              관심 있는 팀과 리그를 즐겨찾기하여 빠르게 접근하세요
            </p>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
