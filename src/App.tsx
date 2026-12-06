import { useCallback, useEffect, useRef, useState } from 'react';
import { BottomBar } from './components/BottomBar';
import { CodexSprite } from './components/CodexIcons';
import { GiuseppeRig } from './components/GiuseppeRig';
import { HowGiuseppeModal } from './components/HowGiuseppeModal';
import { MarginaliaCard } from './components/MarginaliaCard';
import { Masthead } from './components/Masthead';
import { OnboardingModal } from './components/OnboardingModal';
import { RecetarioModal } from './components/RecetarioModal';
import { SynthesisModal } from './components/SynthesisModal';
import { PRODUCT_ORDER, PRODUCTS } from './data/catalog';
import { organicAudio } from './engine/organicAudio';
import { StageCanvas } from './engine/StageCanvas';
import type {
  EyeMetrics,
  HudSnapshot,
  IngredientKey,
  KeyboardNodeInfo,
  MarginaliaPayload,
  ProductKey,
  RigHandle,
  StageHandle,
} from './types/giuseppe';

export function App() {
  const skipIntro =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('skipIntro') === '1';
  const initialLab =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('lab') === '1';

  const [currentProd, setCurrentProd] = useState<ProductKey>('notmilk');
  const [labMode, setLabMode] = useState(initialLab);
  const [started, setStarted] = useState(skipIntro);
  const [introOpen, setIntroOpen] = useState(!skipIntro);
  const [synthesisOpen, setSynthesisOpen] = useState(false);
  const [labCelebration, setLabCelebration] = useState(false);
  const [labMastered, setLabMastered] = useState(false);
  const [recetarioOpen, setRecetarioOpen] = useState(false);
  const [howOpen, setHowOpen] = useState(false);
  const [archived, setArchived] = useState<Set<ProductKey>>(() => new Set());
  const [flawlessArchived, setFlawlessArchived] = useState<Set<ProductKey>>(() => new Set());
  const [lastRunFlawless, setLastRunFlawless] = useState(false);
  const [soundOn, setSoundOn] = useState(true);

  const [hudSnapshot, setHudSnapshot] = useState<HudSnapshot>({
    bondCount: 0,
    linkCount: 0,
    totalPairs: 2,
    convergence: 0,
    isLab: false,
    axes: [],
    isDragging: false,
  });

  const [kbNodes, setKbNodes] = useState<KeyboardNodeInfo[]>([]);
  const [kbSelectedId, setKbSelectedId] = useState<IngredientKey | null>(null);

  const [eyeMetrics, setEyeMetrics] = useState<EyeMetrics>({
    x: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 500,
    y: typeof window !== 'undefined' ? window.innerHeight * 0.49 : 360,
    r: 56,
    rigSz: 148,
  });

  const [mastheadBottom, setMastheadBottom] = useState(58);
  const [margPayload, setMargPayload] = useState<MarginaliaPayload | null>(null);
  const [margVisible, setMargVisible] = useState(false);
  const margHideTimerRef = useRef<number | null>(null);
  const margHoveredRef = useRef(false);

  const [demoMode, setDemoMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('demo') === '1';
  });
  const [demoTime, setDemoTime] = useState(0);

  const rigRef = useRef<RigHandle | null>(null);
  const stageRef = useRef<StageHandle | null>(null);

  // Keep <html data-product="..."> & Renaissance audio mode synced per NotCo SKU
  useEffect(() => {
    document.documentElement.dataset.product = labMode ? 'notmilk' : currentProd;
    organicAudio.setMode(labMode ? 'lab' : currentProd);
  }, [currentProd, labMode]);

  // Duck Renaissance chamber music softly while a modal is open
  useEffect(() => {
    organicAudio.setModalDuck(introOpen || synthesisOpen || recetarioOpen || howOpen);
  }, [introOpen, synthesisOpen, recetarioOpen, howOpen]);

  // Awaken Renaissance consort gently on user's first interaction
  useEffect(() => {
    const unlock = () => {
      if (organicAudio.isEnabled()) {
        organicAudio.init();
      }
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Measure masthead bottom dynamically for Marginalia stem alignment
  useEffect(() => {
    const mh = document.getElementById('masthead');
    const updateMh = () => {
      if (mh) {
        setMastheadBottom(mh.getBoundingClientRect().bottom);
      }
    };
    updateMh();
    window.addEventListener('resize', updateMh);
    const ro =
      mh && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(updateMh)
        : null;
    if (mh && ro) ro.observe(mh);
    return () => {
      window.removeEventListener('resize', updateMh);
      ro?.disconnect();
    };
  }, [currentProd, labMode]);

  // 1-Minute Demo Timer (URL ?demo=1 or keyboard D / R when no modal is open)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (introOpen || synthesisOpen || recetarioOpen || howOpen) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.key === 'd' || e.key === 'D') {
        setDemoMode((prev) => {
          const next = !prev;
          if (next) setDemoTime(0);
          return next;
        });
      } else if ((e.key === 'r' || e.key === 'R') && demoMode) {
        setDemoTime(0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [demoMode, introOpen, synthesisOpen, recetarioOpen, howOpen]);

  useEffect(() => {
    if (!demoMode || !started) return;
    let prev = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(0.25, (now - prev) / 1000);
      prev = now;
      setDemoTime((t) => t + dt);
    }, 200);
    return () => window.clearInterval(id);
  }, [demoMode, started]);

  const scheduleMargHide = useCallback((ms: number) => {
    if (margHideTimerRef.current !== null) {
      window.clearTimeout(margHideTimerRef.current);
      margHideTimerRef.current = null;
    }
    if (ms > 0 && !margHoveredRef.current) {
      margHideTimerRef.current = window.setTimeout(() => {
        setMargVisible(false);
      }, ms);
    }
  }, []);

  const handleMarginalia = useCallback(
    (payload: MarginaliaPayload) => {
      setMargPayload(payload);
      setMargVisible(true);
      scheduleMargHide(payload.durationMs ?? 5500);
    },
    [scheduleMargHide]
  );

  const handleHideMarginalia = useCallback(() => {
    if (margHideTimerRef.current !== null) {
      window.clearTimeout(margHideTimerRef.current);
      margHideTimerRef.current = null;
    }
    setMargVisible(false);
  }, []);

  const handleMargMouseEnter = useCallback(() => {
    margHoveredRef.current = true;
    if (margHideTimerRef.current !== null) {
      window.clearTimeout(margHideTimerRef.current);
      margHideTimerRef.current = null;
    }
  }, []);

  const handleMargMouseLeave = useCallback(() => {
    margHoveredRef.current = false;
    if (margVisible) {
      scheduleMargHide(3600);
    }
  }, [margVisible, scheduleMargHide]);

  const handleStart = useCallback(() => {
    organicAudio.init();
    organicAudio.pageTurn();
    setStarted(true);
    setIntroOpen(false);
  }, []);

  const handleSelectProd = useCallback((k: ProductKey) => {
    organicAudio.init();
    organicAudio.pageTurn();
    setStarted(true);
    setIntroOpen(false);
    setSynthesisOpen(false);
    setLabCelebration(false);
    setRecetarioOpen(false);
    setHowOpen(false);
    setLabMode(false);
    setCurrentProd(k);
  }, []);

  const handleToggleLab = useCallback(() => {
    organicAudio.init();
    organicAudio.pageTurn();
    setStarted(true);
    setIntroOpen(false);
    setSynthesisOpen(false);
    setLabCelebration(false);
    setRecetarioOpen(false);
    setHowOpen(false);
    setLabMode((prev) => {
      const next = !prev;
      if (next) {
        handleMarginalia({
          tag: 'Lab Libre · 8 Ingredientes',
          stampText: 'Modo Abierto',
          stampTone: 'neutral',
          pills: ['4 sinergias cruzadas'],
          quote: '«Combina plantas de distintas recetas para descubrir sinergias.»',
          sub: 'Ejemplos: Piña × Repollo · Garbanzo × Girasol · Cacao × Espinaca.',
          durationMs: 6500,
        });
      }
      return next;
    });
  }, [handleMarginalia]);

  const handleSynthesisReady = useCallback((prodKey: ProductKey, flawless: boolean) => {
    setArchived((prev) => {
      const next = new Set(prev);
      next.add(prodKey);
      return next;
    });
    if (flawless) {
      setFlawlessArchived((prev) => {
        const next = new Set(prev);
        next.add(prodKey);
        return next;
      });
    }
    setLastRunFlawless(flawless);
    setLabCelebration(false);
    setSynthesisOpen(true);
  }, []);

  const handleLabComplete = useCallback(() => {
    setLabMastered(true);
    setLabCelebration(true);
    setSynthesisOpen(true);
  }, []);

  const handleNextLamina = useCallback(() => {
    setSynthesisOpen(false);
    setLabCelebration(false);
    const nextSku = PRODUCT_ORDER.find((k) => !archived.has(k) && k !== currentProd);
    if (nextSku) {
      setLabMode(false);
      setCurrentProd(nextSku);
    } else {
      setRecetarioOpen(true);
    }
  }, [archived, currentProd]);

  const handleReplay = useCallback(() => {
    setSynthesisOpen(false);
    setLabCelebration(false);
    stageRef.current?.resetLevel(true);
  }, []);

  const handleCloseSynthesis = useCallback(() => {
    setSynthesisOpen(false);
    setLabCelebration(false);
  }, []);

  const handleHint = useCallback(() => {
    organicAudio.init();
    stageRef.current?.triggerHint();
  }, []);

  const handleReset = useCallback(() => {
    organicAudio.init();
    setSynthesisOpen(false);
    setLabCelebration(false);
    stageRef.current?.resetLevel(true);
  }, []);

  const handleToggleSound = useCallback(() => {
    organicAudio.init();
    const next = !soundOn;
    organicAudio.setEnabled(next);
    setSoundOn(next);
  }, [soundOn]);

  const handleOpenRecetario = useCallback(() => {
    organicAudio.init();
    organicAudio.pageTurn();
    setSynthesisOpen(false);
    setLabCelebration(false);
    setHowOpen(false);
    setRecetarioOpen(true);
  }, []);

  const handleOpenHowGiuseppe = useCallback(() => {
    organicAudio.init();
    organicAudio.pageTurn();
    setRecetarioOpen(false);
    setHowOpen(true);
  }, []);

  const handleKeyboardNodes = useCallback(
    (list: KeyboardNodeInfo[], selectedId: IngredientKey | null) => {
      setKbNodes(list);
      setKbSelectedId(selectedId);
    },
    []
  );

  const hideChrome = introOpen || synthesisOpen;
  const hasBondedUnlinked = kbNodes.some((n) => n.bonded && !n.linked);

  return (
    <>
      <CodexSprite />

      <Masthead
        currentProd={currentProd}
        labMode={labMode}
        archived={archived}
        soundOn={soundOn}
        hidden={hideChrome}
        onSelectProd={handleSelectProd}
        onOpenRecetario={handleOpenRecetario}
        onOpenHowGiuseppe={handleOpenHowGiuseppe}
        onToggleLab={handleToggleLab}
        onHint={handleHint}
        onReset={handleReset}
        onToggleSound={handleToggleSound}
      />

      <StageCanvas
        ref={stageRef}
        currentProd={currentProd}
        labMode={labMode}
        started={started}
        demoMode={demoMode}
        rigRef={rigRef}
        onMarginalia={handleMarginalia}
        onHideMarginalia={handleHideMarginalia}
        onHudSnapshot={setHudSnapshot}
        onSynthesisReady={handleSynthesisReady}
        onLabComplete={handleLabComplete}
        onEyeMetrics={setEyeMetrics}
        onEyeClick={handleOpenHowGiuseppe}
        onKeyboardNodes={handleKeyboardNodes}
      />

      <GiuseppeRig ref={rigRef} currentProd={currentProd} labMode={labMode} />

      <MarginaliaCard
        payload={margPayload}
        visible={margVisible && !hideChrome && !recetarioOpen && !howOpen}
        eyeMetrics={eyeMetrics}
        mastheadBottom={mastheadBottom}
        isDragging={hudSnapshot.isDragging}
        onMouseEnter={handleMargMouseEnter}
        onMouseLeave={handleMargMouseLeave}
        onAction={handleOpenHowGiuseppe}
      />

      {!hideChrome && !recetarioOpen && !howOpen && kbNodes.length > 0 && (
        <nav className="kb-assist-bar" aria-label="Control por teclado de ingredientes">
          {kbNodes.map((n) => (
            <button
              key={n.id}
              type="button"
              className={kbSelectedId === n.id ? 'is-selected' : undefined}
              aria-pressed={kbSelectedId === n.id}
              disabled={n.linked}
              title={`${n.name}: ${n.sub}`}
              onClick={() => stageRef.current?.selectKeyboardNode(n.id)}
            >
              {n.fig} · {n.name}
              {n.linked ? ' (Integrado)' : n.bonded ? ' (Sellado)' : ''}
            </button>
          ))}
          {hasBondedUnlinked && (
            <button
              type="button"
              onClick={() => stageRef.current?.integrateBondedToEye()}
            >
              Integrar pareja en Giuseppe
            </button>
          )}
        </nav>
      )}

      <BottomBar
        currentProd={currentProd}
        labMode={labMode}
        snapshot={hudSnapshot}
        demoMode={demoMode}
        demoTime={demoTime}
        hidden={hideChrome}
        onResetDemo={() => setDemoTime(0)}
      />

      <OnboardingModal open={introOpen} onStart={handleStart} />

      <SynthesisModal
        open={synthesisOpen}
        prodKey={currentProd}
        archived={archived}
        flawless={lastRunFlawless}
        labCelebration={labCelebration}
        onNext={handleNextLamina}
        onOpenRecetario={handleOpenRecetario}
        onReplay={handleReplay}
        onClose={handleCloseSynthesis}
      />

      <RecetarioModal
        open={recetarioOpen}
        archived={archived}
        flawlessArchived={flawlessArchived}
        labMastered={labMastered}
        onClose={() => setRecetarioOpen(false)}
        onSelectProduct={(k) => {
          setRecetarioOpen(false);
          handleSelectProd(k);
        }}
        onOpenHowGiuseppe={handleOpenHowGiuseppe}
      />

      <HowGiuseppeModal
        open={howOpen}
        initialProd={currentProd}
        onClose={() => setHowOpen(false)}
      />

      <span
        style={{
          position: 'absolute',
          width: 1,
          height: 1,
          overflow: 'hidden',
          clip: 'rect(0,0,0,0)',
        }}
      >
        {PRODUCTS[currentProd].sku}
      </span>
    </>
  );
}

export default App;
