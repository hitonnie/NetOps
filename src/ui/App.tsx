import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AUTOSAVE_MS, desktop } from '../core/platform';
import type { Camera } from '../render/renderer';
import { Game } from '../sim/game';
import { BH, BW, T } from '../world/layout';
import { Ctx, type DrawerId, type UiApi, type UiState } from './ctx';
import { DeviceWindow } from './DevicePanel';
import { Drawer } from './Drawers';
import { DayModal, Dock, EmployeeCard, MapControls, ShortcutsModal, Toasts } from './Hud';
import { IncidentPanel } from './IncidentPanel';
import { clampCam, fittedCamera, OfficeView } from './OfficeView';
import { PcGate } from './PcGate';
import { StartScreen } from './StartScreen';
import { TopBar } from './TopBar';
import { Tutorial } from './Tutorial';
import { fitDeviceWindow } from './windowBounds';

export function App() {
  return (
    <PcGate>
      <Screens />
    </PcGate>
  );
}

function Screens() {
  const [game, setGame] = useState<Game | null>(null);
  const [gen, setGen] = useState(0);
  if (!game) return <StartScreen onStart={(g) => { setGame(g); setGen((n) => n + 1); }} />;
  return (
    <GameScreen
      key={gen}
      game={game}
      restart={(g) => {
        setGame(g ?? null);
        setGen((n) => n + 1);
      }}
    />
  );
}

const INITIAL_UI: UiState = {
  drawer: null,
  windows: [],
  focusedWin: null,
  selected: null,
  selectedEmp: null,
  cables: 'auto',
  overlay: 'none',
  expandedIncident: null,
  incidentsOpen: false,
  manualArticle: null,
  inboxSel: null,
  showShortcuts: false,
  daySummary: null,
};

const DRAWER_KEYS: Record<string, DrawerId> = { i: 'inbox', t: 'tasks', b: 'shop', m: 'manager', h: 'manual', n: 'network', l: 'feed' };

