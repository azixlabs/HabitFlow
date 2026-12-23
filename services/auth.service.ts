import { get, post } from "@/lib/api";
import type { Session } from "@/types";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload extends LoginPayload {
  first_name: string;
  last_name?: string;
  timezone?: string;
}

export const authService = {
  me: () => get<Session>("/auth/me"),
  login: (payload: LoginPayload) => post<Session>("/auth/login", payload),
  register: (payload: RegisterPayload) => post<Session>("/auth/register", payload),
  logout: () => post<null>("/auth/logout"),
};
