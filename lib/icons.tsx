import { createElement } from "react";
import {
  Activity, Apple, Award, Banana, Bed, Bike, Book, BookOpen, Brain, Briefcase, Brush, CalendarCheck, CalendarRange,
  Camera, Carrot, Check, Circle, CigaretteOff, Code, Coffee, Crown, Droplets, Dumbbell, Feather, Flame, Flower2,
  Footprints, Gem, GlassWater, GraduationCap, Guitar, Headphones, Heart, HeartPulse, House, Languages, Laptop, Layers,
  Leaf, ListChecks, type LucideIcon, Medal, Mic, Moon, Mountain, Music, NotebookPen, Palette, PersonStanding,
  PiggyBank, Pill, Salad, Shapes, Smile, Sparkles, Sprout, Star, StretchHorizontal, Sun, Sunrise, Target, Timer,
  TrendingUp, Trophy, Wallet, Waves, Zap,
} from "lucide-react";

/**
 * Привычки и категории хранят имя иконки строкой (kebab-case, как в Lucide).
 * Здесь — соответствие имени компоненту и список иконок для выбора в форме.
 */
export const ICONS: Record<string, LucideIcon> = {
  activity: Activity, apple: Apple, award: Award, banana: Banana, bed: Bed, bike: Bike, book: Book,
  "book-open": BookOpen, brain: Brain, briefcase: Briefcase, brush: Brush, "calendar-check": CalendarCheck,
  "calendar-range": CalendarRange, camera: Camera, carrot: Carrot, check: Check, circle: Circle,
  "cigarette-off": CigaretteOff, code: Code, coffee: Coffee, crown: Crown, droplets: Droplets, dumbbell: Dumbbell,
  feather: Feather, flame: Flame, "flower-2": Flower2, footprints: Footprints, gem: Gem, "glass-water": GlassWater,
  "graduation-cap": GraduationCap, guitar: Guitar, headphones: Headphones, heart: Heart, "heart-pulse": HeartPulse,
  house: House, languages: Languages, laptop: Laptop, layers: Layers, leaf: Leaf, "list-checks": ListChecks,
  medal: Medal, mic: Mic, moon: Moon, mountain: Mountain, music: Music, "notebook-pen": NotebookPen,
  palette: Palette, "person-standing": PersonStanding, "piggy-bank": PiggyBank, pill: Pill, salad: Salad,
  shapes: Shapes, smile: Smile, sparkles: Sparkles, sprout: Sprout, star: Star,
  "stretch-horizontal": StretchHorizontal, sun: Sun, sunrise: Sunrise, target: Target, timer: Timer,
  "trending-up": TrendingUp, trophy: Trophy, wallet: Wallet, waves: Waves, zap: Zap,
};

/** Иконки, доступные для выбора в форме привычки (по смысловым группам). */
export const HABIT_ICON_OPTIONS = [
  "sunrise", "dumbbell", "bike", "footprints", "person-standing", "stretch-horizontal", "mountain", "waves",
  "heart-pulse", "glass-water", "droplets", "pill", "apple", "salad", "carrot", "coffee",
  "moon", "bed", "leaf", "brain", "smile", "flower-2", "sprout", "sun",
  "book-open", "languages", "graduation-cap", "code", "laptop", "notebook-pen", "list-checks", "timer",
  "target", "briefcase", "wallet", "piggy-bank", "music", "guitar", "palette", "camera",
  "headphones", "mic", "brush", "house", "cigarette-off", "heart", "zap", "star",
];

export const CATEGORY_ICON_OPTIONS = [
  "heart-pulse", "dumbbell", "graduation-cap", "target", "wallet", "sprout", "moon", "apple", "leaf", "shapes",
  "music", "palette", "briefcase", "house", "brain", "book-open", "code", "camera", "heart", "star",
];

export const ACHIEVEMENT_ICON_OPTIONS = [
  "footprints", "calendar-check", "trending-up", "calendar-range", "crown", "sparkles", "gem", "layers", "medal",
  "flame", "trophy", "star", "award", "zap", "target",
];

export function getIcon(name: string | null | undefined): LucideIcon {
  return (name && ICONS[name]) || Circle;
}

export function DynamicIcon({ name, className, strokeWidth = 1.75 }: { name: string; className?: string; strokeWidth?: number }) {
  return createElement(getIcon(name), { className, strokeWidth, "aria-hidden": true });
}
