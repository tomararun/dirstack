import {
  BarChart3,
  BookOpen,
  Bot,
  Code,
  DollarSign,
  FolderOpen,
  GraduationCap,
  Image,
  Layers,
  Megaphone,
  MessageSquare,
  Newspaper,
  Palette,
  PenTool,
  Rocket,
  Search,
  Shield,
  Sparkles,
  Video,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";

// Icons that directories and categories can pick by name. Names are stored in
// the database, so only add to this list; removing one falls back to Layers.
export const ICONS: Record<string, LucideIcon> = {
  BarChart3,
  BookOpen,
  Bot,
  Code,
  DollarSign,
  FolderOpen,
  GraduationCap,
  Image,
  Layers,
  Megaphone,
  MessageSquare,
  Newspaper,
  Palette,
  PenTool,
  Rocket,
  Search,
  Shield,
  Sparkles,
  Video,
  Workflow,
  Zap,
};

export const ICON_NAMES = Object.keys(ICONS);

interface DynamicIconProps {
  name: string;
  className?: string;
  style?: React.CSSProperties;
}

export function DynamicIcon({ name, className, style }: DynamicIconProps) {
  const Icon = ICONS[name] ?? Layers;
  return <Icon className={className} style={style} aria-hidden />;
}
