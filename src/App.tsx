import confetti from 'canvas-confetti';
import {AnimatePresence, motion} from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Cake,
  PartyPopper,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {AmbientCanvas} from './components/AmbientCanvas';
import {BirthdayCakeSurprise} from './components/BirthdayCakeSurprise';
import {ChapterIcon} from './components/ChapterIcon';
import {
  FINALE_PALETTE,
  POEM_STEPS,
  WELCOME_PALETTE,
  type ChapterPalette,
} from './data/poemSteps';
import {celebrationAudio} from './utils/celebrationAudio';

type ScreenStage = 'welcome' | 'poem' | 'finale' | 'surprise';
type SurpriseMood = 'candles' | 'blowing' | 'cut' | 'sliced' | 'message';

const SURPRISE_PALETTES: Record<SurpriseMood, ChapterPalette> = {
  candles: {
    bgColor: '#120b04',
    radialPrimary: 'rgba(251, 191, 36, 0.24)',
    radialSecondary: 'rgba(245, 158, 11, 0.12)',
    surfaceBg: 'rgba(24, 16, 8, 0.74)',
    borderColor: 'rgba(251, 191, 36, 0.30)',
    glowShadow: '0 20px 56px -12px rgba(245, 158, 11, 0.24)',
    accentText: '#fde68a',
    buttonGradient: 'linear-gradient(135deg, #fde68a 0%, #f59e0b 100%)',
    buttonText: '#1c1003',
    particleColor: '#fbbf24',
    particleSecondary: '#fde68a',
  },
  blowing: {
    bgColor: '#0b0806',
    radialPrimary: 'rgba(251, 191, 36, 0.10)',
    radialSecondary: 'rgba(148, 163, 184, 0.08)',
    surfaceBg: 'rgba(18, 14, 10, 0.74)',
    borderColor: 'rgba(251, 191, 36, 0.20)',
    glowShadow: '0 20px 56px -12px rgba(0, 0, 0, 0.5)',
    accentText: '#fcd34d',
    buttonGradient: 'linear-gradient(135deg, #fde68a 0%, #f59e0b 100%)',
    buttonText: '#1c1003',
    particleColor: '#cbd5e1',
    particleSecondary: '#fde68a',
  },
  cut: {
    bgColor: '#100a08',
    radialPrimary: 'rgba(251, 191, 36, 0.16)',
    radialSecondary: 'rgba(251, 113, 133, 0.10)',
    surfaceBg: 'rgba(22, 14, 12, 0.74)',
    borderColor: 'rgba(253, 224, 71, 0.26)',
    glowShadow: '0 20px 56px -12px rgba(245, 158, 11, 0.2)',
    accentText: '#fde68a',
    buttonGradient: 'linear-gradient(135deg, #fde68a 0%, #fb7185 100%)',
    buttonText: '#1c1003',
    particleColor: '#fde68a',
    particleSecondary: '#fda4af',
  },
  sliced: {
    bgColor: '#0d0c14',
    radialPrimary: 'rgba(251, 191, 36, 0.20)',
    radialSecondary: 'rgba(34, 211, 238, 0.16)',
    surfaceBg: 'rgba(18, 16, 26, 0.74)',
    borderColor: 'rgba(253, 224, 71, 0.30)',
    glowShadow: '0 20px 56px -12px rgba(34, 211, 238, 0.22)',
    accentText: '#fde68a',
    buttonGradient: 'linear-gradient(135deg, #fde68a 0%, #22d3ee 100%)',
    buttonText: '#04141c',
    particleColor: '#fde68a',
    particleSecondary: '#67e8f9',
  },
  message: {
    bgColor: '#05060b',
    radialPrimary: 'rgba(251, 191, 36, 0.08)',
    radialSecondary: 'rgba(148, 163, 184, 0.06)',
    surfaceBg: 'rgba(10, 12, 20, 0.78)',
    borderColor: 'rgba(253, 230, 138, 0.18)',
    glowShadow: '0 20px 56px -12px rgba(0, 0, 0, 0.65)',
    accentText: '#fde68a',
    buttonGradient: 'linear-gradient(135deg, #fde68a 0%, #f59e0b 100%)',
    buttonText: '#05060b',
    particleColor: '#94a3b8',
    particleSecondary: '#fde68a',
  },
};

