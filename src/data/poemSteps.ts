export type ParticleKind =
  | 'goldenWelcome'
  | 'cyanFeathers'
  | 'goldenSparks'
  | 'raindrops'
  | 'aurora'
  | 'starlight'
  | 'breeze'
  | 'hearts'
  | 'celebration';

export type IconKind =
  | 'bird'
  | 'sun'
  | 'shelter'
  | 'road'
  | 'star'
  | 'breeze'
  | 'heart'
  | 'gift';

export interface ChapterPalette {
  bgColor: string;
  radialPrimary: string;
  radialSecondary: string;
  surfaceBg: string;
  borderColor: string;
  glowShadow: string;
  accentText: string;
  buttonGradient: string;
  buttonText: string;
  particleColor: string;
  particleSecondary: string;
}

export interface PoemStep {
  id: number;
  tag: string;
  text: string;
  buttonText: string;
  particleType: ParticleKind;
  icon: IconKind;
  palette: ChapterPalette;
}

export const WELCOME_PALETTE: ChapterPalette = {
  bgColor: '#0e0b08',
  radialPrimary: 'rgba(245, 158, 11, 0.22)',
  radialSecondary: 'rgba(251, 191, 36, 0.12)',
  surfaceBg: 'rgba(24, 19, 14, 0.72)',
  borderColor: 'rgba(251, 191, 36, 0.26)',
  glowShadow: '0 24px 64px -12px rgba(245, 158, 11, 0.22)',
  accentText: '#fde68a',
  buttonGradient: 'linear-gradient(135deg, #fde68a 0%, #f59e0b 55%, #d97706 100%)',
  buttonText: '#1c1104',
  particleColor: '#fbbf24',
  particleSecondary: '#fde68a',
};

export const FINALE_PALETTE: ChapterPalette = {
  bgColor: '#04131c',
  radialPrimary: 'rgba(34, 211, 238, 0.20)',
  radialSecondary: 'rgba(251, 191, 36, 0.14)',
  surfaceBg: 'rgba(8, 24, 34, 0.74)',
  borderColor: 'rgba(103, 232, 249, 0.28)',
  glowShadow: '0 24px 64px -12px rgba(34, 211, 238, 0.24)',
  accentText: '#a5f3fc',
  buttonGradient: 'linear-gradient(135deg, #67e8f9 0%, #2dd4bf 55%, #fbbf24 100%)',
  buttonText: '#04131c',
  particleColor: '#67e8f9',
  particleSecondary: '#fde68a',
};

