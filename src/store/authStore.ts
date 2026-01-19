import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MyProfile } from "@/types";
import * as authAPI from "@/api/auth";
import { tokenStorage } from "@/lib/axios";

interface AuthState {
  isAuthenticated: boolean;
  user: MyProfile | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: MyProfile | null) => void;
  updateProfile: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,

      login: async (email: string, password: string) => {
        try {
          const response = await authAPI.login({ email, password });
          
          if (!response.isSuccess || !response.data) {
            throw new Error(response.message || "로그인에 실패했습니다.");
          }
          
          const { accessToken, refreshToken } = response.data;
          
          if (!accessToken || !refreshToken) {
            throw new Error("토큰을 받아오지 못했습니다.");
          }
          
          tokenStorage.setAccessToken(accessToken);
          tokenStorage.setRefreshToken(refreshToken);

          // 프로필 정보 가져오기
          const profileResponse = await authAPI.getMyProfile();
          
          if (!profileResponse.isSuccess || !profileResponse.data) {
            throw new Error(profileResponse.message || "프로필 정보를 가져오지 못했습니다.");
          }
          
          set({
            isAuthenticated: true,
            user: profileResponse.data,
          });
        } catch (error) {
          console.error("[Auth Store] Login error:", error);
          throw error;
        }
      },

      logout: () => {
        tokenStorage.clearTokens();
        set({
          isAuthenticated: false,
          user: null,
        });
      },

      setUser: (user: MyProfile | null) => {
        set({ user, isAuthenticated: !!user });
      },

      updateProfile: async () => {
        try {
          const response = await authAPI.getMyProfile();
          set({ user: response.data! });
        } catch (error) {
          throw error;
        }
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        user: state.user,
      }),
    }
  )
);
