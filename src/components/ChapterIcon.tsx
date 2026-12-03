import {
  Compass,
  Feather,
  Gift,
  Heart,
  Home,
  Sparkles,
  Sun,
  Wind,
} from 'lucide-react';
import type {IconKind} from '../data/poemSteps';

interface ChapterIconProps {
  kind: IconKind;
  accentText: string;
  borderColor: string;
  surfaceBg: string;
  glowShadow: string;
}

export function ChapterIcon({
  kind,
  accentText,
  borderColor,
  surfaceBg,
  glowShadow,
}: ChapterIconProps) {
  const iconProps = {
    className: 'w-9 h-9 sm:w-11 sm:h-11 transition-transform duration-500',
    strokeWidth: 1.65,
    style: {color: accentText},
  };

  const renderIcon = () => {
    switch (kind) {
      case 'bird':
        return <Feather {...iconProps} />;
      case 'sun':
        return <Sun {...iconProps} />;
      case 'shelter':
        return <Home {...iconProps} />;
      case 'road':
        return <Compass {...iconProps} />;
      case 'star':
        return <Sparkles {...iconProps} />;
      case 'breeze':
        return <Wind {...iconProps} />;
      case 'heart':
        return <Heart {...iconProps} />;
      case 'gift':
        return <Gift {...iconProps} />;
    }
  };

  return (
    <div
      className="relative flex h-20 w-20 items-center justify-center rounded-full border backdrop-blur-xl transition-all duration-700 sm:h-24 sm:w-24"
      style={{
        backgroundColor: surfaceBg,
        borderColor,
        boxShadow: glowShadow,
      }}
      aria-hidden="true"
    >
      <div
        className="pointer-events-none absolute inset-1.5 rounded-full border opacity-35"
        style={{borderColor: accentText}}
      />
      {renderIcon()}
    </div>
  );
}