export const POEM_STEPS: PoemStep[] = [
  {
    id: 1,
    tag: 'Morning Song',
    text: 'If I were a bird, I’d sing you a song when your morning starts.',
    buttonText: 'Feel the Warmth',
    particleType: 'cyanFeathers',
    icon: 'bird',
    palette: {
      bgColor: '#05151d',
      radialPrimary: 'rgba(34, 211, 238, 0.22)',
      radialSecondary: 'rgba(253, 224, 71, 0.10)',
      surfaceBg: 'rgba(8, 27, 36, 0.72)',
      borderColor: 'rgba(34, 211, 238, 0.28)',
      glowShadow: '0 20px 56px -12px rgba(34, 211, 238, 0.28)',
      accentText: '#67e8f9',
      buttonGradient: 'linear-gradient(135deg, #a5f3fc 0%, #22d3ee 50%, #2dd4bf 100%)',
      buttonText: '#041720',
      particleColor: '#22d3ee',
      particleSecondary: '#bae6fd',
    },
  },
  {
    id: 2,
    tag: 'Warm Sunshine',
    text: 'If I were the sunshine, I’d warm up your coldest days.',
    buttonText: 'Find Shelter',
    particleType: 'goldenSparks',
    icon: 'sun',
    palette: {
      bgColor: '#171006',
      radialPrimary: 'rgba(251, 191, 36, 0.24)',
      radialSecondary: 'rgba(251, 146, 60, 0.14)',
      surfaceBg: 'rgba(28, 20, 9, 0.72)',
      borderColor: 'rgba(251, 191, 36, 0.30)',
      glowShadow: '0 20px 56px -12px rgba(245, 158, 11, 0.28)',
      accentText: '#fde68a',
      buttonGradient: 'linear-gradient(135deg, #fef08a 0%, #fbbf24 55%, #f97316 100%)',
      buttonText: '#1c1003',
      particleColor: '#fbbf24',
      particleSecondary: '#fdba74',
    },
  },
  {
    id: 3,
    tag: 'Safe Haven',
    text: 'If I were a shelter, I’d keep you safe from every storm.',
    buttonText: 'Follow the Path',
    particleType: 'raindrops',
    icon: 'shelter',
    palette: {
      bgColor: '#061424',
      radialPrimary: 'rgba(56, 189, 248, 0.22)',
      radialSecondary: 'rgba(99, 102, 241, 0.14)',
      surfaceBg: 'rgba(9, 23, 40, 0.74)',
      borderColor: 'rgba(56, 189, 248, 0.28)',
      glowShadow: '0 20px 56px -12px rgba(56, 189, 248, 0.28)',
      accentText: '#7dd3fc',
      buttonGradient: 'linear-gradient(135deg, #bae6fd 0%, #38bdf8 55%, #60a5fa 100%)',
      buttonText: '#041221',
      particleColor: '#38bdf8',
      particleSecondary: '#93c5fd',
    },
  },
  {
    id: 4,
    tag: 'Guided Path',
    text: 'If I were a road, I’d lead you straight to your dreams.',
    buttonText: 'Look Up',
    particleType: 'aurora',
    icon: 'road',
    palette: {
      bgColor: '#041918',
      radialPrimary: 'rgba(45, 212, 191, 0.22)',
      radialSecondary: 'rgba(52, 211, 153, 0.14)',
      surfaceBg: 'rgba(7, 30, 29, 0.72)',
      borderColor: 'rgba(45, 212, 191, 0.28)',
      glowShadow: '0 20px 56px -12px rgba(20, 184, 166, 0.28)',
      accentText: '#5eead4',
      buttonGradient: 'linear-gradient(135deg, #99f6e4 0%, #2dd4bf 55%, #34d399 100%)',
      buttonText: '#031917',
      particleColor: '#2dd4bf',
      particleSecondary: '#6ee7b7',
    },
  },
  {
    id: 5,
    tag: 'Guiding Star',
    text: 'If I were a star, I’d light up your darkest nights.',
    buttonText: 'Feel the Breeze',
    particleType: 'starlight',
    icon: 'star',
    palette: {
      bgColor: '#070e22',
      radialPrimary: 'rgba(125, 211, 252, 0.20)',
      radialSecondary: 'rgba(167, 139, 250, 0.16)',
      surfaceBg: 'rgba(12, 19, 42, 0.74)',
      borderColor: 'rgba(165, 180, 252, 0.28)',
      glowShadow: '0 20px 56px -12px rgba(129, 140, 248, 0.28)',
      accentText: '#c7d2fe',
      buttonGradient: 'linear-gradient(135deg, #e0e7ff 0%, #7dd3fc 50%, #a78bfa 100%)',
      buttonText: '#070b1d',
      particleColor: '#bae6fd',
      particleSecondary: '#c4b5fd',
    },
  },
  {
    id: 6,
    tag: 'Gentle Breeze',
    text: 'If I were a breeze, I’d wipe away every tear you shed.',
    buttonText: 'Look Beside You',
    particleType: 'breeze',
    icon: 'breeze',
    palette: {
      bgColor: '#051a1d',
      radialPrimary: 'rgba(94, 234, 212, 0.22)',
      radialSecondary: 'rgba(103, 232, 249, 0.12)',
      surfaceBg: 'rgba(8, 30, 34, 0.72)',
      borderColor: 'rgba(94, 234, 212, 0.28)',
      glowShadow: '0 20px 56px -12px rgba(52, 211, 153, 0.26)',
      accentText: '#99f6e4',
      buttonGradient: 'linear-gradient(135deg, #ccfbf1 0%, #5eead4 55%, #22d3ee 100%)',
      buttonText: '#04181a',
      particleColor: '#5eead4',
      particleSecondary: '#a5f3fc',
    },
  },
  {
    id: 7,
    tag: 'Unwavering Bond',
    text: 'And if I am just a friend, I would be the one who never leaves your side,',
    buttonText: 'Everlasting Thanks',
    particleType: 'hearts',
    icon: 'heart',
    palette: {
      bgColor: '#190b18',
      radialPrimary: 'rgba(251, 113, 133, 0.22)',
      radialSecondary: 'rgba(253, 186, 116, 0.14)',
      surfaceBg: 'rgba(30, 14, 29, 0.74)',
      borderColor: 'rgba(251, 113, 133, 0.30)',
      glowShadow: '0 20px 56px -12px rgba(244, 63, 94, 0.28)',
      accentText: '#fda4af',
      buttonGradient: 'linear-gradient(135deg, #fecdd3 0%, #fb7185 55%, #f59e0b 100%)',
      buttonText: '#1c0913',
      particleColor: '#fb7185',
      particleSecondary: '#fdba74',
    },
  },
  {
    id: 8,
    tag: 'Everlasting Friendship',
    text: 'Always thankful to walk this life right by your side.',
    buttonText: 'Open Full Keepsake',
    particleType: 'celebration',
    icon: 'gift',
    palette: {
      bgColor: '#04161e',
      radialPrimary: 'rgba(34, 211, 238, 0.22)',
      radialSecondary: 'rgba(251, 191, 36, 0.18)',
      surfaceBg: 'rgba(7, 25, 34, 0.74)',
      borderColor: 'rgba(252, 211, 77, 0.30)',
      glowShadow: '0 20px 56px -12px rgba(34, 211, 238, 0.28)',
      accentText: '#fde68a',
      buttonGradient: 'linear-gradient(135deg, #fde68a 0%, #22d3ee 55%, #34d399 100%)',
      buttonText: '#04141c',
      particleColor: '#fbbf24',
      particleSecondary: '#22d3ee',
    },
  },
];
