import { del, get, http, put } from "@/lib/api";
import type { ApiSuccess, Profile, UserSettings } from "@/types";

export const profileService = {
  get: () => get<Profile>("/profile"),
  update: (payload: { first_name: string; last_name?: string; email: string }) => put<Profile>("/profile", payload),
  changePassword: (payload: { current_password: string; new_password: string }) => put<null>("/profile/password", payload),
  updateSettings: (payload: Partial<UserSettings>) => put<Profile>("/profile/settings", payload),
  uploadAvatar: async (file: File) => {
    const form = new FormData();
    form.append("avatar", file);
    const res = await http.post<ApiSuccess<Profile>>("/profile/avatar", form);
    return res.data.data;
  },
  deleteAvatar: () => del<Profile>("/profile/avatar"),
};
