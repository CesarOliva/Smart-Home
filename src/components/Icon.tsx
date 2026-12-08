import {
  AudioLines,
  DoorClosed,
  DoorOpen,
  Fan,
  House,
  Lightbulb,
  Moon,
  Sun,
  type LucideIcon,
} from "lucide-react";

const icons = {
  door: DoorClosed,
  doorOpen: DoorOpen,
  fan: Fan,
  light: Lightbulb,
  voice: AudioLines,
  home: House,
  moon: Moon,
  sun: Sun,
} satisfies Record<string, LucideIcon>;

type IconProps = {
  name: keyof typeof icons;
  className?: string;
};

export function Icon({ name, className }: IconProps) {
  const Glyph = icons[name];
  return <Glyph aria-hidden="true" className={className} strokeWidth={1.7} />;
}