export default function App() {
  const [stage, setStage] = useState<ScreenStage>('welcome');
  const [stepIndex, setStepIndex] = useState(0);
  const [typedLength, setTypedLength] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [surpriseMood, setSurpriseMood] = useState<SurpriseMood>('candles');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const musicStartedRef = useRef(false);

  const currentStep = POEM_STEPS[stepIndex];

  const activePalette: ChapterPalette = useMemo(() => {
    if (stage === 'welcome') return WELCOME_PALETTE;
    if (stage === 'finale') return FINALE_PALETTE;
    if (stage === 'surprise') return SURPRISE_PALETTES[surpriseMood];
    return currentStep.palette;
  }, [stage, currentStep, surpriseMood]);

  const activeParticleType = useMemo(() => {
    if (stage === 'welcome') return 'goldenWelcome';
    if (stage === 'finale') return 'celebration';
    if (stage === 'surprise') {
      if (surpriseMood === 'message') return 'starlight';
      if (surpriseMood === 'sliced') return 'celebration';
      return 'goldenWelcome';
    }
    return currentStep.particleType;
  }, [stage, currentStep, surpriseMood]);

  const stageLabel = useMemo(() => {
    if (stage === 'welcome') return 'Prelude';
    if (stage === 'finale') return 'Forever & Always';
    if (stage === 'surprise') {
      if (surpriseMood === 'message') return '';
      return 'Final Surprise';
    }
    return currentStep.tag;
  }, [stage, currentStep, surpriseMood]);

  // Sync document background color cleanly with the active chapter palette
  useEffect(() => {
    document.body.style.backgroundColor = activePalette.bgColor;
  }, [activePalette.bgColor]);

  // Pause bg.mp3 cleanly when entering the interactive cake/surprise stage
  useEffect(() => {
    const audio = audioRef.current;
    if (stage === 'surprise') {
      if (audio && !audio.paused) {
        audio.pause();
      }
      celebrationAudio.setMuted(isMuted);
    } else if (!isMuted && musicStartedRef.current && audio && audio.paused) {
      audio
        .play()
        .then(() => setIsMusicPlaying(true))
        .catch(() => {});
    }
  }, [stage, isMuted]);

  // Attempt background audio playback gracefully on load or first interaction
  const tryPlayMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || musicStartedRef.current || isMuted || stage === 'surprise') {
      return;
    }
    audio
      .play()
      .then(() => {
        musicStartedRef.current = true;
        setIsMusicPlaying(true);
      })
      .catch(() => {
        // Browser autoplay blocked until explicit user gesture
      });
  }, [isMuted, stage]);

  useEffect(() => {
    tryPlayMusic();
    const handleFirstInteraction = () => {
      tryPlayMusic();
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
    window.addEventListener('pointerdown', handleFirstInteraction, {
      passive: true,
    });
    window.addEventListener('keydown', handleFirstInteraction);
    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, [tryPlayMusic]);

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    celebrationAudio.setMuted(nextMuted);

    if (stage === 'surprise') {
      setIsMusicPlaying(!nextMuted);
      return;
    }

    if (!audio) return;
    if (nextMuted) {
      audio.pause();
      setIsMusicPlaying(false);
    } else {
      audio
        .play()
        .then(() => {
          musicStartedRef.current = true;
          setIsMusicPlaying(true);
        })
        .catch(() => {
          setIsMusicPlaying(false);
        });
    }
  }, [isMuted, stage]);

  // Typewriter progression for active poem line
  const fullText = stage === 'poem' ? currentStep.text : '';
  const isTypingComplete =
    stage !== 'poem' || typedLength >= fullText.length;

  useEffect(() => {
    if (stage !== 'poem') return;
    setTypedLength(0);

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReduced) {
      setTypedLength(fullText.length);
      return;
    }

    const interval = window.setInterval(() => {
      setTypedLength((prev) => {
        if (prev >= fullText.length) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 30);

    return () => window.clearInterval(interval);
  }, [stage, stepIndex, fullText.length]);

  const fireConfetti = useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    confetti({
      particleCount: 95,
      spread: 78,
      origin: {y: 0.62},
      colors: ['#fde68a', '#22d3ee', '#fb7185', '#34d399', '#f8fafc'],
    });
  }, []);

  const handleBegin = useCallback(() => {
    tryPlayMusic();
    setStepIndex(0);
    setStage('poem');
  }, [tryPlayMusic]);

  const handleNext = useCallback(() => {
    if (!isTypingComplete) {
      setTypedLength(fullText.length);
      return;
    }
    if (stepIndex < POEM_STEPS.length - 1) {
      setStepIndex((prev) => prev + 1);
    } else {
      setStage('finale');
      window.setTimeout(fireConfetti, 220);
    }
  }, [isTypingComplete, fullText.length, stepIndex, fireConfetti]);

  const handlePrevious = useCallback(() => {
    if (stage === 'poem') {
      if (stepIndex > 0) {
        setStepIndex((prev) => prev - 1);
      } else {
        setStage('welcome');
      }
    } else if (stage === 'finale') {
      setStepIndex(POEM_STEPS.length - 1);
      setStage('poem');
    }
  }, [stage, stepIndex]);

  const handleReplay = useCallback(() => {
    setStepIndex(0);
    setStage('poem');
  }, []);

  // Keyboard navigation for desktop accessibility
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        if (stage === 'welcome') handleBegin();
        else if (stage === 'poem') handleNext();
      } else if (e.key === 'ArrowLeft') {
        if (stage === 'poem' || stage === 'finale') handlePrevious();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, handleBegin, handleNext, handlePrevious]);

  return (
    <div
      className="relative flex min-h-[100dvh] flex-col justify-between overflow-x-hidden text-slate-100 selection:bg-amber-400/30 selection:text-amber-100"
      style={{
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {/* Adaptive atmospheric radial lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transition-all duration-1000"
        style={{
          background: `
            radial-gradient(65% 50% at 50% 18%, ${activePalette.radialPrimary} 0%, transparent 72%),
            radial-gradient(55% 45% at 82% 84%, ${activePalette.radialSecondary} 0%, transparent 70%)
          `,
        }}
      />

      {/* Ambient animated particle field */}
      <AmbientCanvas
        particleType={activeParticleType}
        primaryColor={activePalette.particleColor}
        secondaryColor={activePalette.particleSecondary}
      />

      {/* Background music */}
      <audio
        ref={audioRef}
        loop
        preload="auto"
        src={`${import.meta.env.BASE_URL}data/bg.mp3`}
      />

      {/* Compact 3-zone header (respecting mobile sticky/top height cap) */}
      <header
        className={`relative z-20 mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-4 py-3 transition-opacity duration-700 sm:px-6 sm:py-5 ${
          stage === 'surprise' && surpriseMood === 'message'
            ? 'opacity-80'
            : 'opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={() => setStage('welcome')}
          className="shrink-0 whitespace-nowrap text-left font-serif text-base font-semibold tracking-tight text-slate-100 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300 sm:text-lg"
        >
          {stage === 'surprise' && surpriseMood === 'message'
            ? 'Birthday Wish'
            : 'For Shanu'}
        </button>

        <div className="flex min-w-0 items-center gap-2 text-xs font-medium tracking-wide text-slate-300/90 sm:text-sm">
          {stage === 'poem' && (
            <span
              className="tabular-nums whitespace-nowrap"
              style={{color: activePalette.accentText}}
            >
              {String(stepIndex + 1).padStart(2, '0')} /{' '}
              {String(POEM_STEPS.length).padStart(2, '0')}
            </span>
          )}
          {stage === 'poem' && (
            <span className="hidden text-slate-500 sm:inline" aria-hidden="true">
              ·
            </span>
          )}
          {stageLabel && (
            <span
              className={`truncate whitespace-nowrap ${
                stage === 'poem' ? 'hidden sm:inline' : 'inline'
              }`}
              style={{color: activePalette.accentText}}
            >
              {stageLabel}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={toggleMusic}
          aria-label={!isMuted ? 'Mute audio' : 'Unmute audio'}
          aria-pressed={!isMuted}
          className="flex h-11 min-w-[44px] shrink-0 items-center justify-center gap-2 rounded-full border px-3 text-xs font-medium text-slate-100 backdrop-blur-md transition-all duration-200 hover:bg-white/10 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          style={{
            backgroundColor: activePalette.surfaceBg,
            borderColor: activePalette.borderColor,
          }}
        >
          {!isMuted && (isMusicPlaying || stage === 'surprise') ? (
            <Volume2 className="h-4 w-4" style={{color: activePalette.accentText}} />
          ) : (
            <VolumeX className="h-4 w-4 text-slate-400" />
          )}
          <span className="hidden whitespace-nowrap sm:inline">
            {!isMuted ? 'Sound On' : 'Muted'}
          </span>
        </button>
      </header>

      {/* Main Centered Stage */}
      <main className="relative z-10 mx-auto my-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-4 sm:px-6 sm:py-8">
        <AnimatePresence mode="wait">
          {stage === 'welcome' && (
            <motion.section
              key="welcome"
              initial={{opacity: 0, y: 14}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -12}}
              transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
              className="flex w-full flex-col items-center space-y-6 text-center sm:space-y-8"
            >
              <p className="flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-amber-200/80 uppercase sm:text-sm">
                <span>Happy Birthday</span>
                <span aria-hidden="true">·</span>
                <span>A Gift from Shubh</span>
              </p>

              <div
                className="relative w-full rounded-3xl border p-6 text-left backdrop-blur-xl transition-all duration-700 sm:p-9"
                style={{
                  backgroundColor: activePalette.surfaceBg,
                  borderColor: activePalette.borderColor,
                  boxShadow: activePalette.glowShadow,
                }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 left-5 font-serif text-4xl leading-none text-amber-300/35 sm:top-4 sm:left-6 sm:text-5xl"
                >
                  “
                </span>

                <div className="relative space-y-4 pt-3 sm:pt-4">
                  <h1
                    className="font-serif text-2xl leading-snug font-semibold text-slate-50 sm:text-3xl"
                    style={{textWrap: 'balance'}}
                  >
                    Hey{' '}
                    <span
                      className="font-bold"
                      style={{
                        color: '#fde68a',
                        textShadow: '0 0 24px rgba(251, 191, 36, 0.45)',
                      }}
                    >
                      Shanu
                    </span>
                    , it’s{' '}
                    <span
                      className="font-bold"
                      style={{
                        color: '#67e8f9',
                        textShadow: '0 0 24px rgba(34, 211, 238, 0.42)',
                      }}
                    >
                      Shubh
                    </span>
                    !
                  </h1>

                  <p className="text-base leading-relaxed text-amber-100/85 sm:text-lg">
                    Wishing you the happiest birthday. I put together a few
                    lines to gift you today—words may never be enough, yet I
                    hope they remind you how deeply your friendship means to me.
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-5 bottom-1 font-serif text-4xl leading-none text-amber-300/35 sm:right-6 sm:text-5xl"
                >
                  ”
                </span>
              </div>

              <button
                type="button"
                onClick={handleBegin}
                className="btn-sheen group flex min-h-[52px] w-full items-center justify-center gap-3 rounded-full px-8 py-3.5 text-base font-semibold shadow-xl transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300 sm:w-auto sm:text-lg"
                style={{
                  background: activePalette.buttonGradient,
                  color: activePalette.buttonText,
                  boxShadow: activePalette.glowShadow,
                }}
              >
                <span className="whitespace-nowrap">Begin Journey</span>
                <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </motion.section>
          )}

          {stage === 'poem' && (
            <motion.section
              key={`poem-${currentStep.id}`}
              initial={{opacity: 0, y: 12}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -10}}
              transition={{duration: 0.4, ease: [0.16, 1, 0.3, 1]}}
              className="flex w-full flex-col items-center space-y-6 text-center sm:space-y-8"
            >
              <ChapterIcon
                kind={currentStep.icon}
                accentText={activePalette.accentText}
                borderColor={activePalette.borderColor}
                surfaceBg={activePalette.surfaceBg}
                glowShadow={activePalette.glowShadow}
              />

              {/* Interactive Poem Card — tapping skips typewriter if still typing */}
              <div
                onClick={() => {
                  if (!isTypingComplete) setTypedLength(fullText.length);
                }}
                role="region"
                aria-label={`Stanza ${stepIndex + 1} of ${POEM_STEPS.length}: ${currentStep.tag}`}
                className="relative flex min-h-[148px] w-full cursor-pointer flex-col items-center justify-center rounded-3xl border p-6 backdrop-blur-xl transition-all duration-700 sm:min-h-[180px] sm:p-9"
                style={{
                  backgroundColor: activePalette.surfaceBg,
                  borderColor: activePalette.borderColor,
                  boxShadow: activePalette.glowShadow,
                }}
              >
                <p
                  className="mb-3 text-xs font-medium tracking-[0.16em] uppercase sm:hidden"
                  style={{color: activePalette.accentText}}
                >
                  {currentStep.tag}
                </p>

                <p
                  className="font-serif text-xl leading-relaxed tracking-wide text-slate-50 sm:text-2xl"
                  style={{textWrap: 'balance'}}
                >
                  {fullText.slice(0, typedLength)}
                  {!isTypingComplete && (
                    <span
                      aria-hidden="true"
                      className="ml-0.5 inline-block h-[1em] w-[2px] align-middle opacity-80"
                      style={{backgroundColor: activePalette.accentText}}
                    />
                  )}
                </p>
              </div>

              {/* Subtle chapter progress dots */}
              <div
                className="flex items-center justify-center gap-2"
                role="tablist"
                aria-label="Poem chapters"
              >
                {POEM_STEPS.map((step, idx) => {
                  const isActive = idx === stepIndex;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Go to chapter ${idx + 1}: ${step.tag}`}
                      onClick={() => setStepIndex(idx)}
                      className="flex h-8 w-5 items-center justify-center focus-visible:outline-2 focus-visible:outline-amber-300"
                    >
                      <span
                        className="block rounded-full transition-all duration-300"
                        style={{
                          width: isActive ? '20px' : '6px',
                          height: '6px',
                          backgroundColor: isActive
                            ? activePalette.accentText
                            : 'rgba(255,255,255,0.24)',
                        }}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Navigation Actions */}
              <div className="flex w-full flex-col-reverse items-center justify-center gap-3 sm:w-auto sm:flex-row sm:gap-4">
                <button
                  type="button"
                  onClick={handlePrevious}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-200 sm:w-auto"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span className="whitespace-nowrap">Back</span>
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className={`btn-sheen group flex min-h-[50px] w-full items-center justify-center gap-3 rounded-full px-8 py-3 text-base font-semibold shadow-xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-200 sm:w-auto sm:text-lg ${
                    isTypingComplete ? 'opacity-100' : 'opacity-75'
                  }`}
                  style={{
                    background: activePalette.buttonGradient,
                    color: activePalette.buttonText,
                    boxShadow: activePalette.glowShadow,
                  }}
                >
                  <span className="whitespace-nowrap">
                    {isTypingComplete ? currentStep.buttonText : 'Reveal Line'}
                  </span>
                  <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
                </button>
              </div>
            </motion.section>
          )}

          {stage === 'finale' && (
            <motion.section
              key="finale"
              initial={{opacity: 0, y: 14}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -12}}
              transition={{duration: 0.55, ease: [0.16, 1, 0.3, 1]}}
              className="flex w-full flex-col items-center space-y-6 text-center sm:space-y-7"
            >
              <div className="space-y-2">
                <h1
                  className="bg-gradient-to-r from-amber-200 via-cyan-200 to-teal-200 bg-clip-text font-serif text-3xl font-bold tracking-tight text-transparent sm:text-5xl"
                  style={{textWrap: 'balance'}}
                >
                  Happy Birthday, Shanu!
                </h1>
                <p className="text-xs font-medium tracking-[0.18em] text-slate-300/80 uppercase sm:text-sm">
                  True friendship is life’s greatest gift
                </p>
              </div>

              <div
                className="poem-scroll max-h-[45dvh] w-full overflow-y-auto rounded-3xl border p-5 text-left backdrop-blur-xl sm:max-h-[52vh] sm:p-7"
                style={{
                  backgroundColor: activePalette.surfaceBg,
                  borderColor: activePalette.borderColor,
                  boxShadow: activePalette.glowShadow,
                }}
              >
                <div className="border-b border-white/10 pb-3 text-center">
                  <h2 className="font-serif text-lg font-semibold text-cyan-200 sm:text-xl">
                    A Poem for Shanu
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Written with gratitude by Shubh
                  </p>
                </div>

                <div className="space-y-2.5 pt-3 font-serif text-sm leading-relaxed text-slate-200 italic sm:space-y-3 sm:text-base">
                  {POEM_STEPS.map((line, index) => {
                    const isLast = index === POEM_STEPS.length - 1;
                    return (
                      <p
                        key={line.id}
                        className={`rounded-xl px-3 py-2 transition-colors ${
                          isLast
                            ? 'bg-cyan-400/10 font-medium text-amber-200'
                            : 'hover:bg-white/5'
                        }`}
                      >
                        “{line.text}”
                      </p>
                    );
                  })}
                </div>
              </div>

              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center sm:gap-3.5">
                <button
                  type="button"
                  onClick={() => {
                    setSurpriseMood('candles');
                    setStage('surprise');
                  }}
                  className="btn-sheen group flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-full px-7 py-3 text-sm font-semibold shadow-xl transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 sm:w-auto sm:text-base"
                  style={{
                    background:
                      'linear-gradient(135deg, #fde68a 0%, #f59e0b 55%, #22d3ee 100%)',
                    color: '#0b1016',
                    boxShadow: activePalette.glowShadow,
                  }}
                >
                  <Cake className="h-4 w-4" />
                  <span className="whitespace-nowrap">One Final Surprise</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </button>

                <button
                  type="button"
                  onClick={fireConfetti}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 px-6 py-3 text-sm font-medium text-slate-100 transition-colors hover:bg-white/15 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 sm:w-auto sm:text-base"
                >
                  <PartyPopper className="h-4 w-4" />
                  <span className="whitespace-nowrap">Celebrate</span>
                </button>

                <button
                  type="button"
                  onClick={handleReplay}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-medium text-slate-200 transition-colors hover:bg-white/15 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-200 sm:w-auto sm:text-base"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span className="whitespace-nowrap">Experience Again</span>
                </button>
              </div>
            </motion.section>
          )}

          {stage === 'surprise' && (
            <motion.section
              key="surprise"
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              exit={{opacity: 0}}
              transition={{duration: 0.7, ease: [0.16, 1, 0.3, 1]}}
              className="flex w-full flex-col items-center justify-center"
            >
              <BirthdayCakeSurprise
                onBackToKeepsake={() => setStage('finale')}
                onBackgroundMoodChange={setSurpriseMood}
              />
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Quiet Footer */}
      {!(stage === 'surprise' && surpriseMood === 'message') && (
        <footer className="relative z-20 px-4 py-3 text-center text-xs text-slate-400/80 sm:py-4">
          <p>Crafted with heart by Shubh for Shanu</p>
        </footer>
      )}
    </div>
  );
}
