import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getMyProfile, changePassword } from "@/api/auth";
import { updateProfile, deleteMember } from "@/api/member";
import { getErrorMessage } from "@/utils/errorHandler";
import { useAuthStore } from "@/store/authStore";
import Layout from "@/components/Layout";
import Card from "@/components/Card";
import Input from "@/components/Input";
import Button from "@/components/Button";
import Loading from "@/components/Loading";

interface ProfileForm {
  name?: string;
  username?: string;
  bio?: string;
  phoneNumber?: string;
}

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export default function ProfilePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, logout, updateProfile: updateAuthProfile } = useAuthStore();
  const [error, setError] = useState<string>("");
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const { data: profileData, isLoading } = useQuery({
    queryKey: ["myProfile"],
    queryFn: getMyProfile,
  });

  const updateMutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: async () => {
      await updateAuthProfile();
      queryClient.invalidateQueries({ queryKey: ["myProfile"] });
      setError("");
    },
    onError: (err) => {
      setError(getErrorMessage(err));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteMember,
    onSuccess: () => {
      logout();
      navigate("/");
    },
  });

  const passwordMutation = useMutation({
    mutationFn: changePassword,
    onSuccess: () => {
      setShowPasswordForm(false);
      setError("");
      alert("비밀번호가 변경되었습니다");
    },
    onError: (err) => {
      setError(getErrorMessage(err));
    },
  });

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
  } = useForm<ProfileForm>({
    defaultValues: {
      name: profileData?.data?.name,
      username: profileData?.data?.username,
      bio: profileData?.data?.bio,
      phoneNumber: profileData?.data?.phoneNumber,
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    watch,
    formState: { errors: passwordErrors },
    reset: resetPasswordForm,
  } = useForm<PasswordForm>();

  if (isLoading) {
    return (
      <Layout>
        <Loading className="py-12" />
      </Layout>
    );
  }

  const profile = profileData?.data || user;

  if (!profile) {
    return (
      <Layout>
        <Card>
          <p className="text-center text-text-secondary py-8">프로필을 불러올 수 없습니다.</p>
        </Card>
      </Layout>
    );
  }

  const onProfileSubmit = (data: ProfileForm) => {
    updateMutation.mutate(data);
  };

  const onPasswordSubmit = (data: PasswordForm) => {
    passwordMutation.mutate({
      currentPassword: data.currentPassword,
      newPassword: data.newPassword,
    });
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-text-primary">프로필</h1>

        <Card className="mb-6">
          <h2 className="text-xl font-semibold mb-4 text-text-primary">회원 정보</h2>
          <form onSubmit={handleProfileSubmit(onProfileSubmit)}>
            <Input
              label="이름"
              defaultValue={profile.name}
              {...registerProfile("name")}
            />
            <Input
              label="사용자명"
              defaultValue={profile.username}
              {...registerProfile("username")}
            />
            <Input
              label="이메일"
              defaultValue={profile.email}
              disabled
            />
            <Input
              label="소개"
              defaultValue={profile.bio || ""}
              {...registerProfile("bio")}
            />
            <Input
              label="전화번호"
              defaultValue={profile.phoneNumber || ""}
              {...registerProfile("phoneNumber")}
            />
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg mb-4">
                {error}
              </div>
            )}
            <Button type="submit" isLoading={updateMutation.isPending}>
              정보 수정
            </Button>
          </form>
        </Card>

        <Card className="mb-6">
          <h2 className="text-xl font-semibold mb-4 text-text-primary">비밀번호 변경</h2>
          {!showPasswordForm ? (
            <Button variant="secondary" onClick={() => setShowPasswordForm(true)}>
              비밀번호 변경
            </Button>
          ) : (
            <form onSubmit={handlePasswordSubmit(onPasswordSubmit)}>
              <Input
                label="현재 비밀번호"
                type="password"
                {...registerPassword("currentPassword", {
                  required: "현재 비밀번호를 입력해주세요",
                })}
                error={passwordErrors.currentPassword?.message}
              />
              <Input
                label="새 비밀번호"
                type="password"
                {...registerPassword("newPassword", {
                  required: "새 비밀번호를 입력해주세요",
                  minLength: {
                    value: 8,
                    message: "비밀번호는 8자 이상이어야 합니다",
                  },
                })}
                error={passwordErrors.newPassword?.message}
              />
              <Input
                label="새 비밀번호 확인"
                type="password"
                {...registerPassword("confirmPassword", {
                  required: "비밀번호 확인을 입력해주세요",
                  validate: (value) =>
                    value === watch("newPassword") || "비밀번호가 일치하지 않습니다",
                })}
                error={passwordErrors.confirmPassword?.message}
              />
              <div className="flex gap-4 mt-4">
                <Button type="submit" isLoading={passwordMutation.isPending}>
                  변경하기
                </Button>
                <Button
                  variant="secondary"
                  type="button"
                  onClick={() => {
                    setShowPasswordForm(false);
                    resetPasswordForm();
                    setError("");
                  }}
                >
                  취소
                </Button>
              </div>
            </form>
          )}
        </Card>

        <Card>
          <h2 className="text-xl font-semibold mb-4 text-red-600">위험한 작업</h2>
          <Button
            variant="danger"
            onClick={() => {
              if (
                window.confirm(
                  "정말 탈퇴하시겠습니까? 이 작업은 되돌릴 수 없습니다."
                )
              ) {
                deleteMutation.mutate();
              }
            }}
            isLoading={deleteMutation.isPending}
          >
            회원 탈퇴
          </Button>
        </Card>
      </div>
    </Layout>
  );
}
