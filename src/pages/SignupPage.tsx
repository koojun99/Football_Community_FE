import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { signup, checkEmailVerification } from "@/api/auth";
import { getErrorMessage } from "@/utils/errorHandler";
import Layout from "@/components/Layout";
import Input from "@/components/Input";
import Button from "@/components/Button";

interface SignupForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  username: string;
  bio?: string;
  phoneNumber?: string;
}

export default function SignupPage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [emailChecked, setEmailChecked] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignupForm>();

  const email = watch("email");

  const handleEmailCheck = async () => {
    if (!email || errors.email) {
      return;
    }
    try {
      const response = await checkEmailVerification(email);
      if (response.isSuccess) {
        setEmailChecked(true);
        setError("");
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const onSubmit = async (data: SignupForm) => {
    setError("");
    setIsLoading(true);
    try {
      if (!emailChecked) {
        setError("이메일 중복 확인을 해주세요");
        setIsLoading(false);
        return;
      }
      const { confirmPassword, ...signupData } = data;
      await signup(signupData);
      navigate("/login");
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
          <h1 className="text-3xl font-bold text-center mb-8 text-text-primary">회원가입</h1>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Input
              label="이름"
              {...register("name", {
                required: "이름을 입력해주세요",
              })}
              error={errors.name?.message}
            />
            <div>
              <Input
                label="이메일"
                type="email"
                {...register("email", {
                  required: "이메일을 입력해주세요",
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: "올바른 이메일 형식이 아닙니다",
                  },
                  onChange: () => setEmailChecked(false),
                })}
                error={errors.email?.message}
              />
              <Button
                type="button"
                variant="secondary"
                onClick={handleEmailCheck}
                disabled={!email || !!errors.email}
                className="mb-4"
              >
                중복 확인
              </Button>
              {emailChecked && (
                <p className="text-sm text-green-600 -mt-3 mb-4">
                  사용 가능한 이메일입니다
                </p>
              )}
            </div>
            <Input
              label="비밀번호"
              type="password"
              {...register("password", {
                required: "비밀번호를 입력해주세요",
                minLength: {
                  value: 8,
                  message: "비밀번호는 8자 이상이어야 합니다",
                },
              })}
              error={errors.password?.message}
            />
            <Input
              label="비밀번호 확인"
              type="password"
              {...register("confirmPassword", {
                required: "비밀번호 확인을 입력해주세요",
                validate: (value) => value === watch("password") || "비밀번호가 일치하지 않습니다",
              })}
              error={errors.confirmPassword?.message}
            />
            <Input
              label="사용자명"
              {...register("username", {
                required: "사용자명을 입력해주세요",
              })}
              error={errors.username?.message}
            />
            <Input
              label="소개 (선택)"
              {...register("bio")}
              error={errors.bio?.message}
            />
            <Input
              label="전화번호 (선택)"
              type="tel"
              {...register("phoneNumber")}
              error={errors.phoneNumber?.message}
            />
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg mb-4">
                {error}
              </div>
            )}
            <Button type="submit" isLoading={isLoading} className="w-full">
              회원가입
            </Button>
          </form>
          <p className="mt-6 text-center text-text-secondary">
            이미 계정이 있으신가요?{" "}
            <Link to="/login" className="text-primary-blue hover:text-primary-blue-hover font-medium">
              로그인
            </Link>
          </p>
        </div>
      </div>
    </Layout>
  );
}
