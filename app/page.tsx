'use client';

import { useState, useEffect, useRef, type RefObject } from 'react';
import { motion, AnimatePresence, LayoutGroup, useScroll, useTransform, useSpring, type MotionValue } from 'motion/react';

type Project = {
  id: string;
  title: string;
  subtitle: string;
  coverImage: string;
  images: string[];
  spanClass: string;
};

const PROJECTS: Project[] = [
  {
    id: '1',
    title: 'Cerimonie & Matrimoni',
    subtitle: 'Matrimoni · Battesimi · Lauree · Compleanni',
    coverImage: '/foto/cerimonie-cover.jpg',
    spanClass: 'col-span-1 row-span-2',
    images: ['/foto/cerimonie-cover.jpg', '/foto/cerimonie-2.jpg'],
  },
  {
    id: '2',
    title: 'Drone & Territorio',
    subtitle: 'Riprese aeree · Paesaggi · Città di Castello',
    coverImage: '/foto/drone-cover.jpg',
    spanClass: 'col-span-2 row-span-1',
    images: ['/foto/drone-cover.jpg', '/foto/drone-1.jpg', '/foto/territorio-cover.jpg', '/foto/territorio-1.jpg'],
  },
  {
    id: '3',
    title: 'Concerti & Live',
    subtitle: 'Live music · Artisti · Atmosfera',
    coverImage: '/foto/concerto-cover.jpg',
    spanClass: 'col-span-1 row-span-1',
    images: ['/foto/concerto-cover.jpg'],
  },
  {
    id: '4',
    title: 'Nightlife & Serate',
    subtitle: 'Serate · Sagre · Atmosfere',
    coverImage: '/foto/nightlife-cover.jpg',
    spanClass: 'col-span-1 row-span-1',
    images: ['/foto/nightlife-cover.jpg', '/foto/nightlife-3.jpg', '/foto/nightlife-2.jpg'],
  },
  {
    id: '5',
    title: 'Sport & Adrenalina',
    subtitle: 'Calcio · Pallavolo · Sport · Azione',
    coverImage: '/foto/nightlife-2.jpg',
    spanClass: 'col-span-1 row-span-2',
    images: ['/foto/nightlife-2.jpg'],
  },
  {
    id: '6',
    title: 'Business & Food',
    subtitle: 'Ristoranti · Attività · Food photography',
    coverImage: '/foto/territorio-cover.jpg',
    spanClass: 'col-span-2 row-span-1',
    images: ['/foto/territorio-cover.jpg', '/foto/territorio-1.jpg'],
  },
  {
    id: '7',
    title: 'Shooting & Dettaglio',
    subtitle: 'Ritratti · Prodotto · Cube Light',
    coverImage: '/foto/shooting-cover.jpg',
    spanClass: 'col-span-1 row-span-1',
    images: ['/foto/shooting-cover.jpg', '/foto/nightlife-3.jpg'],
  },
  {
    id: '8',
    title: 'Social Content & Reel',
    subtitle: 'Instagram · TikTok · Reel · Promo video',
    coverImage: '/foto/nightlife-3.jpg',
    spanClass: 'col-span-1 row-span-1',
    images: ['/foto/nightlife-3.jpg', '/foto/nightlife-2.jpg'],
  },
];

const EASE = [0.76, 0, 0.24, 1] as [number, number, number, number];
const TRANSITION = { duration: 0.8, ease: EASE };

// ─── Staggered text word-by-word ───────────────────────────────────
function AnimatedTitle({
  text,
  className = '',
  delayStart = 0.15,
  stagger = 0.06,
}: {
  text: string;
  className?: string;
  delayStart?: number;
  stagger?: number;
}) {
  const words = text.split(' ');
  return (
    <span className={className} aria-label={text}>
      {words.map((word, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, y: 28, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
          transition={{
            delay: delayStart + i * stagger,
            duration: 0.55,
            ease: EASE,
          }}
          className="inline-block mr-[0.25em]"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
}

// ─── Parallax: muove un elemento in Y in base allo scroll del container ──
// Cherry-pick da Framer Motion: useScroll(target, container) + useTransform
function Parallax({
  children,
  container,
  speed = 40,
  className = '',
}: {
  children: React.ReactNode;
  container?: RefObject<HTMLDivElement | null>;
  speed?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    container,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [speed, -speed]);
  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}

// ─── Reveal on scroll (whileInView) ────────────────────────────────
function Reveal({
  children,
  delay = 0,
  y = 32,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ delay, duration: 0.7, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Count-up animato (Intersection Observer + rAF) ─────────────────
function CountUp({
  target,
  prefix = '',
  suffix = '',
  duration = 1800,
  scrollRoot,
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  scrollRoot?: RefObject<HTMLDivElement | null>;
}) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const startTime = performance.now();
          const tick = (now: number) => {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.round(eased * target));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.5, root: scrollRoot?.current ?? null }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration, scrollRoot]);

  const fmt = (n: number) =>
    n >= 1000 ? n.toLocaleString('it-IT') : String(n);

  return (
    <span ref={ref}>
      {prefix}{fmt(count)}{suffix}
    </span>
  );
}

// ─── Camera canvas scrubber ────────────────────────────────────────
const FRAME_COUNT = 120;
const EAGER_FRAMES = 12; // carica subito i primi 12, il resto on-demand

function CameraCanvas({ progress }: { progress: MotionValue<number> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>(Array(FRAME_COUNT).fill(null));
  const loadedAll = useRef(false);

  const drawFrame = useRef((index: number) => {
    const canvas = canvasRef.current;
    const img = framesRef.current[index];
    if (!canvas || !img || !img.complete) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const srcW = img.naturalWidth;
    const srcH = img.naturalHeight;
    if (!srcW || !srcH) return;
    if (canvas.width !== srcW || canvas.height !== srcH) {
      canvas.width = srcW;
      canvas.height = srcH;
    }
    ctx.clearRect(0, 0, srcW, srcH);
    ctx.drawImage(img, 0, 0);
  });

  const loadFrame = useRef((i: number) => {
    const idx = i - 1;
    if (framesRef.current[idx]) return;
    const img = new Image();
    img.src = `/foto/camera-frames/ezgif-frame-${String(i).padStart(3, '0')}.jpg`;
    img.onload = () => {
      framesRef.current[idx] = img;
      if (idx === 0) drawFrame.current(0);
    };
    framesRef.current[idx] = img;
  });

  useEffect(() => {
    // Carica subito i primi frame
    for (let i = 1; i <= EAGER_FRAMES; i++) loadFrame.current(i);

    // Carica il resto quando il canvas entra in viewport
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !loadedAll.current) {
        loadedAll.current = true;
        for (let i = EAGER_FRAMES + 1; i <= FRAME_COUNT; i++) loadFrame.current(i);
        observer.disconnect();
      }
    }, { threshold: 0.1 });
    if (canvasRef.current) observer.observe(canvasRef.current);

    const unsub = progress.on('change', (v) => {
      const index = Math.min(Math.floor(v * FRAME_COUNT), FRAME_COUNT - 1);
      requestAnimationFrame(() => drawFrame.current(index));
    });
    return () => { unsub(); observer.disconnect(); };
  }, [progress]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-auto max-h-[80vh] object-contain block"
    />
  );
}

