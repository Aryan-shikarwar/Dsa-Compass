import {
  BookOpenIcon,
  CalendarIcon,
  CodeIcon,
  CompassIcon,
  LayersIcon,
  LockIcon,
  RotateCwIcon,
  SparklesIcon,
  TargetIcon,
  TimerIcon,
  TrendingUpIcon,
  TrophyIcon,
  UsersIcon,
} from "@/components/ui/icons";
import type { BranchedMenuItem, BranchedMenuSection } from "./BranchedMenu";

/**
 * Authoritative DSA Compass navigation hierarchy mapped strictly to real,
 * existing Next.js routes (no dead or invented /profile or /settings links).
 */
export const DSA_STANDALONE_NAV: BranchedMenuItem[] = [
  { id: "overview", label: "Overview", href: "/", icon: CompassIcon },
];

export const DSA_NAV_SECTIONS: BranchedMenuSection[] = [
  {
    id: "learn",
    label: "Learn",
    icon: BookOpenIcon,
    defaultOpen: true,
    items: [
      { id: "roadmaps", label: "Roadmaps", href: "/sheets", icon: LayersIcon, badge: "10" },
      { id: "problems", label: "Problem Catalogue", href: "/problems", icon: CodeIcon, badge: "450" },
      { id: "patterns", label: "Pattern Library", href: "/patterns", icon: BookOpenIcon, badge: "14" },
    ],
  },
  {
    id: "practice",
    label: "Practice",
    icon: TrophyIcon,
    defaultOpen: true,
    items: [
      { id: "competitive", label: "Competitive Arena", href: "/competitive", icon: TrophyIcon },
      { id: "interviews", label: "Mock Interviews", href: "/interviews", icon: TimerIcon },
      { id: "contests", label: "Virtual Contests", href: "/contests", icon: SparklesIcon },
      { id: "visualizer", label: "Algorithm Visualizer", href: "/visualizer", icon: CodeIcon },
    ],
  },
  {
    id: "review",
    label: "Review",
    icon: RotateCwIcon,
    defaultOpen: true,
    items: [
      { id: "revision", label: "Revision", href: "/revision", icon: RotateCwIcon },
    ],
  },
  {
    id: "insights",
    label: "Insights",
    icon: TrendingUpIcon,
    defaultOpen: false,
    items: [
      { id: "progress", label: "Progress", href: "/progress", icon: TrendingUpIcon },
      { id: "planner", label: "Study Planner", href: "/planner", icon: CalendarIcon },
      { id: "learning-insights", label: "Learning Insights", href: "/insights", icon: TargetIcon },
    ],
  },
];

export const DSA_ACCOUNT_LINKS: BranchedMenuItem[] = [
  { id: "dashboard", label: "Dashboard", href: "/dashboard", icon: UsersIcon },
  { id: "login", label: "Sign In", href: "/login", icon: LockIcon },
  { id: "signup", label: "Create Account", href: "/signup", icon: SparklesIcon },
];
