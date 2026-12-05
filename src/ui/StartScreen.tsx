import { useEffect, useRef, useState } from 'react';
import MainMenu, { type MainMenuItem } from '@/components/ui/8bit-main-menu';
import { money } from '../core/money';
import { desktop } from '../core/platform';
import { fmtClock, fmtDay } from '../core/time';
import { ADVANCED_SCENARIOS } from '../incidents/advanced';
import { SCENARIOS } from '../incidents/scenarios';
import { Game, rankFor } from '../sim/game';
import { gameIconUrl } from './icons';
import { LanguagePicker, useLanguage } from './Language';
import { browserIncidents } from './playableIncidents';

const practiceScenarios = ADVANCED_SCENARIOS.filter((scenario) => !browserIncidents || browserIncidents.has(scenario.id));

const FEATURES = [
  'A stateful network: VLANs, trunks, DHCP, DNS, routing, ACLs, NAT, Wi-Fi, PoE — your commands change it.',
  `${SCENARIOS.length} incident types, including DHCP failures, NAT/PAT errors and branch routing faults.`,
  '26 employees with schedules, meetings, coffee breaks — and opinions about the Wi-Fi.',
  'A budget, a manager, a shop, an inbox, a runbook — and a career ladder from Junior Tech to Architect.',
];