// ─── App phases ────────────────────────────────────────────────────
// loading   → schermo % che sale
// burst     → foto volano dal centro alla griglia (con misura DOM)
// interactive → normale
type AppPhase = 'loading' | 'burst' | 'interactive';

export default function Portfolio() {
  const [phase, setPhase] = useState<AppPhase>('loading');
  const [view, setView] = useState<'GRID' | 'ABOUT'>('GRID');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [gridScrollY, setGridScrollY] = useState(0);
  const [showIntro, setShowIntro] = useState(false);

  // Scroll progress bar (Framer Motion useScroll + spring smoothing)
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 25, restDelta: 0.001 });

  // Burst state
  const cardRefs = useRef<Array<HTMLDivElement | null>>(Array(PROJECTS.length).fill(null));
  const [burstOffsets, setBurstOffsets] = useState<Array<{ x: number; y: number }>>([]);
  const [burstReady, setBurstReady] = useState(false);
  const [burstAnimating, setBurstAnimating] = useState(false);

  // Chiude il dettaglio e riporta la griglia a posizione naturale
  const closeDetail = () => {
    setSelectedId(null);
    setGridScrollY(0);
  };

  // Chiude l'intro e riporta la griglia
  const closeIntro = () => {
    setShowIntro(false);
    setGridScrollY(0);
  };

  // ── History API: freccette browser ──────────────────────────────
  // Ogni volta che si apre una "schermata" (intro, detail, about)
  // pusho uno stato nella history → il tasto ← torna indietro
  useEffect(() => {
    if (showIntro || selectedId || view === 'ABOUT') {
      window.history.pushState({ overlay: true }, '');
    }
  }, [showIntro, selectedId, view]);

  useEffect(() => {
    const onPop = () => {
      if (selectedId) { closeDetail(); return; }
      if (showIntro)  { closeIntro();  return; }
      if (view === 'ABOUT') { setView('GRID'); }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, showIntro, view]);

  // ── Loading counter ──
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(p => {
        const next = Math.min(p + Math.floor(Math.random() * 15) + 5, 100);
        if (next >= 100) {
          clearInterval(interval);
          // 300ms dopo il 100% → cambio fase (loading screen parte a svanire)
          // Il loading screen impiega 500ms a sparire → burst parte dopo 300+560=860ms, loading gone a 300+500=800ms
          setTimeout(() => setPhase('burst'), 300);
          return 100;
        }
        return next;
      });
    }, 100);
    return () => clearInterval(interval);
  }, []);

  // ── Genera posizioni scatter casuali (fuori dal viewport) ──
  // Sequenza:
  //   1. Grid monta invisibile ai posti naturali
  //   2. Genero offsets casuali distribuiti attorno al bordo del viewport
  //   3. burstReady=true → cards saltano istantaneamente alle posizioni scatter
  //   4. burstAnimating=true → volano verso le posizioni griglia con stagger
  useEffect(() => {
    if (phase !== 'burst' || burstReady) return;

    const t = setTimeout(() => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const maxDist = Math.max(vw, vh);

      // Distribuisco equamente attorno alla circonferenza, + rumore casuale
      const offsets = PROJECTS.map((_, i) => {
        const angle =
          (i / PROJECTS.length) * Math.PI * 2 + (Math.random() - 0.5) * 1.0;
        const dist = maxDist * (0.65 + Math.random() * 0.5);
        return {
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist,
        };
      });

      setBurstOffsets(offsets);
      setBurstReady(true);

      requestAnimationFrame(() =>
        requestAnimationFrame(() => setBurstAnimating(true))
      );
    }, 560);

    return () => clearTimeout(t);
  }, [phase, burstReady]);

  // ── Dopo il burst: cards atterrano → griglia scrolla su → card hero si espande ──
  useEffect(() => {
    if (!burstAnimating) return;

    // 1. Tutte le card atterrano (~1.2s) → diventa interactive
    const t1 = setTimeout(() => setPhase('interactive'), 1300);

    // 2. Scroll automatico verso l'alto (come nel video reference)
    const t2 = setTimeout(() => {
      setGridScrollY(-Math.round(window.innerHeight * 0.36));
    }, 1350);

    // 3. Intro screen si apre (presentazione fotografo)
    const t3 = setTimeout(() => setShowIntro(true), 2500);

    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [burstAnimating]);

  const isGridVisible = !selectedId && !showIntro && view !== 'ABOUT';

  // ── Calcola lo stato animate per ogni card in base alla fase ──
  const getCardAnimate = (index: number) => {
    if (phase === 'loading') return { opacity: 0, scale: 0, x: 0, y: 0 };

    if (!burstReady) {
      // Fase measuring: invisible ai posti naturali
      return { opacity: 0, scale: 0, x: 0, y: 0 };
    }

    if (!burstAnimating) {
      // Posizione scatter: card fuori viewport, dimensione quasi normale
      const off = burstOffsets[index] ?? { x: 0, y: 0 };
      return { opacity: 0, scale: 0.85, x: off.x, y: off.y };
    }

    // Animazione verso la griglia
    return { opacity: 1, scale: 1, x: 0, y: 0 };
  };

  const getCardTransition = (index: number) => {
    if (!burstAnimating) return { duration: 0 };
    return {
      delay: index * 0.045,
      duration: 0.95,
      ease: [0.34, 1.15, 0.64, 1] as [number, number, number, number],
    };
  };

  return (
    <LayoutGroup>
      <div className="min-h-screen bg-[#0a0a0a] text-[#f5f5f5] font-sans overflow-hidden">

        {/* ── Scroll progress bar (top, hairline) ── */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX, transformOrigin: '0% 50%' }}
          className="fixed top-0 left-0 right-0 h-[2px] bg-white/70 z-[60] pointer-events-none mix-blend-difference"
        />

        {/* ── Credit badge (fisso, sempre sopra a tutto) ── */}
        <div className="fixed bottom-4 left-4 md:bottom-6 md:left-6 z-[70] flex flex-col gap-0.5 bg-[#0a0a0a]/60 backdrop-blur-md border border-white/10 rounded-2xl px-3.5 py-2.5">
          <a
            href="https://www.instagram.com/riccardosordini__/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] uppercase tracking-[0.15em] text-white/85 hover:text-white transition-colors"
          >
            Sito di <span className="text-white">@riccardosordini__</span>
          </a>
          <a
            href="https://l.instagram.com/?u=https%3A%2F%2Friccardo-portfolio.aureavisual.agency%2F%3Futm_source%3Dig%26utm_medium%3Dsocial%26utm_content%3Dlink_in_bio%26fbclid%3DPAZXh0bgNhZW0CMTEAc3J0YwZhcHBfaWQPOTM2NjE5NzQzMzkyNDU5AAGn3dsmjFHXJ_TQld_iZJIdTALBENolz6JEQN55coCMohSKs-Y0lwu1HdQJpps_aem_-z0LOWs6xHgv4K1BYEM-ew&e=AUABZeHswtiilFBZGqM-YhJJ0-DRPEI78B3_L_lI-tbU5yDC0CY6bb9ffPYJp_0AVfaKhmDlO7cWUrKvpogq1SjZKVc0JdhzXRcC2LII2Uj2HiTLAsWRpmLINMlaedXsPeq20Gc"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] uppercase tracking-[0.15em] text-white/50 hover:text-white/80 transition-colors"
          >
            Visita il suo portfolio →
          </a>
        </div>

        {/* ── Loading Screen ── */}
        <AnimatePresence>
          {phase === 'loading' && (
            <motion.div
              key="loader"
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="fixed inset-0 z-50 bg-[#0a0a0a] flex items-center justify-center"
            >
              <motion.span
                key={progress}
                initial={{ opacity: 0.4, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15 }}
                className="font-mono text-sm text-white/70 tabular-nums"
              >
                {progress}%
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Navigation ── */}
        <motion.nav
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6, ease: EASE }}
          className="fixed top-0 left-0 w-full px-4 md:px-6 py-4 md:py-5 flex justify-between items-center z-50 text-white bg-[#0a0a0a]/50 backdrop-blur-md border-b border-white/5"
        >
          {/* Brand — logo verticale ruotato 90° = signature orizzontale */}
          <button
            onClick={() => { setView('GRID'); closeDetail(); closeIntro(); }}
            className="hover:opacity-70 transition-opacity min-h-[44px] flex items-center"
            aria-label="kowoo9 — torna alla home"
          >
            <span className="block h-7 md:h-8 w-[140px] md:w-[180px] relative overflow-visible">
              <img
                src="/logo-kowoo9.png"
                alt="kowoo9"
                draggable={false}
                className="absolute top-1/2 left-1/2 h-[140px] md:h-[180px] w-auto -translate-x-1/2 -translate-y-1/2 -rotate-90 select-none origin-center"
              />
            </span>
          </button>

          {/* Nav centrale */}
          <div className="absolute left-1/2 -translate-x-1/2 flex gap-6 md:gap-8 text-[11px] md:text-xs uppercase tracking-[0.2em]">
            <button
              className={`transition-opacity duration-300 min-h-[44px] flex items-center ${view !== 'ABOUT' ? 'opacity-100' : 'opacity-45 hover:opacity-100'}`}
              onClick={() => { setView('GRID'); closeDetail(); }}
              aria-current={view !== 'ABOUT' ? 'page' : undefined}
            >
              Work
            </button>
            <button
              className={`transition-opacity duration-300 min-h-[44px] flex items-center ${view === 'ABOUT' ? 'opacity-100' : 'opacity-45 hover:opacity-100'}`}
              onClick={() => setView('ABOUT')}
              aria-current={view === 'ABOUT' ? 'page' : undefined}
            >
              About
            </button>
          </div>

          {/* WhatsApp CTA */}
          <a
            href="https://wa.me/393275553140"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Contattami su WhatsApp"
            className="text-[11px] md:text-xs uppercase tracking-[0.2em] border border-white/30 px-3 md:px-4 py-2 md:py-1.5 rounded-full hover:bg-white hover:text-black transition-colors min-h-[44px] flex items-center"
          >
            <span className="hidden md:inline">Contattami</span>
            <span className="md:hidden">Scrivimi</span>
          </a>
        </motion.nav>

        {/* ── Main Grid ── */}
        <motion.main
          animate={{ opacity: isGridVisible ? 1 : 0, scale: isGridVisible ? 1 : 0.95 }}
          transition={TRANSITION}
          className={`pt-20 md:pt-24 px-3 md:px-4 pb-10 md:pb-12 max-w-[2000px] mx-auto min-h-screen ${!isGridVisible ? 'pointer-events-none' : ''}`}
        >
          <motion.div
            animate={{ y: gridScrollY }}
            transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 auto-rows-[180px] sm:auto-rows-[250px] md:auto-rows-[350px] gap-2 md:gap-4 grid-flow-dense">
              {PROJECTS.map((project, index) => (
                <motion.div
                  key={project.id}
                  ref={el => { cardRefs.current[index] = el; }}
                  animate={getCardAnimate(index)}
                  transition={getCardTransition(index)}
                  className={`relative group cursor-crosshair overflow-hidden bg-[#1a1a1a] ${project.spanClass}`}
                  onClick={() => { if (phase === 'interactive') setSelectedId(project.id); }}
                >
                  <div className="w-full h-full">
                    <img
                      src={project.coverImage}
                      alt={project.title}
                      loading={index < 4 ? 'eager' : 'lazy'}
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
                    />
                  </div>
                  {/* Hover overlay con titolo (cherry-pick: editorial card) */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 md:p-5 translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500">
                    <p className="text-[10px] md:text-[11px] uppercase tracking-[0.22em] text-white/70 mb-1">{project.subtitle.split(' · ')[0]}</p>
                    <p className="text-sm md:text-base font-medium text-white leading-tight">{project.title}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </motion.main>

        {/* ── Detail Overlay ── */}
        <AnimatePresence>
          {selectedId && (
            <DetailView
              project={PROJECTS.find(p => p.id === selectedId)!}
              onClose={closeDetail}
            />
          )}
        </AnimatePresence>

        {/* ── Intro Screen ── */}
        <AnimatePresence>
          {showIntro && <IntroView onClose={closeIntro} />}
        </AnimatePresence>

        {/* ── About Overlay ── */}
        <AnimatePresence>
          {view === 'ABOUT' && <AboutView onClose={() => setView('GRID')} />}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
}

// ═══════════════════════════════════════════════════════════════════
// DETAIL VIEW — immagine sinistra + pannello testo destra
// ═══════════════════════════════════════════════════════════════════
function DetailView({ project, onClose }: { project: Project; onClose: () => void }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const goTo = (idx: number) => setCurrentIndex(Math.max(0, Math.min(idx, project.images.length - 1)));

  // Keyboard nav: ← → per navigare, ESC per chiudere
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft')  goTo(currentIndex - 1);
      if (e.key === 'ArrowRight') goTo(currentIndex + 1);
      if (e.key === 'Escape')     onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, project.images.length]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="fixed inset-0 z-50 bg-[#0a0a0a] flex flex-col md:flex-row"
    >
      {/* ── Immagine (sinistra su desktop, top su mobile) ── */}
      <div className="relative overflow-hidden flex-1 min-h-0 h-[60vh] md:h-auto">
        <motion.div
          className="flex h-full w-full"
          animate={{ x: `-${currentIndex * 100}%` }}
          transition={TRANSITION}
        >
          {project.images.map((img, idx) => (
            <div
              key={idx}
              className="w-full h-full flex-shrink-0 flex items-center justify-center p-3 md:p-6"
            >
              <img
                src={img}
                alt={`${project.title} ${idx + 1}`}
                className="block max-w-full max-h-full w-auto h-auto object-contain select-none"
                draggable={false}
              />
            </div>
          ))}
        </motion.div>

        {/* Zone click prev/next */}
        <button
          aria-label="Foto precedente"
          className="absolute left-0 top-0 w-1/2 h-full cursor-w-resize z-20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          onClick={() => goTo(currentIndex - 1)}
          disabled={currentIndex === 0}
        />
        <button
          aria-label="Foto successiva"
          className="absolute right-0 top-0 w-1/2 h-full cursor-e-resize z-20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          onClick={() => goTo(currentIndex + 1)}
          disabled={currentIndex === project.images.length - 1}
        />
      </div>

      {/* ── Pannello testo (destra su desktop, bottom su mobile) ── */}
      <motion.div
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 24 }}
        transition={{ delay: 0.15, duration: 0.55, ease: EASE }}
        className="w-full md:w-64 flex-shrink-0 flex flex-col justify-between border-t md:border-t-0 md:border-l border-white/5 px-5 md:px-7 pt-5 md:pt-8 pb-5 md:pb-8"
      >
        {/* Tasto chiudi */}
        <button
          onClick={onClose}
          aria-label="Chiudi dettaglio e torna al portfolio"
          className="text-[11px] uppercase tracking-[0.22em] text-white/55 hover:text-white transition-colors self-start min-h-[44px] flex items-center"
        >
          ← Work
        </button>

        {/* Titolo + subtitle */}
        <div className="flex flex-col gap-5">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-white/45 mb-3">
              {String(currentIndex + 1).padStart(2, '0')} / {String(project.images.length).padStart(2, '0')}
            </p>
            <h1 className="text-xl md:text-2xl font-medium leading-snug tracking-tight text-white">
              <AnimatedTitle text={project.title} delayStart={0.2} stagger={0.07} />
            </h1>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55, duration: 0.4, ease: EASE }}
              className="text-[11px] uppercase tracking-[0.2em] text-white/55 mt-3 leading-relaxed"
            >
              {project.subtitle}
            </motion.p>
          </div>

          {/* Thumbnails — verticali desktop, orizzontali mobile */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.45, ease: EASE }}
            className="flex flex-row md:flex-col gap-2 md:gap-1.5"
          >
            {project.images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => goTo(idx)}
                aria-label={`Vai a foto ${idx + 1} di ${project.images.length}`}
                aria-current={currentIndex === idx ? 'true' : undefined}
                className={`flex-1 md:flex-none md:w-full h-12 overflow-hidden transition-opacity duration-300 ${
                  currentIndex === idx ? 'opacity-100' : 'opacity-30 hover:opacity-65'
                }`}
              >
                <img src={img} className="w-full h-full object-cover" alt="" />
              </button>
            ))}
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// INTRO VIEW — schermata di presentazione del fotografo
// Si apre dopo l'animazione di scatter + scroll della griglia
// ═══════════════════════════════════════════════════════════════════
function IntroView({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.04 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.75, ease: EASE }}
      className="fixed inset-0 z-30"
    >
      {/* ══ MOBILE: foto full-cover ══ */}
      <div className="absolute inset-0 md:hidden">
        <img src="/foto/hero.jpg" alt="Luca Covarelli" className="w-full h-full object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/30" />
      </div>

      {/* ══ DESKTOP: layout split — testo sx, foto dx ══ */}
      <div className="absolute inset-0 hidden md:flex">
        {/* Sfondo scuro lato testo */}
        <div className="flex-1 bg-[#0a0a0a]" />
        {/* Foto a destra a proporzioni naturali */}
        <div className="w-[42%] h-full relative overflow-hidden">
          <img
            src="/foto/hero.jpg"
            alt="Luca Covarelli"
            className="w-full h-full object-cover object-top"
          />
          {/* Sfumatura che unisce foto allo sfondo scuro */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-transparent to-transparent" />
        </div>
      </div>

      {/* ── Top bar ── */}
      <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-10">
        <motion.span
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5, ease: EASE }}
          className="text-xs uppercase tracking-[0.3em] text-white/70"
        >
          kowoo9
        </motion.span>
        <motion.span
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.5, ease: EASE }}
          className="text-xs text-white/55 uppercase tracking-[0.2em]"
        >
          @kowoo9.ph
        </motion.span>
      </div>

      {/* ── Marcatori laterali (decorativi) ── */}
      <motion.span aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}
        className="absolute left-6 top-1/2 -translate-y-1/2 text-white/45 text-base z-10 select-none">+</motion.span>
      <motion.span aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}
        className="absolute right-6 top-1/2 -translate-y-1/2 text-white/45 text-base z-10 select-none hidden md:block">+</motion.span>


      {/* ── Contenuto — sempre su sfondo scuro (sinistra su desktop, bottom su mobile) ── */}
      <div className="absolute bottom-0 left-0 md:right-[42%] right-0 px-6 sm:px-8 md:px-14 pb-8 sm:pb-10 md:pb-14 z-10 flex flex-col gap-5">

        <motion.p
          initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6, ease: EASE }}
          className="text-[11px] uppercase tracking-[0.32em] text-white/45"
        >
          Fotografo &amp; Videomaker · Città di Castello, Umbria
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 32, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ delay: 0.7, duration: 0.85, ease: EASE }}
          className="text-5xl md:text-7xl lg:text-[5.5rem] font-medium leading-[0.9] tracking-tight text-white"
        >
          Luca<br />Covarelli
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.95, duration: 0.6, ease: EASE }}
          className="text-sm md:text-base text-white/50 leading-relaxed max-w-md"
        >
          Racconto persone, luoghi ed emozioni attraverso foto e video — autentici, non solo belli.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.6, ease: EASE }}
          className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-1"
        >
          <span className="text-[11px] text-white/50 tracking-[0.12em]">
            +4.400 Instagram &nbsp;·&nbsp; +37.000 TikTok
          </span>
          <div className="flex gap-3 sm:ml-auto w-full sm:w-auto">
            <a
              href="https://wa.me/393275553140"
              target="_blank" rel="noopener noreferrer"
              aria-label="Contattami su WhatsApp"
              className="text-[11px] uppercase tracking-[0.2em] border border-white/30 px-5 py-3 min-h-[44px] rounded-full hover:bg-white hover:text-black transition-colors duration-200 flex items-center justify-center flex-1 sm:flex-none"
            >
              Contattami
            </a>
            <button
              onClick={onClose}
              className="text-[11px] uppercase tracking-[0.2em] bg-white text-black px-5 py-3 min-h-[44px] rounded-full hover:bg-white/85 transition-colors duration-200 flex items-center justify-center flex-1 sm:flex-none"
            >
              Scopri il portfolio →
            </button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// ABOUT VIEW — dati reali con animazioni scroll
