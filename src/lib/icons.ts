import {
  Bot,
  CalendarDays,
  LayoutDashboard,
  MessageCircle,
  Puzzle,
  Settings,
  Shield,
  Star,
  Users,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  LayoutDashboard,
  Users,
  CalendarDays,
  Bot,
  Star,
  MessageCircle,
  Puzzle,
  Settings,
  Shield,
};

export function resolveIcon(name?: string | null): LucideIcon {
  if (name && ICONS[name]) return ICONS[name];
  return Puzzle;
}