export function StartScreen({ onStart }: { onStart: (g: Game) => void }) {
  const { t } = useLanguage();
  const [saved] = useState(() => Game.load());
  const [tutorial, setTutorial] = useState(true);
  const [hintMode, setHintMode] = useState<'earned' | 'free'>('earned');
  const [seed, setSeed] = useState('');
  const [repro, setRepro] = useState(false);
  const [options, setOptions] = useState(false);
  const [showPractice, setShowPractice] = useState(false);
  const [practiceId, setPracticeId] = useState('');
  const [confirmNew, setConfirmNew] = useState(false);
  const [startError, setStartError] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    menuRef.current?.querySelector<HTMLButtonElement>('button[data-menu-item]')?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (!confirmNew) return;
    const t = window.setTimeout(() => setConfirmNew(false), 4000);
    return () => window.clearTimeout(t);
  }, [confirmNew]);

  const start = () => {
    const sd = seed ? Number(seed) >>> 0 : (Math.random() * 2 ** 32) >>> 0;
    const practice = practiceScenarios.find((scenario) => scenario.id === practiceId);
    const g = Game.create(sd, { tutorial: !practice && tutorial, reproducible: repro, hintMode, browserIncidents });
    if (practice && !g.startPractice(practice)) {
      setConfirmNew(false);
      setStartError('The practice incident failed to start. Choose another incident or try a new game.');
      return;
    }
    if (desktop && !g.save() && saved) {
      setConfirmNew(false);
      setStartError('Save failed. Continue your previous game or try again.');
      return;
    }
    onStart(g);
  };

  const items: MainMenuItem[] = [
    ...(saved ? [{ id: 'continue', label: t('Continue').toUpperCase(), variant: 'xp' as const, action: () => onStart(saved), hint: `Resume ${fmtDay(saved.s.t)} ${fmtClock(saved.s.t)}` }] : []),
    {
      id: 'new',
      label: t(confirmNew ? 'Overwrite save?' : 'New game').toUpperCase(),
      variant: confirmNew ? 'destructive' : saved ? 'default' : 'xp',
      action: () => (saved && !confirmNew ? setConfirmNew(true) : start()),
      hint: saved ? 'Starts over and replaces your saved game (click twice)' : 'Start your first shift',
    },
    { id: 'tutorial', label: `${t('Tutorial')}: ${t(tutorial ? 'On' : 'Off')}`.toUpperCase(), variant: 'secondary', action: () => setTutorial((t) => !t), hint: 'A guided first incident — recommended for your first game' },
    {
      id: 'hints',
      label: `${t('Hints')}: ${t(hintMode === 'earned' ? 'Earned' : 'Free')}`.toUpperCase(),
      variant: 'secondary',
      action: () => setHintMode((m) => (m === 'earned' ? 'free' : 'earned')),
      hint: 'Earned: hints cost tokens you win with fast fixes. Free: unlimited hints, lower scores.',
    },
    { id: 'options', label: t('Options').toUpperCase(), variant: options ? 'default' : 'secondary', action: () => setOptions((o) => !o), hint: 'Seed and reproducible mode' },
    { id: 'practice', label: t('Practice Incidents').toUpperCase(), disabled: practiceScenarios.length === 0, variant: showPractice ? 'default' : 'secondary', action: () => {
      if (showPractice) setPracticeId('');
      setShowPractice(!showPractice);
    }, hint: 'Choose a CCNA incident to open at the start of your next game' },
    ...(desktop ? [{ id: 'quit', label: t('Quit').toUpperCase(), variant: 'outline' as const, action: () => window.close(), hint: 'Close Packet Patrol (your game is saved)' }] : []),
  ];

  return (
    <main className="start">
      <div className="grid min-w-0 w-full max-w-[1160px] grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
        <section>
          <div className="mb-8 flex items-center gap-4">
            <img src={gameIconUrl()} alt="" width={72} height={72} className="[image-rendering:pixelated]" />
            <span className="retro text-[10px] leading-loose text-muted-foreground">
              BRIGHTLOOP SOFTWARE
              <br />
              IT DEPARTMENT
            </span>
          </div>
          <h1 className="retro m-0 text-[clamp(1.5rem,7vw,3rem)] leading-tight text-xp [text-shadow:5px_5px_0_#000]">PACKET PATROL</h1>
          <div className="retro mt-4 text-sm leading-relaxed text-primary [text-shadow:3px_3px_0_#000]">{t('Office Network Engineer').toUpperCase()}</div>
          <p className="mt-6 text-[17px] leading-relaxed text-muted-foreground">
            {t('Run the network of a busy software company. Investigate outages, repair devices, and get the office back online.')}
          </p>
          {desktop && <ul className="feature-list">
            {FEATURES.map((f) => (
              <li key={f}>
                <span className="mt-2 size-2.5 shrink-0 bg-xp" aria-hidden />
                <span>{f}</span>
              </li>
            ))}
          </ul>}
          <p className="text-sm text-muted-foreground">{t('Play with a mouse and keyboard.')} {t(desktop ? 'The Windows edition autosaves to this PC.' : 'Browser play includes up to 10 incidents. Refreshing resets progress and draws a new set.')}</p>
        </section>

        <div ref={menuRef} className="start-menu flex min-w-0 justify-center">
          <MainMenu className="w-full max-w-[460px]" items={items} title={t('Main Menu')} description={saved ? `SAVE: ${fmtDay(saved.s.t)} ${fmtClock(saved.s.t)}` : 'NEW HIRE · DAY 1'}>
            <LanguagePicker />
            {startError && <p className="tone-warn" role="alert">{startError}</p>}
            {saved && (
              <p className="retro mt-6 text-center text-[9px] leading-loose text-muted-foreground">
                {rankFor(saved.s.score).toUpperCase()}
                <br />
                SCORE {saved.s.score.toLocaleString()} · {money(saved.s.budget)} · {saved.s.stats.resolved} FIXED
              </p>
            )}
            {showPractice && (
              <div className="mt-6 grid grid-cols-1 gap-2">
                <label htmlFor="practice-incident">{t('First incident')}</label>
                <select id="practice-incident" className="min-w-0 justify-self-stretch truncate" aria-describedby="practice-incident-help" value={practiceId} onChange={(e) => setPracticeId(e.target.value)}>
                  <option value="">{t('Normal shift')}</option>
                  {practiceScenarios.map((scenario) => <option key={scenario.id} value={scenario.id}>{t(scenario.name)}</option>)}
                </select>
                <p id="practice-incident-help" className="m-0 text-sm text-muted-foreground">{t('Choose an incident, then select New Game.')}</p>
              </div>
            )}
            {options && (
              <div className="mt-6 flex flex-col gap-3">
                <label className="field">
                  {t('Seed')}
                  <input type="text" className="mono" value={seed} placeholder="random" onChange={(e) => setSeed(e.target.value.replace(/\D/g, ''))} />
                </label>
                <label className="row">
                  <input type="checkbox" checked={repro} onChange={(e) => setRepro(e.target.checked)} /> {t('Reproducible mode')}
                </label>
              </div>
            )}
          </MainMenu>
        </div>
      </div>
    </main>
  );
}
