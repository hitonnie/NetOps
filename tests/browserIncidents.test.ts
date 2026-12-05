import { describe, expect, it } from 'vitest';
import { ADVANCED_SCENARIOS } from '../src/incidents/advanced';
import { BROWSER_INCIDENT_LIMIT, pickBrowserIncidents } from '../src/incidents/browserPool';
import { COLLATERAL, SCENARIOS } from '../src/incidents/scenarios';
import { Game } from '../src/sim/game';

const options = { tutorial: false, reproducible: true, hintMode: 'earned' } as const;
const withoutSideEffects = (scenario: typeof SCENARIOS[number]) => ({
  ...scenario, inject: () => ({ data: {}, affected: [] }),
});

describe('browser incident cap', () => {
  it('draws ten unique scenarios with a practice option on each page load', () => {
    const first = pickBrowserIncidents(5);
    expect(first.size).toBe(BROWSER_INCIDENT_LIMIT);
    expect(ADVANCED_SCENARIOS.some(({ id }) => first.has(id))).toBe(true);
    expect(pickBrowserIncidents(6)).not.toEqual(first);
  });

  it('rejects incidents outside the draw, duplicates, and attempts past the cap before injection', () => {
    const browserIncidents = pickBrowserIncidents(5);
    const game = Game.create(12, { ...options, browserIncidents });
    const excluded = SCENARIOS.find(({ id }) => !browserIncidents.has(id))!;
    const selected = SCENARIOS.filter(({ id }) => browserIncidents.has(id)).map(withoutSideEffects);
    const rejected = { ...excluded, inject: () => { throw Error('Unexpected injection'); } };
    expect(game.spawnScenario(rejected)).toBeNull();
    expect(game.spawnScenario(selected[0])).not.toBeNull();
    expect(game.spawnScenario(selected[0])).toBeNull();
    for (const scenario of selected.slice(1, -1)) expect(game.spawnScenario(scenario)).not.toBeNull();
    expect(game.spawnScenario(withoutSideEffects(COLLATERAL))).not.toBeNull();
    expect(game.spawnScenario(selected.at(-1)!)).toBeNull();
    expect(game.s.incidents).toHaveLength(BROWSER_INCIDENT_LIMIT);
    expect(game.canReplayTutorial()).toBe(false);
  });

  it('keeps the desktop game free of the browser limit', () => {
    const game = Game.create(12, options);
    for (const scenario of SCENARIOS.slice(0, BROWSER_INCIDENT_LIMIT + 1)) {
      expect(game.spawnScenario(withoutSideEffects(scenario))).not.toBeNull();
    }
  });
});
