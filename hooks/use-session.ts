"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { ApiError, setCsrfToken } from "@/lib/api";
import { qk } from "@/lib/query-keys";
import { authService, type LoginPayload, type RegisterPayload } from "@/services/auth.service";
import type { Session } from "@/types";

/**
 * Текущая сессия. 401 — штатная ситуация (пользователь не вошёл), поэтому
 * возвращаем null, а не ошибку.
 */
export function useSession() {
  return useQuery<Session | null>({
    queryKey: qk.session,
    queryFn: async () => {
      try {
        const session = await authService.me();
        setCsrfToken(session.csrf_token);
        return session;
      } catch (e) {
        if (e instanceof ApiError && (e.status === 401 || e.status === 403)) return null;
        throw e;
      }
    },
    staleTime: 60_000,
    retry: (count, e) => !(e instanceof ApiError && e.status > 0) && count < 2,
  });
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: LoginPayload) => authService.login(payload),
    onSuccess: (session) => {
      qc.clear();
      qc.setQueryData(qk.session, session);
    },
  });
}

export function useRegister() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: RegisterPayload) => authService.register(payload),
    onSuccess: (session) => {
      qc.clear();
      qc.setQueryData(qk.session, session);
    },
  });
}

export function useLogout() {
  const qc = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      setCsrfToken(null);
      qc.clear();
      qc.setQueryData(qk.session, null);
      router.replace("/login");
    },
  });
}
