import {
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Crown,
  DoorOpen,
  FileText,
  Globe,
  GraduationCap,
  Layers,
  LifeBuoy,
  MapPin,
  MessageCircle,
  Receipt,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Upload,
  Users,
  Zap,
  type LucideIcon,
} from 'lucide-react';

/**
 * Explicit registry — keeps the client bundle free of the full lucide icon set
 * while letting icons be referenced by name from the database (`service.icon`).
 */
const REGISTRY: Record<string, LucideIcon> = {
  users: Users,
  calendar: Calendar,
  layers: Layers,
  'graduation-cap': GraduationCap,
  crown: Crown,
  receipt: Receipt,
  globe: Globe,
  zap: Zap,
  'door-open': DoorOpen,
  clock: Clock,
  'shield-check': ShieldCheck,
  'message-circle': MessageCircle,
  'map-pin': MapPin,
  'bar-chart': BarChart3,
  upload: Upload,
  search: Search,
  'life-buoy': LifeBuoy,
  briefcase: BriefcaseBusiness,
  building: Building2,
  file: FileText,
  star: Star,
  sparkles: Sparkles,
  check: CheckCircle2,
  'arrow-right': ArrowRight,
};

export function Icon({
  name,
  className,
  size = 20,
}: {
  name?: string;
  className?: string;
  size?: number;
}) {
  const Component = (name && REGISTRY[name]) || BriefcaseBusiness;
  return <Component className={className} size={size} aria-hidden="true" />;
}
