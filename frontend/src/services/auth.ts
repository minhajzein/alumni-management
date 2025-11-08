import api from './api';
import type { ApiResponse, User, LoginCredentials, RegisterData } from '../types';

export const authService = {
  async login(credentials: LoginCredentials): Promise<{ user: User; accessToken: string }> {
    const response = await api.post<ApiResponse<{ user: User; accessToken: string }>>(
      '/auth/login',
      credentials
    );
    if (response.data.success && response.data.data) {
      localStorage.setItem('accessToken', response.data.data.accessToken);
      return response.data.data;
    }
    throw new Error(response.data.error || 'Login failed');
  },

  async register(data: RegisterData): Promise<{ user: User; accessToken: string }> {
    const response = await api.post<ApiResponse<{ user: User; accessToken: string }>>(
      '/auth/register',
      data
    );
    if (response.data.success && response.data.data) {
      localStorage.setItem('accessToken', response.data.data.accessToken);
      return response.data.data;
    }
    throw new Error(response.data.error || 'Registration failed');
  },

  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout');
    } finally {
      localStorage.removeItem('accessToken');
    }
  },

  async getMe(): Promise<User> {
    const response = await api.get<ApiResponse<{ user: User }>>('/auth/me');
    if (response.data.success && response.data.data) {
      return response.data.data.user;
    }
    throw new Error(response.data.error || 'Failed to get user');
  },

  async refreshToken(): Promise<string> {
    const response = await api.post<ApiResponse<{ accessToken: string }>>('/auth/refresh');
    if (response.data.success && response.data.data) {
      localStorage.setItem('accessToken', response.data.data.accessToken);
      return response.data.data.accessToken;
    }
    throw new Error(response.data.error || 'Token refresh failed');
  },
};

