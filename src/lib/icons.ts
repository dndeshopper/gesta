import {
  BarChart3,
  Bot,
  Calendar,
  CalendarDays,
  CreditCard,
  FileText,
  Globe,
  LayoutDashboard,
  LifeBuoy,
  Megaphone,
  MessageCircle,
  Puzzle,
  Receipt,
  Settings,
  Shield,
  Star,
  Target,
  UserPlus,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  LayoutDashboard,
  Users,
  UserPlus,
  CalendarDays,
  Calendar,
  Bot,
  Star,
  Target,
  MessageCircle,
  Globe,
  Puzzle,
  Settings,
  Shield,
  FileText,
  Receipt,
  Workflow,
  BarChart3,
  LifeBuoy,
  Megaphone,
  CreditCard,
};

export const MODULE_ICON_OPTIONS = Object.keys(ICONS);

export function resolveIcon(name?: string | null): LucideIcon {
  if (name && ICONS[name]) return ICONS[name];
  return Puzzle;
}