function GameScreen({ game, restart }: { game: Game; restart: (g?: Game) => void }) {
  const [ui, setUiState] = useState<UiState>(INITIAL_UI);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const [workspaceSize, setWorkspaceSize] = useState({ width: 0, height: 0 });
  const cameraRef = useRef<Camera>({ x: (BW * T) / 2, y: (BH * T) / 2, zoom: 0.8 });
  const zSeq = useRef(1);
  const lastSpeed = useRef(1);
  const autosaveActive = useRef(true);
  const setUi = useCallback((fn: (u: UiState) => UiState) => setUiState(fn), []);
  const switchGame = useCallback((next?: Game) => {
    autosaveActive.current = false;
    restart(next);
  }, [restart]);

  useEffect(() => {
    const workspace = workspaceRef.current!;
    const measure = () => setWorkspaceSize({ width: workspace.clientWidth, height: workspace.clientHeight });
    const observer = new ResizeObserver(measure);
    measure();
    observer.observe(workspace);
    return () => observer.disconnect();
  }, []);

  const compact = useCallback(() => {
    const workspace = workspaceRef.current;
    return workspace && getComputedStyle(workspace).getPropertyValue('--dock-inset').trim() === '0px';
  }, []);
  const setDrawer = useCallback((drawer: DrawerId | null) => {
    setUiState((u) => ({ ...u, drawer, incidentsOpen: drawer ? false : u.incidentsOpen }));
  }, []);

  const flyTo = useCallback((x: number, y: number, zoom?: number) => {
    const cam = cameraRef.current;
    const from = { ...cam };
    const to = { x, y, zoom: zoom ?? Math.max(cam.zoom, 1.4) };
    const start = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / 380);
      const e = 1 - (1 - k) ** 3;
      cam.x = from.x + (to.x - from.x) * e;
      cam.y = from.y + (to.y - from.y) * e;
      cam.zoom = from.zoom + (to.zoom - from.zoom) * e;
      clampCam(cam);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, []);

  const fitOffice = useCallback(() => {
    if (!workspaceRef.current) return;
    const { x, y, zoom } = fittedCamera(workspaceRef.current);
    flyTo(x, y, zoom);
  }, [flyTo]);

  const api: UiApi = useMemo(
    () => ({
      game,
      ui,
      setUi,
      cameraRef,
      flyTo,
      fitOffice,
      restart: switchGame,
      openDevice: (devId, tab) => {
        game.flag('selected-device');
        game.flag(`opened-${devId}`);
        game.markViewed(devId);
        const workspace = workspaceRef.current!;
        const narrow = compact();
        const vw = workspace.clientWidth;
        const vh = workspace.clientHeight;
        setUiState((u) => {
          const existing = u.windows.find((w) => w.devId === devId);
          const z = zSeq.current++;
          const next = { ...u, selected: devId, drawer: narrow ? null : u.drawer, incidentsOpen: false };
          if (existing) return { ...next, focusedWin: existing.id, windows: u.windows.map((w) => (w.id === existing.id ? { ...w, z, tab: tab ?? w.tab } : w)) };
          // keep clear of the tutorial coach (bottom centre) while the tutorial runs
          const tut = game.s.tutorial.active && !game.s.tutorial.done;
          const w = Math.min(880, vw - 24);
          const h = narrow ? 680 : Math.min(680, vh - 100 - (tut ? 180 : 0));
          const offset = u.windows.length * 24;
          const x = narrow ? (vw - w) / 2 : Math.max(108, vw - w - 436);
          const win = { id: `w${z}-${devId}`, devId, tab: tab ?? 'overview', x: x + offset, y: (narrow ? 12 : 76) + offset, w: narrow ? 880 : w, h, z };
          const windows = [...u.windows, win].slice(-3);
          return { ...next, focusedWin: win.id, windows };
        });
      },
      closeWindow: (id) => setUiState((u) => ({ ...u, windows: u.windows.filter((w) => w.id !== id), focusedWin: u.focusedWin === id ? null : u.focusedWin })),
      focusWindow: (id) => setUiState((u) => ({ ...u, focusedWin: id, windows: u.windows.map((w) => (w.id === id ? { ...w, z: zSeq.current++ } : w)) })),
      setDrawer,
      openManual: (a) => setUiState((u) => ({ ...u, drawer: 'manual', manualArticle: a, incidentsOpen: false })),
      showIncident: (id) => setUiState((u) => ({ ...u, expandedIncident: id, incidentsOpen: true, drawer: compact() ? null : u.drawer })),
      select: (devId) => setUiState((u) => ({ ...u, selected: devId })),
      selectEmp: (id) => setUiState((u) => ({ ...u, selectedEmp: id })),
    }),
    [game, ui, setUi, setDrawer, flyTo, fitOffice, switchGame, compact],
  );

  // keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.defaultPrevented) return;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const cam = cameraRef.current;
      const k = e.key.toLowerCase();
      const pan = 70 / cam.zoom;
      if (k === ' ') {
        if (t?.closest('button, a[href], [role="button"]')) return;
        e.preventDefault();
        if (e.repeat) return;
        if (game.s.speed > 0) {
          lastSpeed.current = game.s.speed;
          game.setSpeed(0);
        } else game.setSpeed(lastSpeed.current || 1);
        return;
      }
      if (/^[1-5]$/.test(k)) {
        game.setSpeed(Number(k));
        return;
      }
      if (k === 'w' || k === 'arrowup') cam.y -= pan;
      else if (k === 's' || k === 'arrowdown') cam.y += pan;
      else if (k === 'a' || k === 'arrowleft') cam.x -= pan;
      else if (k === 'd' || k === 'arrowright') cam.x += pan;
      else if (k === '+' || k === '=') cam.zoom *= 1.2;
      else if (k === '-' || k === '_') cam.zoom /= 1.2;
      else if (k === '0') {
        if (workspaceRef.current) Object.assign(cam, fittedCamera(workspaceRef.current));
      } else if (k === 'c') setUiState((u) => ({ ...u, cables: u.cables === 'auto' ? 'all' : u.cables === 'all' ? 'off' : 'auto' }));
      else if (k === '?') setUiState((u) => ({ ...u, showShortcuts: true }));
      else if (DRAWER_KEYS[k]) {
        const d = DRAWER_KEYS[k];
        setUiState((u) => ({ ...u, drawer: u.drawer === d ? null : d, incidentsOpen: false }));
      } else if (k === 'escape') {
        setUiState((u) => {
          if (u.showShortcuts) return { ...u, showShortcuts: false };
          if (compact() && (u.drawer || u.incidentsOpen)) return { ...u, drawer: null, incidentsOpen: false };
          if (u.windows.length) {
            const top = [...u.windows].sort((a, b) => b.z - a.z)[0];
            return { ...u, windows: u.windows.filter((w) => w.id !== top.id) };
          }
          if (u.drawer) return { ...u, drawer: null };
          return { ...u, selected: null, selectedEmp: null };
        });
      } else return;
      // consume handled keys so they don't also type into a freshly focused input
      e.preventDefault();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) game.flag('panned');
      if (['+', '=', '-', '_'].includes(k)) game.flag('zoomed');
      clampCam(cam);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [game, compact]);

  // dev-only handle for debugging scenarios from the console: __game.spawnScenario(...)
  useEffect(() => {
    if (import.meta.env.DEV) (window as unknown as { __game: Game }).__game = game;
  }, [game]);

  useEffect(() => {
    if (!desktop) return;
    const save = () => {
      if (autosaveActive.current) game.save();
    };
    const iv = setInterval(save, AUTOSAVE_MS);
    const onHide = () => {
      if (document.visibilityState === 'hidden') save();
    };
    window.addEventListener('beforeunload', save);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      clearInterval(iv);
      window.removeEventListener('beforeunload', save);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [game]);

  useEffect(() => game.onEvent((e) => {
    if (e.type === 'flag' && e.name === 'day-ended' && !game.skipping) {
      const last = game.s.days[game.s.days.length - 1];
      if (last) setUiState((u) => ({ ...u, daySummary: last.day }));
    }
    if (e.type === 'flag' && e.name === 'day-ended') {
      // allow the summary again for the next day
      delete game.s.tutorial.flags['day-ended'];
    }
  }), [game]);

  return (
    <Ctx.Provider value={api}>
      <div className="app">
        <TopBar />
        <div className="main">
          <div className="workspace" ref={workspaceRef}>
            <OfficeView />
            <IncidentPanel />
            <Drawer />
            <div className="device-windows">
              {ui.windows.map((w) => (
                <DeviceWindow key={w.id} w={w} bounds={fitDeviceWindow(w, workspaceSize.width, workspaceSize.height)} workspace={workspaceSize} />
              ))}
            </div>
            <EmployeeCard />
            <Toasts />
          </div>
          <Tutorial />
          <div className="game-tools">
            <Dock />
            <MapControls />
          </div>
        </div>
        <ShortcutsModal />
        <DayModal />
      </div>
    </Ctx.Provider>
  );
}
