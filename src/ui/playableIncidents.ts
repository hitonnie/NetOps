import { desktop } from '../core/platform';
import { pickBrowserIncidents } from '../incidents/browserPool';

// The page owns the selection. Returning to the title screen keeps the same draw.
export const browserIncidents = desktop ? undefined : pickBrowserIncidents();
