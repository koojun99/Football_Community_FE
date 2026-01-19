import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import Button from "./Button";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background-gray">
      <header className="bg-background-white border-b border-border-color shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link
              to="/"
              className="text-2xl font-bold text-primary-blue hover:text-primary-blue-hover transition-colors"
            >
              MultiMatch
            </Link>
            <nav className="flex items-center gap-6">
              <Link
                to="/"
                className="text-text-primary hover:text-primary-blue transition-colors"
              >
                홈
              </Link>
              <Link
                to="/fixtures"
                className="text-text-primary hover:text-primary-blue transition-colors"
              >
                경기 일정
              </Link>
              <Link
                to="/wikis"
                className="text-text-primary hover:text-primary-blue transition-colors"
              >
                위키
              </Link>
              {isAuthenticated ? (
                <>
                  <Link
                    to="/favorites"
                    className="text-text-primary hover:text-primary-blue transition-colors"
                  >
                    즐겨찾기
                  </Link>
                  <Link
                    to="/profile"
                    className="text-text-primary hover:text-primary-blue transition-colors"
                  >
                    {user?.username || "프로필"}
                  </Link>
                  <Button variant="ghost" size="sm" onClick={handleLogout}>
                    로그아웃
                  </Button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-text-primary hover:text-primary-blue transition-colors"
                  >
                    로그인
                  </Link>
                  <Link to="/signup">
                    <Button variant="primary" size="sm">
                      회원가입
                    </Button>
                  </Link>
                </>
              )}
            </nav>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
      <footer className="bg-background-white border-t border-border-color mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-center text-text-secondary text-sm">
            &copy; 2026 MultiMatch. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
