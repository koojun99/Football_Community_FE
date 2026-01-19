import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAuthStore } from "@/store/authStore";
import { getErrorMessage } from "@/utils/errorHandler";
import Layout from "@/components/Layout";
import Input from "@/components/Input";
import Button from "@/components/Button";

interface LoginForm {
  email: string;
  password: string;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>();

  const onSubmit = async (data: LoginForm) => {
    setError("");
    setIsLoading(true);
    try {
      await login(data.email, data.password);
      navigate("/");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-md mx-auto">
        <div className="bg-background-white rounded-lg shadow-sm border border-border-color p-8">
          <h1 className="text-3xl font-bold text-center mb-8 text-text-primary">로그인</h1>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Input
              label="이메일"
              type="email"
              {...register("email", {
                required: "이메일을 입력해주세요",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "올바른 이메일 형식이 아닙니다",
                },
              })}
              error={errors.email?.message}
            />
            <Input
              label="비밀번호"
              type="password"
              {...register("password", {
                required: "비밀번호를 입력해주세요",
              })}
              error={errors.password?.message}
            />
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg mb-4">
                {error}
              </div>
            )}
            <Button type="submit" isLoading={isLoading} className="w-full">
              로그인
            </Button>
          </form>
          <p className="mt-6 text-center text-text-secondary">
            계정이 없으신가요?{" "}
            <Link to="/signup" className="text-primary-blue hover:text-primary-blue-hover font-medium">
              회원가입
            </Link>
          </p>
        </div>
      </div>
    </Layout>
  );
}
