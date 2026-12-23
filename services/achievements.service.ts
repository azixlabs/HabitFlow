import { get } from "@/lib/api";
import type { Achievement, AchievementsResponse, LevelInfo, XpTransaction } from "@/types";

export const achievementsService = {
  list: () => get<AchievementsResponse>("/achievements"),
  recent: (limit = 4) => get<Achievement[]>("/achievements/recent", { limit }),
  xp: () => get<{ level: LevelInfo; transactions: XpTransaction[] }>("/achievements/xp"),
};
