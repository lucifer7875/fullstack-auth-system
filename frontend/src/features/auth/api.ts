import { apiClient } from '@/lib/api-client';
import type { ApiSuccess, Paginated, PublicUser } from '@/types/api';

type UserEnvelope = ApiSuccess<{ user: PublicUser }>;

const unwrap = <T>(response: { data: ApiSuccess<T> }): T => response.data.data;

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export const register = (input: RegisterInput) =>
  apiClient.post<UserEnvelope>('/auth/register', input).then(unwrap);

export const login = (input: LoginInput) =>
  apiClient.post<UserEnvelope>('/auth/login', input).then(unwrap);

export const logout = () => apiClient.post<ApiSuccess<null>>('/auth/logout').then(unwrap);

export const forgotPassword = (email: string) =>
  apiClient.post<ApiSuccess<null>>('/auth/forgot-password', { email }).then(unwrap);

export const resetPassword = (token: string, password: string) =>
  apiClient.post<ApiSuccess<null>>('/auth/reset-password', { token, password }).then(unwrap);

export const verifyEmail = (token: string) =>
  apiClient.post<ApiSuccess<null>>('/auth/verify-email', { token }).then(unwrap);

export const resendVerification = () =>
  apiClient.post<ApiSuccess<null>>('/auth/resend-verification').then(unwrap);

export const getCurrentUser = () =>
  apiClient.get<UserEnvelope>('/users/me').then((response) => unwrap(response).user);

export const listUsers = (page: number, limit: number) =>
  apiClient
    .get<ApiSuccess<Paginated<PublicUser>>>('/users', { params: { page, limit } })
    .then(unwrap);
