import { makeRng, randomSeed, shuffle } from '../core/rng';
import { ADVANCED_SCENARIOS } from './advanced';
import { SCENARIOS } from './scenarios';

export const BROWSER_INCIDENT_LIMIT = 10;

export function pickBrowserIncidents(seed = randomSeed()): ReadonlySet<string> {
  const rng = makeRng(seed);
  // Every draw offers at least one incident from the Practice Incidents menu.
  const [practice] = shuffle(rng, [...ADVANCED_SCENARIOS]);
  const available = SCENARIOS.filter((scenario) => scenario.weight > 0 && scenario.id !== practice.id);
  return new Set([practice, ...shuffle(rng, available).slice(0, BROWSER_INCIDENT_LIMIT - 1)].map((scenario) => scenario.id));
}
