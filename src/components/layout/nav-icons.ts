import { BookOpen, House, LayoutGrid, Mail, Newspaper, UserRound, type LucideIcon } from "lucide-react";
import type { NavKey } from "@/constants/navigation";

/** One icon per section, shared by the drawer, the tab bar and the footer. */
export const NAV_ICONS: Record<NavKey, LucideIcon> = {
  home: House,
  apps: LayoutGrid,
  blog: BookOpen,
  news: Newspaper,
  about: UserRound,
  contact: Mail,
};
