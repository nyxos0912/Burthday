import confetti from 'canvas-confetti';
import {AnimatePresence, motion} from 'motion/react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {celebrationAudio} from '../utils/celebrationAudio';

type SurpriseScene = 'candles' | 'blowing' | 'cut' | 'sliced' | 'message';

interface BirthdayCakeSurpriseProps {
  onBackToKeepsake: () => void;
  onBackgroundMoodChange?: (scene: SurpriseScene) => void;
}

const CANDLE_POSITIONS = [
  {x: 112, height: 42, stripe: '#f59e0b', delay: '0s'},
  {x: 141, height: 48, stripe: '#fb7185', delay: '0.28s'},
  {x: 170, height: 52, stripe: '#38bdf8', delay: '0.14s'},
  {x: 199, height: 48, stripe: '#34d399', delay: '0.42s'},
  {x: 228, height: 42, stripe: '#fbbf24', delay: '0.2s'},
];

export function BirthdayCakeSurprise({
  onBackToKeepsake,
  onBackgroundMoodChange,
}: BirthdayCakeSurpriseProps) {
  const [scene, setScene] = useState<SurpriseScene>('candles');
  const [cutProgress, setCutProgress] = useState(0);
  const [knifeOffset, setKnifeOffset] = useState({x: 68, y: -34, angle: -22});
  const [isDragging, setIsDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragOriginRef = useRef<{x: number; y: number; travel: number} | null>(
    null,
  );
  const timersRef = useRef<number[]>([]);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    onBackgroundMoodChange?.(scene);
  }, [scene, onBackgroundMoodChange]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      celebrationAudio.stopCalmInstrumental();
    };
  }, []);

  const triggerPartyPoppers = useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    confetti({
      particleCount: 70,
      angle: 60,
      spread: 62,
      origin: {x: 0.15, y: 0.65},
      colors: ['#fde68a', '#fb7185', '#38bdf8', '#34d399', '#f472b6'],
    });
    confetti({
      particleCount: 70,
      angle: 120,
      spread: 62,
      origin: {x: 0.85, y: 0.65},
      colors: ['#fde68a', '#fb7185', '#38bdf8', '#34d399', '#f472b6'],
    });
    window.setTimeout(() => {
      confetti({
        particleCount: 55,
        spread: 95,
        origin: {x: 0.5, y: 0.48},
        colors: ['#fef08a', '#67e8f9', '#fda4af', '#a7f3d0'],
      });
    }, 180);
  }, []);

  // Scene 1 -> blow out candles
  const handleBlowCandles = useCallback(() => {
    if (scene !== 'candles') return;
    celebrationAudio.playBlowCandles();
    setScene('blowing');

    scheduleTimer(() => {
      setScene('cut');
      setCutProgress(0);
      setKnifeOffset({x: 68, y: -34, angle: -22});
    }, 1350);
  }, [scene, scheduleTimer]);

  // Complete cake slice -> confetti + party popper -> Scene 3
  const completeCakeSlice = useCallback(() => {
    if (scene !== 'cut') return;
    setIsDragging(false);
    dragOriginRef.current = null;
    setCutProgress(1);
    setScene('sliced');

    celebrationAudio.playPartyPopper();
    triggerPartyPoppers();

    scheduleTimer(() => {
      setScene('message');
      celebrationAudio.startCalmInstrumental();
    }, 2800);
  }, [scene, scheduleTimer, triggerPartyPoppers]);

  // Pointer gesture handling for cutting the cake (mouse + touch)
  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (scene !== 'cut') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;

    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    dragOriginRef.current = {x: e.clientX, y: e.clientY, travel: 0};
    setIsDragging(true);
    setKnifeOffset({
      x: Math.max(-110, Math.min(110, relX)),
      y: Math.max(-90, Math.min(70, relY - 12)),
      angle: -34,
    });
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (scene !== 'cut' || !isDragging || !dragOriginRef.current) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;

    const dx = e.clientX - dragOriginRef.current.x;
    const dy = e.clientY - dragOriginRef.current.y;
    const stepDist = Math.hypot(dx, dy);
    dragOriginRef.current.x = e.clientX;
    dragOriginRef.current.y = e.clientY;
    dragOriginRef.current.travel += stepDist;

    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);

    const progress = Math.min(1, dragOriginRef.current.travel / 78);
    setCutProgress(progress);
    setKnifeOffset({
      x: Math.max(-110, Math.min(110, relX)),
      y: Math.max(-75, Math.min(75, relY)),
      angle: -38 + progress * 18,
    });

    if (progress >= 1) {
      completeCakeSlice();
    }
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }
    if (scene === 'cut' && cutProgress >= 0.65) {
      completeCakeSlice();
      return;
    }
    setIsDragging(false);
    dragOriginRef.current = null;
    if (scene === 'cut') {
      setCutProgress(0);
      setKnifeOffset({x: 68, y: -34, angle: -22});
    }
  };

  const handleReplaySurprise = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    celebrationAudio.stopCalmInstrumental();
    setCutProgress(0);
    setKnifeOffset({x: 68, y: -34, angle: -22});
    setScene('candles');
  };

  const candlesLit = scene === 'candles';
  const showSmoke = scene === 'blowing';
  const isSliced = scene === 'sliced';
  const showKnife = scene === 'cut';

  return (
    <div className="relative flex w-full flex-col items-center justify-center">
      <AnimatePresence mode="wait">
        {scene !== 'message' ? (
          <motion.div
            key="cake-stage"
            initial={{opacity: 0, y: 14}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, scale: 0.96}}
            transition={{duration: 0.9, ease: [0.16, 1, 0.3, 1]}}
            className="relative flex w-full max-w-lg flex-col items-center text-center"
          >
            {/* Warm candlelight atmosphere halo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-all duration-1000 sm:h-96 sm:w-96"
              style={{
                background: candlesLit
                  ? 'radial-gradient(circle, rgba(251, 191, 36, 0.32) 0%, rgba(245, 158, 11, 0.14) 45%, transparent 72%)'
                  : showSmoke
                    ? 'radial-gradient(circle, rgba(251, 191, 36, 0.10) 0%, transparent 70%)'
                    : 'radial-gradient(circle, rgba(253, 224, 71, 0.16) 0%, rgba(251, 113, 133, 0.10) 48%, transparent 72%)',
              }}
            />

            {/* Instruction Prompt */}
            <div className="mb-4 min-h-[56px] px-2 sm:mb-6">
              <AnimatePresence mode="wait">
                {scene === 'candles' && (
                  <motion.div
                    key="hint-candles"
                    initial={{opacity: 0, y: 6}}
                    animate={{opacity: 1, y: 0}}
                    exit={{opacity: 0, y: -6}}
                    transition={{duration: 0.4}}
                    className="space-y-1.5"
                  >
                    <p className="font-serif text-xl font-medium text-amber-100 sm:text-2xl">
                      Make a wish and blow out the candles.
                    </p>
                    <p className="text-xs tracking-wide text-amber-200/70 sm:text-sm">
                      Tap the glowing candles to blow them out
                    </p>
                  </motion.div>
                )}

                {scene === 'blowing' && (
                  <motion.p
                    key="hint-blowing"
                    initial={{opacity: 0, y: 6}}
                    animate={{opacity: 1, y: 0}}
                    exit={{opacity: 0, y: -6}}
                    transition={{duration: 0.45}}
                    className="font-serif text-xl font-medium text-amber-100/90 italic sm:text-2xl"
                  >
                    Your wish is on its way…
                  </motion.p>
                )}

                {scene === 'cut' && (
                  <motion.div
                    key="hint-cut"
                    initial={{opacity: 0, y: 6}}
                    animate={{opacity: 1, y: 0}}
                    exit={{opacity: 0, y: -6}}
                    transition={{duration: 0.45}}
                    className="space-y-1.5"
                  >
                    <p className="font-serif text-xl font-medium text-amber-100 sm:text-2xl">
                      Now cut the birthday cake.
                    </p>
                    <p className="text-xs tracking-wide text-amber-200/75 sm:text-sm">
                      Swipe or drag the knife across the cake
                    </p>
                  </motion.div>
                )}

                {scene === 'sliced' && (
                  <motion.p
                    key="hint-sliced"
                    initial={{opacity: 0, scale: 0.95}}
                    animate={{opacity: 1, scale: 1}}
                    exit={{opacity: 0}}
                    transition={{duration: 0.45}}
                    className="bg-gradient-to-r from-amber-200 via-rose-200 to-cyan-200 bg-clip-text font-serif text-2xl font-semibold text-transparent sm:text-3xl"
                  >
                    Cheers to a wonderful year ahead!
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Interactive Cake + Knife Stage */}
            <div
              ref={stageRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              role={scene === 'cut' ? 'slider' : undefined}
              aria-label={
                scene === 'cut'
                  ? 'Swipe or drag across the cake to slice it'
                  : undefined
              }
              aria-valuenow={
                scene === 'cut' ? Math.round(cutProgress * 100) : undefined
              }
              tabIndex={scene === 'cut' ? 0 : undefined}
              onKeyDown={(e) => {
                if (scene === 'cut' && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  completeCakeSlice();
                }
              }}
              style={{touchAction: scene === 'cut' ? 'none' : 'auto'}}
              className={`relative flex w-full max-w-[350px] select-none items-center justify-center sm:max-w-[400px] ${
                scene === 'cut' ? 'cursor-grab active:cursor-grabbing' : ''
              }`}
            >
              <svg
                viewBox="0 0 340 310"
                className="h-auto w-full drop-shadow-[0_24px_38px_rgba(0,0,0,0.65)]"
                aria-label="Layered birthday cake with candles"
              >
                <defs>
                  {/* Warm lighting & frosting gradients */}
                  <radialGradient id="cakeAmbientPool" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
                  </radialGradient>

                  <linearGradient id="standMetal" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#94a3b8" />
                    <stop offset="25%" stopColor="#f8fafc" />
                    <stop offset="55%" stopColor="#cbd5e1" />
                    <stop offset="85%" stopColor="#e2e8f0" />
                    <stop offset="100%" stopColor="#64748b" />
                  </linearGradient>

                  <linearGradient id="goldTrim" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#b45309" />
                    <stop offset="35%" stopColor="#fde68a" />
                    <stop offset="65%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#92400e" />
                  </linearGradient>

                  <linearGradient id="creamBody" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#e7d7c1" />
                    <stop offset="28%" stopColor="#fff7ed" />
                    <stop offset="65%" stopColor="#fef3c7" />
                    <stop offset="100%" stopColor="#d6bfa2" />
                  </linearGradient>

                  <linearGradient id="ganacheDrip" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#5c2d18" />
                    <stop offset="50%" stopColor="#3b1a0c" />
                    <stop offset="100%" stopColor="#260f05" />
                  </linearGradient>

                  <linearGradient id="spongeCut" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#e0a96d" />
                    <stop offset="100%" stopColor="#b97b42" />
                  </linearGradient>

                  <radialGradient id="flameOuter" cx="50%" cy="62%" r="52%">
                    <stop offset="0%" stopColor="#fef9c3" />
                    <stop offset="45%" stopColor="#fbbf24" />
                    <stop offset="85%" stopColor="#f97316" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
                  </radialGradient>

                  <radialGradient id="candleGlowHalo" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#fde68a" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                  </radialGradient>

                  {/* Left and Right clip paths for realistic cake splitting */}
                  <clipPath id="cakeLeftHalf">
                    <rect x="0" y="0" width="170" height="310" />
                  </clipPath>
                  <clipPath id="cakeRightHalf">
                    <rect x="170" y="0" width="170" height="310" />
                  </clipPath>
                </defs>

                {/* Table glow shadow */}
                <ellipse
                  cx="170"
                  cy="278"
                  rx="125"
                  ry="18"
                  fill="rgba(0,0,0,0.45)"
                />
                {candlesLit && (
                  <ellipse
                    cx="170"
                    cy="272"
                    rx="145"
                    ry="24"
                    fill="url(#cakeAmbientPool)"
                  />
                )}

                {/* Porcelain & Gold Pedestal Cake Stand */}
                <g>
                  <ellipse cx="170" cy="272" rx="68" ry="12" fill="url(#standMetal)" />
                  <path
                    d="M150 246 Q154 263 142 271 L198 271 Q186 263 190 246 Z"
                    fill="url(#standMetal)"
                  />
                  <ellipse cx="170" cy="244" rx="124" ry="16" fill="#cbd5e1" />
                  <ellipse cx="170" cy="240" rx="124" ry="15" fill="url(#standMetal)" />
                  <ellipse
                    cx="170"
                    cy="239"
                    rx="116"
                    ry="12"
                    fill="none"
                    stroke="url(#goldTrim)"
                    strokeWidth="2"
                  />
                </g>

                {/* Inner Cake Cross-Section Revealed When Sliced */}
                <g
                  style={{
                    opacity: isSliced ? 1 : 0,
                    transition: 'opacity 420ms ease',
                  }}
                >
                  <polygon
                    points="156,158 170,152 170,236 156,240"
                    fill="url(#spongeCut)"
                  />
                  <polygon points="156,178 170,173 170,179 156,184" fill="#fff7ed" />
                  <polygon points="156,199 170,194 170,199 156,204" fill="#e11d48" />
                  <polygon points="156,216 170,211 170,217 156,222" fill="#fff7ed" />

                  <polygon
                    points="170,152 184,158 184,240 170,236"
                    fill="#c88d55"
                  />
                  <polygon points="170,173 184,178 184,184 170,179" fill="#fef3c7" />
                  <polygon points="170,194 184,199 184,204 170,199" fill="#be123c" />
                  <polygon points="170,211 184,216 184,222 170,217" fill="#fef3c7" />
                </g>

                {/* LEFT CAKE HALF */}
                <g
                  clipPath="url(#cakeLeftHalf)"
                  style={{
                    transform: isSliced
                      ? 'translateX(-18px) rotate(-2.2deg)'
                      : 'translateX(0px) rotate(0deg)',
                    transformOrigin: '170px 235px',
                    transition:
                      'transform 750ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  <CakeBodyGroup />
                </g>

                {/* RIGHT CAKE HALF */}
                <g
                  clipPath="url(#cakeRightHalf)"
                  style={{
                    transform: isSliced
                      ? 'translateX(18px) rotate(2.2deg)'
                      : 'translateX(0px) rotate(0deg)',
                    transformOrigin: '170px 235px',
                    transition:
                      'transform 750ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  <CakeBodyGroup />
                </g>

                {/* Center Slice Seam / Glow Guide during Cut Scene */}
                {scene === 'cut' && (
                  <g className="pointer-events-none">
                    <line
                      x1="170"
                      y1="108"
                      x2="170"
                      y2="236"
                      stroke="#fde68a"
                      strokeWidth={cutProgress > 0 ? 3 : 1.5}
                      strokeDasharray={cutProgress > 0 ? 'none' : '5 5'}
                      strokeOpacity={0.35 + cutProgress * 0.65}
                      className={cutProgress === 0 ? 'cut-shimmer' : undefined}
                    />
                  </g>
                )}

                {/* CANDLES LAYER */}
                <g
                  style={{
                    opacity: scene === 'cut' || scene === 'sliced' ? 0 : 1,
                    transform:
                      scene === 'cut' || scene === 'sliced'
                        ? 'translateY(-8px)'
                        : 'translateY(0)',
                    transition: 'opacity 550ms ease, transform 550ms ease',
                    pointerEvents: candlesLit ? 'auto' : 'none',
                  }}
                >
                  {CANDLE_POSITIONS.map((candle, idx) => {
                    const baseY = 122;
                    const topY = baseY - candle.height;
                    return (
                      <g key={idx}>
                        {/* Wax Cylinder */}
                        <rect
                          x={candle.x - 4.5}
                          y={topY}
                          width="9"
                          height={candle.height}
                          rx="3"
                          fill="#fffbeb"
                        />
                        <rect
                          x={candle.x - 4.5}
                          y={topY}
                          width="9"
                          height={candle.height}
                          rx="3"
                          fill={candle.stripe}
                          fillOpacity="0.28"
                        />
                        {/* Diagonal wax stripes */}
                        <line
                          x1={candle.x - 4}
                          y1={topY + 12}
                          x2={candle.x + 4}
                          y2={topY + 6}
                          stroke={candle.stripe}
                          strokeWidth="2.5"
                          strokeOpacity="0.7"
                        />
                        <line
                          x1={candle.x - 4}
                          y1={topY + 26}
                          x2={candle.x + 4}
                          y2={topY + 20}
                          stroke={candle.stripe}
                          strokeWidth="2.5"
                          strokeOpacity="0.7"
                        />
                        {/* Candle wick */}
                        <line
                          x1={candle.x}
                          y1={topY}
                          x2={candle.x}
                          y2={topY - 7}
                          stroke="#334155"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />

                        {/* Lit Flame + Glow Halo */}
                        <g
                          style={{
                            opacity: candlesLit ? 1 : 0,
                            transform: candlesLit ? 'scale(1)' : 'scale(0.15)',
                            transformOrigin: `${candle.x}px ${topY - 8}px`,
                            transition:
                              'opacity 400ms ease, transform 400ms ease',
                          }}
                        >
                          <circle
                            cx={candle.x}
                            cy={topY - 17}
                            r="20"
                            fill="url(#candleGlowHalo)"
                          />
                          <g
                            className="flame-flicker"
                            style={{animationDelay: candle.delay}}
                          >
                            <path
                              d={`M ${candle.x} ${topY - 30} C ${candle.x + 6} ${topY - 21}, ${candle.x + 6} ${topY - 10}, ${candle.x} ${topY - 7} C ${candle.x - 6} ${topY - 10}, ${candle.x - 6} ${topY - 21}, ${candle.x} ${topY - 30} Z`}
                              fill="url(#flameOuter)"
                            />
                            <path
                              d={`M ${candle.x} ${topY - 22} C ${candle.x + 2.8} ${topY - 16}, ${candle.x + 2.8} ${topY - 10}, ${candle.x} ${topY - 8} C ${candle.x - 2.8} ${topY - 10}, ${candle.x - 2.8} ${topY - 16}, ${candle.x} ${topY - 22} Z`}
                              fill="#ffffff"
                              fillOpacity="0.92"
                            />
                          </g>
                        </g>

                        {/* Rising Smoke Wisp after blowing out */}
                        {showSmoke && (
                          <g
                            className="smoke-rise"
                            style={{animationDelay: `${idx * 0.08}s`}}
                          >
                            <path
                              d={`M ${candle.x} ${topY - 9} Q ${candle.x - 5} ${topY - 20}, ${candle.x + 3} ${topY - 32} T ${candle.x - 2} ${topY - 52}`}
                              fill="none"
                              stroke="#e2e8f0"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                              strokeOpacity="0.65"
                            />
                          </g>
                        )}
                      </g>
                    );
                  })}

                  {/* Generous accessible hitbox over candles for clicking/tapping */}
                  {candlesLit && (
                    <rect
                      x="86"
                      y="32"
                      width="168"
                      height="96"
                      rx="18"
                      fill="transparent"
                      className="cursor-pointer"
                      role="button"
                      tabIndex={0}
                      aria-label="Blow out the birthday candles"
                      onClick={handleBlowCandles}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleBlowCandles();
                        }
                      }}
                    />
                  )}
                </g>
              </svg>

              {/* Scene 2: Elegant Interactive Cake Knife */}
              {showKnife && (
                <motion.div
                  initial={{opacity: 0, x: 110, y: -60, rotate: -10}}
                  animate={{
                    opacity: 1,
                    x: knifeOffset.x,
                    y: knifeOffset.y,
                    rotate: knifeOffset.angle,
                  }}
                  transition={
                    isDragging
                      ? {type: 'tween', duration: 0.04}
                      : {type: 'spring', stiffness: 180, damping: 20}
                  }
                  className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                >
                  <svg
                    width="156"
                    height="46"
                    viewBox="0 0 180 54"
                    className="drop-shadow-[0_12px_20px_rgba(0,0,0,0.65)]"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="bladeSteel" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#f8fafc" />
                        <stop offset="45%" stopColor="#cbd5e1" />
                        <stop offset="100%" stopColor="#94a3b8" />
                      </linearGradient>
                      <linearGradient id="knifeHandle" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#fbbf24" />
                        <stop offset="50%" stopColor="#fde68a" />
                        <stop offset="100%" stopColor="#b45309" />
                      </linearGradient>
                    </defs>
                    {/* Blade */}
                    <path
                      d="M 10 26 C 28 16, 75 15, 114 19 L 114 31 C 74 33, 30 33, 10 26 Z"
                      fill="url(#bladeSteel)"
                    />
                    <path
                      d="M 14 25 C 40 20, 78 19, 112 22"
                      fill="none"
                      stroke="#ffffff"
                      strokeOpacity="0.65"
                      strokeWidth="1.2"
                    />
                    {/* Bolster */}
                    <rect x="112" y="18" width="8" height="14" rx="2" fill="#e2e8f0" />
                    {/* Champagne Gold Handle */}
                    <rect
                      x="119"
                      y="19"
                      width="52"
                      height="12"
                      rx="6"
                      fill="url(#knifeHandle)"
                    />
                  </svg>
                </motion.div>
              )}
            </div>

            {/* Subtle accessible fallback button in Scene 1 & Scene 2 for effortless mobile/desktop usability */}
            {candlesLit && (
              <button
                type="button"
                onClick={handleBlowCandles}
                className="mt-4 min-h-[44px] rounded-full border border-amber-300/30 bg-amber-500/15 px-6 py-2.5 text-sm font-medium text-amber-100 backdrop-blur-md transition-all hover:bg-amber-500/25 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
              >
                Blow Out Candles
              </button>
            )}
          </motion.div>
        ) : (
          /* SCENE 3: THE FINAL SURPRISE */
          <motion.section
            key="final-surprise-message"
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            transition={{duration: 1.4, ease: [0.16, 1, 0.3, 1]}}
            className="relative mx-auto flex w-full max-w-xl flex-col items-center px-3 py-6 text-center sm:px-6"
          >
            {/* Subtle serene ambient warmth */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(251, 191, 36, 0.11) 0%, rgba(148, 163, 184, 0.05) 50%, transparent 72%)',
              }}
            />

            <motion.h1
              initial={{opacity: 0, y: 16}}
              animate={{opacity: 1, y: 0}}
              transition={{delay: 0.45, duration: 1.15, ease: [0.16, 1, 0.3, 1]}}
              className="font-serif text-3xl font-semibold tracking-tight text-amber-100 sm:text-5xl"
              style={{
                textWrap: 'balance',
                textShadow: '0 0 36px rgba(251, 191, 36, 0.25)',
              }}
            >
              Happy Birthday, Ashutosh
            </motion.h1>

            <motion.div
              initial={{opacity: 0, scaleX: 0.2}}
              animate={{opacity: 0.55, scaleX: 1}}
              transition={{delay: 1.15, duration: 0.9, ease: [0.16, 1, 0.3, 1]}}
              className="my-6 h-px w-24 bg-gradient-to-r from-transparent via-amber-200 to-transparent sm:my-7"
            />

            <motion.p
              initial={{opacity: 0, y: 14}}
              animate={{opacity: 1, y: 0}}
              transition={{delay: 1.65, duration: 1.35, ease: [0.16, 1, 0.3, 1]}}
              className="max-w-lg font-serif text-lg leading-relaxed text-slate-200/95 italic sm:text-2xl sm:leading-relaxed"
              style={{textWrap: 'pretty'}}
            >
              Thank you for being a part of my life. Thank you for being with
              me. I hope you stay by my side, today and for all the years to
              come. I want you to be a part of my life, always.
            </motion.p>

            {/* Quiet, minimal navigation options appearing gently after message settles */}
            <motion.div
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              transition={{delay: 3.4, duration: 1.0}}
              className="mt-10 flex items-center gap-6 text-xs font-medium tracking-wider text-slate-400"
            >
              <button
                type="button"
                onClick={handleReplaySurprise}
                className="min-h-[44px] px-2 transition-colors hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-amber-200"
              >
                Replay Surprise
              </button>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <button
                type="button"
                onClick={onBackToKeepsake}
                className="min-h-[44px] px-2 transition-colors hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-amber-200"
              >
                Back to Keepsake
              </button>
            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}

function CakeBodyGroup() {
  return (
    <g>
      {/* Lower Tier */}
      <path
        d="M 68 175 L 68 230 C 68 242, 272 242, 272 230 L 272 175 Z"
        fill="url(#creamBody)"
      />
      {/* Lower Tier Subtle Rim Shading */}
      <ellipse cx="170" cy="175" rx="102" ry="15" fill="#fff7ed" />
      <path
        d="M 68 225 C 68 238, 272 238, 272 225"
        fill="none"
        stroke="#e7d7c1"
        strokeWidth="3"
      />
      {/* Lower Tier Decorative Cream Pearls */}
      {[84, 108, 134, 160, 180, 206, 232, 256].map((cx, i) => (
        <circle key={i} cx={cx} cy="233" r="4.2" fill="#fffbeb" />
      ))}

      {/* Upper Tier */}
      <path
        d="M 88 122 L 88 174 C 88 184, 252 184, 252 174 L 252 122 Z"
        fill="url(#creamBody)"
      />
      {/* Upper Tier Frosting Top */}
      <ellipse cx="170" cy="122" rx="82" ry="14" fill="#fffbeb" />

      {/* Glossy Chocolate Ganache Drip */}
      <path
        d="M 88 122 C 88 134, 252 134, 252 122 C 252 114, 214 108, 170 108 C 126 108, 88 114, 88 122 Z"
        fill="url(#ganacheDrip)"
      />
      <path
        d="M 88 122 L 88 144 C 92 152, 99 151, 101 139 C 103 130, 110 132, 112 148 C 114 159, 123 158, 125 142 C 127 132, 136 134, 138 153 C 141 164, 150 162, 152 141 C 154 132, 163 133, 165 147 C 168 157, 175 156, 177 142 C 180 132, 189 134, 192 151 C 195 161, 204 159, 206 142 C 209 131, 218 134, 221 149 C 224 158, 232 156, 235 140 C 237 131, 245 135, 248 145 L 252 141 L 252 122 Z"
        fill="url(#ganacheDrip)"
      />

      {/* Ganache Specular Highlight */}
      <path
        d="M 104 117 Q 138 112 174 114"
        fill="none"
        stroke="#a16244"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeOpacity="0.45"
      />

      {/* Fresh Berries & Gold Accents on Top */}
      <circle cx="126" cy="119" r="6" fill="#be123c" />
      <circle cx="124" cy="117" r="1.8" fill="#fda4af" fillOpacity="0.7" />
      <circle cx="214" cy="119" r="6" fill="#be123c" />
      <circle cx="212" cy="117" r="1.8" fill="#fda4af" fillOpacity="0.7" />
      <circle cx="155" cy="115" r="4" fill="#1e293b" />
      <circle cx="185" cy="115" r="4" fill="#1e293b" />
      <circle cx="170" cy="127" r="2.5" fill="#fde68a" />
      <circle cx="142" cy="126" r="2" fill="#fde68a" />
      <circle cx="198" cy="126" r="2" fill="#fde68a" />
    </g>
  );
}
