import {
  Anchor, ArrowLeft, ArrowRight, Award, Bell, Calculator, CalendarDays, Check, Clock, Cloud, Compass, Crown,
  Eraser, FileText, Flame, Gamepad2, Gem, Grid3x3, Hand, Hash, Heart, Info, Layers, Leaf, Lightbulb,
  ListOrdered, Lock, Medal, Menu, Moon, Mountain, Music, Palette, Pause, Pencil, Play, Puzzle, Rocket,
  RotateCcw, Scissors, Search, Settings, Snowflake, Star, Sun, Target, TriangleAlert, Trophy, Type, User,
  Volume2, VolumeX, X, Zap,
} from 'lucide-react';

// Explicit imports keep unused icons out of the bundle.
const ICONS = {
  Anchor, ArrowLeft, ArrowRight, Award, Bell, Calculator, CalendarDays, Check, Clock, Cloud, Compass, Crown,
  Eraser, FileText, Flame, Gamepad2, Gem, Grid3x3, Hand, Hash, Heart, Info, Layers, Leaf, Lightbulb,
  ListOrdered, Lock, Medal, Menu, Moon, Mountain, Music, Palette, Pause, Pencil, Play, Puzzle, Rocket,
  RotateCcw, Scissors, Search, Settings, Snowflake, Star, Sun, Target, TriangleAlert, Trophy, Type, User,
  Volume2, VolumeX, X, Zap,
};

export default function Icon({ name, size = 20, ...props }) {
  const Component = ICONS[name] ?? Info;
  return <Component size={size} aria-hidden="true" {...props} />;
}
