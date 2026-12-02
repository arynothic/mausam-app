import type { LucideIcon } from "lucide-react-native";
import type { PersonaId } from "@mausam/shared";
import Activity from "lucide-react-native/icons/activity";
import Bell from "lucide-react-native/icons/bell";
import Bookmark from "lucide-react-native/icons/bookmark";
import Calendar from "lucide-react-native/icons/calendar";
import Check from "lucide-react-native/icons/check";
import CheckCircle2 from "lucide-react-native/icons/circle-check";
import ChevronDown from "lucide-react-native/icons/chevron-down";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import Cloud from "lucide-react-native/icons/cloud";
import CloudDrizzle from "lucide-react-native/icons/cloud-drizzle";
import CloudMoon from "lucide-react-native/icons/cloud-moon";
import CloudSun from "lucide-react-native/icons/cloud-sun";
import Compass from "lucide-react-native/icons/compass";
import Droplets from "lucide-react-native/icons/droplets";
import Eye from "lucide-react-native/icons/eye";
import Footprints from "lucide-react-native/icons/footprints";
import Globe from "lucide-react-native/icons/globe";
import HelpCircle from "lucide-react-native/icons/circle-question-mark";
import Home from "lucide-react-native/icons/house";
import Info from "lucide-react-native/icons/info";
import LocateFixed from "lucide-react-native/icons/locate-fixed";
import MapPin from "lucide-react-native/icons/map-pin";
import Navigation from "lucide-react-native/icons/navigation";
import OctagonAlert from "lucide-react-native/icons/octagon-exclamation-point";
import Palette from "lucide-react-native/icons/palette";
import Plane from "lucide-react-native/icons/plane";
import RefreshCw from "lucide-react-native/icons/refresh-cw";
import Search from "lucide-react-native/icons/search";
import Settings from "lucide-react-native/icons/settings";
import Smartphone from "lucide-react-native/icons/smartphone";
import Sprout from "lucide-react-native/icons/sprout";
import Star from "lucide-react-native/icons/star";
import Sun from "lucide-react-native/icons/sun";
import Sunrise from "lucide-react-native/icons/sunrise";
import Sunset from "lucide-react-native/icons/sunset";
import Thermometer from "lucide-react-native/icons/thermometer";
import AlertTriangle from "lucide-react-native/icons/triangle-exclamation-point";
import Users from "lucide-react-native/icons/users";
import WifiOff from "lucide-react-native/icons/wifi-off";
import Wind from "lucide-react-native/icons/wind";
import X from "lucide-react-native/icons/x";

export const Icons = {
  Activity,
  AlertTriangle,
  Bell,
  Bookmark,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Cloud,
  CloudDrizzle,
  CloudMoon,
  CloudSun,
  Compass,
  Droplets,
  Eye,
  Footprints,
  Globe,
  HelpCircle,
  Home,
  Info,
  LocateFixed,
  MapPin,
  Navigation,
  OctagonAlert,
  Palette,
  Plane,
  RefreshCw,
  Search,
  Settings,
  Smartphone,
  Sprout,
  Star,
  Sun,
  Sunrise,
  Sunset,
  Thermometer,
  Users,
  WifiOff,
  Wind,
  X,
} as const;

export const PERSONA_ICONS: Record<PersonaId, LucideIcon> = {
  general: Compass,
  runner: Footprints,
  farmer: Sprout,
  parent: Users,
  traveller: Plane,
};
