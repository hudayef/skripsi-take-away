/**
 * ===================================================
 * MODULE : Auth API Service
 * PURPOSE :
 * Encapsulates all authentication-related API calls.
 *
 * RESPONSIBILITY :
 * - Login
 * - Register
 * - Logout
 * - Get Profile (Me)
 * ===================================================
 */

import { apiClient } from "../axios";
import { User } from "@/types";

export interface LoginResponse {
  success: boolean;
  data: {
    user: User;
    accessToken: string;
    refreshToken: string;
  };
  message?: string;
  error?: string;
}

export interface RegisterResponse {
  success: boolean;
  data: {
    user: User;
    accessToken: string;
    refreshToken: string;
  };
  message?: string;
  error?: string;
}

export interface ProfileResponse {
  success: boolean;
  data: User;
  error?: string;
}

export const authApi = {
  login: async (credentials: any): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>("/auth/login", credentials);
    return response.data;
  },

  register: async (userData: any): Promise<RegisterResponse> => {
    const response = await apiClient.post<RegisterResponse>("/auth/register", userData);
    return response.data;
  },

  logout: async (): Promise<{ success: boolean }> => {
    const response = await apiClient.post<{ success: boolean }>("/auth/logout");
    return response.data;
  },

  getProfile: async (): Promise<ProfileResponse> => {
    const response = await apiClient.get<ProfileResponse>("/auth/me");
    return response.data;
  },
};
