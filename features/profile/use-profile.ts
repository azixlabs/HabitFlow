"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { errorMessage } from "@/lib/api";
import { qk } from "@/lib/query-keys";
import { profileService } from "@/services/profile.service";
import type { Profile, Session, UserSettings } from "@/types";

export function useProfile() {
  return useQuery({ queryKey: qk.profile, queryFn: profileService.get });
}

/** Синхронизирует кэш сессии после изменения профиля (имя, аватар, настройки). */
function useApplyProfile() {
  const qc = useQueryClient();
  return (profile: Profile) => {
    qc.setQueryData(qk.profile, profile);
    qc.setQueryData<Session | null>(qk.session, (s) => (s ? { ...s, user: profile.user, level: profile.level } : s));
  };
}

export function useUpdateSettings({ silent = false }: { silent?: boolean } = {}) {
  const apply = useApplyProfile();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<UserSettings>) => profileService.updateSettings(payload),
    onSuccess: (profile, payload) => {
      apply(profile);
      if (payload.timezone) qc.invalidateQueries();
      if (!silent) toast.success("Настройки сохранены");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
}

export function useUpdateProfile() {
  const apply = useApplyProfile();
  return useMutation({
    mutationFn: profileService.update,
    onSuccess: (p) => {
      apply(p);
      toast.success("Профиль обновлён");
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: profileService.changePassword,
    onSuccess: () => toast.success("Пароль изменён"),
  });
}

export function useAvatar() {
  const apply = useApplyProfile();
  const upload = useMutation({
    mutationFn: profileService.uploadAvatar,
    onSuccess: (p) => {
      apply(p);
      toast.success("Аватар обновлён");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const remove = useMutation({
    mutationFn: profileService.deleteAvatar,
    onSuccess: (p) => {
      apply(p);
      toast.success("Аватар удалён");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  return { upload, remove };
}