// ═══════════════════════════════════════════════════════════════════
function AboutView({ onClose: _onClose }: { onClose: () => void }) {
  const [activeSection, setActiveSection] = useState('bio');

  const sectionRefs = {
    bio:      useRef<HTMLDivElement>(null),
    servizi:  useRef<HTMLDivElement>(null),
    gear:     useRef<HTMLDivElement>(null),
    numeri:   useRef<HTMLDivElement>(null),
    contatti: useRef<HTMLDivElement>(null),
  };

  // ── Camera scroll animation ──────────────────────────────────────
  const aboutScrollRef = useRef<HTMLDivElement>(null);
  const cameraScrollRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: camProgress } = useScroll({
    target: cameraScrollRef,
    container: aboutScrollRef,
    offset: ['start start', 'end end'],
  });

  const scrollTo = (key: keyof typeof sectionRefs) => {
    sectionRefs[key].current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const container = document.getElementById('about-scroll');
    if (!container) return;
    const onScroll = () => {
      const sy = container.scrollTop;
      const entries = Object.entries(sectionRefs) as [string, RefObject<HTMLDivElement>][];
      for (let i = entries.length - 1; i >= 0; i--) {
        const el = entries[i][1].current;
        if (el && el.offsetTop - 140 <= sy) { setActiveSection(entries[i][0]); break; }
      }
    };
    container.addEventListener('scroll', onScroll);
    return () => container.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { key: 'bio',      label: 'Chi sono' },
    { key: 'servizi',  label: 'Servizi' },
    { key: 'gear',     label: 'Attrezzatura' },
    { key: 'numeri',   label: 'Numeri' },
    { key: 'contatti', label: 'Contatti' },
  ];

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={TRANSITION}
      className="fixed inset-0 z-40 bg-black flex"
    >
      {/* ── Sidebar ── */}
      <div className="hidden md:flex flex-col w-60 flex-shrink-0 pt-36 px-8 pb-8 border-r border-white/5">
        <div className="mb-6">
          <p className="text-sm font-medium text-white">Luca Covarelli</p>
          <p className="text-xs text-white/40 mt-1">kowoo9 · Fotografo & Videomaker</p>
          <p className="text-xs text-white/45 mt-0.5">Città di Castello, Umbria</p>
        </div>
        <div className="w-6 h-px bg-white/10 mb-6" />
        <nav className="flex flex-col gap-0.5" aria-label="Sezioni pagina">
          {navItems.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => scrollTo(key as keyof typeof sectionRefs)}
              aria-current={activeSection === key ? 'true' : undefined}
              className={`text-left text-xs min-h-[44px] flex items-center gap-2 transition-all duration-200 ${activeSection === key ? 'text-white' : 'text-white/45 hover:text-white/70'}`}
            >
              <motion.span
                aria-hidden="true"
                animate={{ width: activeSection === key ? 12 : 0, opacity: activeSection === key ? 1 : 0 }}
                transition={{ duration: 0.25 }}
                className="h-px bg-white overflow-hidden flex-shrink-0"
              />
              {label}
            </button>
          ))}
        </nav>
        <div className="mt-auto pt-8">
          <p className="text-[11px] text-white/45 italic leading-relaxed">
            &ldquo;Dalla scena più caotica al dettaglio più piccolo, racconto tutto.&rdquo;
          </p>
        </div>
      </div>

      {/* ── Mobile section tabs ── */}
      <nav
        aria-label="Sezioni pagina"
        className="md:hidden fixed top-[57px] left-0 right-0 z-30 bg-black/90 backdrop-blur-md border-b border-white/5 overflow-x-auto"
      >
        <div className="flex gap-1 px-4 py-2 whitespace-nowrap">
          {navItems.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => scrollTo(key as keyof typeof sectionRefs)}
              aria-current={activeSection === key ? 'true' : undefined}
              className={`text-[11px] uppercase tracking-[0.18em] px-3 min-h-[44px] flex items-center rounded-full transition-colors ${
                activeSection === key
                  ? 'text-white bg-white/10'
                  : 'text-white/50 hover:text-white/80'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </nav>

      {/* ── Scroll content ── */}
      <div id="about-scroll" ref={aboutScrollRef} className="flex-1 overflow-y-auto pt-36 md:pt-32 px-5 sm:px-8 md:px-16 pb-32 md:pb-40">
        <div className="max-w-3xl flex flex-col gap-20 md:gap-28">

          {/* BIO */}
          <section ref={sectionRefs.bio} className="flex flex-col gap-16">

            <Parallax container={aboutScrollRef} speed={20}>
              <Reveal y={50}>
                <h2 className="text-4xl md:text-6xl leading-[1.05] font-medium tracking-tight">
                  Fotografo e videomaker.<br />
                  <span className="text-white/35 font-light">Racconto persone, luoghi ed emozioni.</span>
                </h2>
              </Reveal>
            </Parallax>

            <Reveal delay={0.1}>
              <p className="text-xl md:text-2xl leading-relaxed text-white/65 font-light">
                Realizzo contenuti visivi per eventi, attività e territorio — autentici, non solo belli.
              </p>
            </Reveal>

            {/* Pull-quote editoriale — unico uso del serif italic */}
            <Reveal delay={0.15}>
              <blockquote className="border-l border-white/20 pl-6 md:pl-8 my-2">
                <p className="em-serif text-2xl md:text-3xl leading-snug text-white/70">
                  &ldquo;Dalla scena più caotica al dettaglio più piccolo, racconto tutto.&rdquo;
                </p>
              </blockquote>
            </Reveal>

            <div className="flex flex-col gap-6">
              <h3 className="text-xs uppercase tracking-[0.25em] text-white/55 mb-6">Come è iniziato tutto</h3>

              <Reveal delay={0}>
                <p className="text-base md:text-lg text-white/65 leading-relaxed font-light">
                  Tutto è iniziato in modo semplice: uscendo ogni giorno con un amico che portava sempre con sé la macchina fotografica. Tra scatti spontanei, paesaggi e momenti quotidiani, è nata una passione che nel tempo è cresciuta sempre di più.
                </p>
              </Reveal>

              <Reveal delay={0.08}>
                <p className="text-base md:text-lg text-white/65 leading-relaxed font-light">
                  Ad un certo punto ho capito che il lavoro che volevo non era stare chiuso dentro quattro muri — ma muovermi, lavorare a contatto con le persone e vivere ciò che succede fuori.
                </p>
              </Reveal>

              <Reveal delay={0.16}>
                <p className="text-base md:text-lg text-white/65 leading-relaxed font-light">
                  Da lì ho deciso di investire concretamente in questo percorso, partendo da zero, farmi conoscere nella mia zona e trasformare una passione in una professione.
                </p>
              </Reveal>
            </div>

            <div>
              <h3 className="text-xs uppercase tracking-[0.25em] text-white/45 mb-6">Il mio stile</h3>
              <div className="flex flex-col gap-4">
                <Reveal delay={0}>
                  <p className="text-base md:text-lg text-white/65 leading-relaxed font-light">
                    Cinematografico, con forti contrasti, luci calde e ombre profonde. Lavoro spesso in bianco e nero per valorizzare l&apos;essenza dello scatto e rendere l&apos;immagine più intensa.
                  </p>
                </Reveal>
                <Reveal delay={0.07}>
                  <p className="text-base md:text-lg text-white/65 leading-relaxed font-light">
                    Sia nella fotografia che nel video, cerco di trasmettere energia, atmosfera e autenticità — soprattutto in contesti come eventi, serate e live.
                  </p>
                </Reveal>
              </div>
            </div>
          </section>

          {/* SERVIZI */}
          <section ref={sectionRefs.servizi}>
            <h3 className="text-xs uppercase tracking-[0.25em] text-white/45 mb-14">Servizi</h3>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-80px', root: aboutScrollRef }}
              variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.07 } } }}
              className="grid grid-cols-1 md:grid-cols-2 gap-x-14 gap-y-10"
            >
              {[
                { title: 'Cerimonie & Matrimoni', items: ['Matrimoni', 'Battesimi, comunioni, cresime', 'Lauree e compleanni', 'Sagre paesane'] },
                { title: 'Attività & Business', items: ['Ristoranti e food', 'Negozi e attività commerciali', 'Palestre', 'Contenuti promozionali'] },
                { title: 'Social Content & Reel', items: ['Reel Instagram e TikTok', 'Video promozionali', 'Contenuti verticali', 'Stories e reel live durante eventi'] },
                { title: 'Sport', items: ['Calcio', 'Pallavolo', 'Altri eventi sportivi'] },
                { title: 'Drone & Paesaggio', items: ['Riprese aeree', 'Video paesaggistici', 'Valorizzazione del territorio'] },
                { title: 'Shooting & Dettaglio', items: ['Shooting fotografici', 'Fotografia prodotto', 'Food photography', 'Scatti con Cube Light'] },
                { title: 'Social Media', items: ['Gestione pagine Instagram', 'Creazione contenuti', 'Supporto alla crescita online'] },
              ].map(({ title, items }) => (
                <motion.div
                  key={title}
                  variants={{ hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } }}
                  className="flex flex-col gap-3"
                >
                  <h4 className="text-base font-medium text-white">{title}</h4>
                  <ul className="flex flex-col gap-1.5">
                    {items.map(item => (
                      <li key={item} className="text-sm text-white/60 flex items-start gap-2">
                        <span className="text-white/30 flex-shrink-0 mt-0.5">—</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </motion.div>
          </section>

          {/* GEAR */}
          <section ref={sectionRefs.gear}>
            <h3 className="text-xs uppercase tracking-[0.25em] text-white/45 mb-14">Attrezzatura</h3>

            {/* Camera scroll animation — mobile: stacked, desktop: side-by-side */}
            <div ref={cameraScrollRef} className="relative mb-16 md:min-h-[200vh]">
              <div className="md:sticky md:top-0 md:h-screen flex flex-col md:flex-row md:items-center gap-10 md:gap-0 md:overflow-hidden">

                {/* Specs */}
                <div className="md:w-[45%] flex flex-col gap-6 md:gap-8 md:pr-8 z-10">
                  <div>
                    <p className="text-xs text-white/45 uppercase tracking-[0.15em] mb-2">Corpo macchina</p>
                    <p className="text-3xl md:text-5xl font-medium">Sony A7 IV</p>
                  </div>
                  <div className="flex flex-col gap-4 md:gap-5">
                    {[
                      { label: 'Sensore', value: '33 MP Full-Frame BSI CMOS' },
                      { label: 'Video', value: '4K 60fps — 10-bit 4:2:2' },
                      { label: 'Messa a fuoco', value: 'Real-time Eye AF / Animal AF' },
                      { label: 'Stabilizzazione', value: '5.5 stop IBIS' },
                      { label: 'Connettività', value: 'Wi-Fi 5 GHz · Bluetooth 5.0' },
                    ].map(({ label, value }) => (
                      <div key={label} className="flex flex-col gap-0.5">
                        <p className="text-[10px] uppercase tracking-[0.18em] text-white/50">{label}</p>
                        <p className="text-sm text-white/80">{value}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Canvas scrubber — mobile: h-auto visibile, desktop: sticky */}
                <div className="flex-1 w-full h-[55vw] md:h-full flex items-center justify-center">
                  <CameraCanvas progress={camProgress} />
                </div>

              </div>
            </div>

            <div className="mb-12">
              <Reveal>
                <p className="text-xs text-white/45 uppercase tracking-[0.15em] mb-8">Lenti principali</p>
              </Reveal>
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, root: aboutScrollRef }}
                variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }}
                className="flex flex-col gap-7"
              >
                {[
                  { name: 'Sony 70–200mm f/2.8 GM II', note: 'Qualità elevata per eventi, sport e ritratti' },
                  { name: 'Sony 24–50mm f/2.8', note: 'Perfetto per contenuti dinamici e video' },
                  { name: 'Samyang 35–150mm f/2–2.8', note: 'Massima versatilità operativa' },
                ].map(({ name, note }) => (
                  <motion.div
                    key={name}
                    variants={{ hidden: { opacity: 0, x: -20 }, visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: EASE } } }}
                  >
                    <p className="text-lg md:text-xl font-medium">{name}</p>
                    <p className="text-sm text-white/55 mt-0.5">{note}</p>
                  </motion.div>
                ))}
              </motion.div>
            </div>

            <div>
              <Reveal>
                <p className="text-xs text-white/45 uppercase tracking-[0.15em] mb-6">Altra attrezzatura</p>
              </Reveal>
              <motion.ul
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, root: aboutScrollRef }}
                variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.06 } } }}
                className="flex flex-col gap-2"
              >
                {['Drone DJI Mini 5 Pro', 'Flash e luci per ambienti low-light', 'Luci e attrezzature per set fotografici', 'Cube Light per fotografia di dettaglio', 'Treppiede e rig per video', 'MacBook per editing foto e video'].map(item => (
                  <motion.li
                    key={item}
                    variants={{ hidden: { opacity: 0, x: -16 }, visible: { opacity: 1, x: 0, transition: { duration: 0.4 } } }}
                    className="text-sm text-white/60 flex items-start gap-2"
                  >
                    <span className="text-white/30 flex-shrink-0 mt-0.5">—</span>
                    {item}
                  </motion.li>
                ))}
              </motion.ul>
            </div>
          </section>

          {/* NUMERI */}
          <section ref={sectionRefs.numeri}>
            <h3 className="text-xs uppercase tracking-[0.25em] text-white/45 mb-14">Numeri</h3>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, root: aboutScrollRef }}
              variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }}
              className="grid grid-cols-2 md:grid-cols-4 gap-10"
            >
              {[
                { target: 4400,  prefix: '+', suffix: '',  label: 'Follower Instagram' },
                { target: 37000, prefix: '+', suffix: '',  label: 'Follower TikTok' },
                { target: 7,     prefix: '',  suffix: '+', label: 'Categorie di servizio' },
                { target: 360,   prefix: '',  suffix: '°', label: 'Visual storytelling' },
              ].map(({ target, prefix, suffix, label }) => (
                <motion.div
                  key={label}
                  variants={{ hidden: { opacity: 0, y: 30, scale: 0.9 }, visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: EASE } } }}
                >
                  <p className="text-4xl md:text-5xl font-medium tabular-nums">
                    <CountUp target={target} prefix={prefix} suffix={suffix} scrollRoot={aboutScrollRef} />
                  </p>
                  <p className="text-xs text-white/55 mt-2 leading-relaxed">{label}</p>
                </motion.div>
              ))}
            </motion.div>

            <Reveal delay={0.2} className="mt-16 max-w-2xl">
              <div className="border-l border-white/10 pl-6">
                <p className="text-lg text-white/55 leading-relaxed italic">
                  &ldquo;Attraverso foto, video e contenuti visivi, voglio valorizzare il territorio e raccontare realtà locali — in particolare Città di Castello — portandone l&apos;immagine a un livello più alto.&rdquo;
                </p>
              </div>
            </Reveal>
          </section>

          {/* CONTATTI */}
          <section ref={sectionRefs.contatti}>
            <h3 className="text-xs uppercase tracking-[0.25em] text-white/45 mb-4">Contatti</h3>
            <Reveal delay={0.05}>
              <p className="text-sm text-white/50 mb-12">Disponibile in Umbria, Centro Italia e trasferte.</p>
            </Reveal>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, root: aboutScrollRef }}
              variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.09 } } }}
              className="flex flex-col gap-5"
            >
              {[
                { label: 'WhatsApp', href: 'https://wa.me/393275553140', display: '327 555 3140' },
                { label: 'Email', href: 'mailto:luca.covarelli1997@gmail.com', display: 'luca.covarelli1997@gmail.com' },
                { label: 'Instagram', href: 'https://instagram.com/kowoo9.ph', display: '@kowoo9.ph' },
                { label: 'TikTok', href: 'https://tiktok.com/@kowoo9.ph', display: '@kowoo9.ph' },
              ].map(({ label, href, display }) => (
                <motion.a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${label}: ${display}`}
                  variants={{ hidden: { opacity: 0, x: -20 }, visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: EASE } } }}
                  whileHover={{ x: 6 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-baseline gap-4 group w-fit min-h-[44px] py-2"
                >
                  <span className="text-xs text-white/55 uppercase tracking-[0.15em] w-20 flex-shrink-0">{label}</span>
                  <span className="text-lg md:text-xl text-white/75 group-hover:text-white transition-colors duration-200 break-all">{display}</span>
                </motion.a>
              ))}
            </motion.div>

            {/* Recensioni */}
            <div className="mt-20">
              <Reveal>
                <h4 className="text-xs uppercase tracking-[0.25em] text-white/45 mb-10">Dicono di me</h4>
              </Reveal>
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, root: aboutScrollRef }}
                variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.12 } } }}
                className="flex flex-col gap-8"
              >
                {[
                  'Contenuti di alto livello, capaci di valorizzare davvero l\'evento.',
                  'Professionale, veloce e con uno stile riconoscibile.',
                  'Perfetto per chi vuole distinguersi con immagini e video di qualità.',
                ].map((quote, i) => (
                  <motion.blockquote
                    key={i}
                    variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } } }}
                    className="border-l border-white/10 pl-6 text-base text-white/50 italic leading-relaxed"
                  >
                    &ldquo;{quote}&rdquo;
                  </motion.blockquote>
                ))}
              </motion.div>
            </div>
          </section>

        </div>
      </div>
    </motion.div>
  );
}
