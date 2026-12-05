import { mkdirSync, mkdtempSync, rmdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { Game } from '../src/sim/game';
import type { GameState } from '../src/sim/types';

const platform = vi.hoisted(() => ({ desktop: { readSave: vi.fn() }, browser: false }));
vi.mock('../src/core/platform', () => ({
  get desktop() { return platform.browser ? null : platform.desktop; },
}));

const require = createRequire(import.meta.url);
const { createSaveStore } = require('../electron/save-store.cjs') as {
  createSaveStore: (directory: string) => {
    file: string;
    read: (fromBackup?: boolean) => string | null;
    write: (json: string) => boolean;
  };
};

const newGame = () => Game.create(8, { tutorial: false, reproducible: true, hintMode: 'earned' });

describe('saves', () => {
  it('keeps live device logs intact when creating a smaller snapshot', () => {
    const game = newGame();
    for (let i = 0; i < 160; i++) game.engine.log('core-sw1', 'Log line ' + i);
    const logs = game.dev('core-sw1').logs;
    const before = logs.slice();
    const snapshot = JSON.parse(game.serialize()) as GameState;
    expect(logs).toEqual(before);
    expect(snapshot.net.devices['core-sw1'].logs).toEqual(before.slice(-120));
  });

  it('loads the backup when the primary save has invalid game data', () => {
    const game = newGame();
    const raw = game.serialize();
    platform.desktop.readSave.mockImplementation((backup?: boolean) => backup ? raw : JSON.stringify({ ...game.s, speed: 99 }));
    expect(Game.load()?.s.seed).toBe(game.s.seed);
    expect(platform.desktop.readSave).toHaveBeenCalledWith(true);
  });

  it('falls back when a primary save parses but is missing collections used in play', () => {
    const game = newGame();
    const backup = game.serialize();
    const damaged = JSON.stringify({ ...game.s, seed: 9, settings: null, inbox: null });
    platform.desktop.readSave.mockImplementation((fromBackup?: boolean) => fromBackup ? backup : damaged);
    expect(Game.load()?.s.seed).toBe(game.s.seed);
  });

  it('ignores existing browser saves and leaves browser storage untouched', () => {
    const game = newGame();
    const storage = { getItem: vi.fn(() => game.serialize()), setItem: vi.fn() };
    platform.browser = true;
    vi.stubGlobal('localStorage', storage);
    try {
      expect(Game.load()).toBeNull();
      expect(game.save()).toBe(false);
      expect(storage.getItem).not.toHaveBeenCalled();
      expect(storage.setItem).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
      platform.browser = false;
    }
  });

  it('keeps a valid backup across duplicate writes, damage, and a failed replace', () => {
    const directory = mkdtempSync(join(tmpdir(), 'netops-test-'));
    const store = createSaveStore(directory);
    const pending = store.file + '.tmp';
    const game = newGame();
    const first = game.serialize();
    game.s.t++;
    const second = game.serialize();
    game.s.t++;
    const third = game.serialize();
    let blockPrimary = false;
    try {
      expect(store.write(first)).toBe(true);
      expect(store.write(second)).toBe(true);
      expect(store.write(second)).toBe(true);
      expect(store.read(true)).toBe(first);
      writeFileSync(store.file, '{"version":4}', 'utf8');
      expect(store.read()).toBeNull();
      expect(store.write('{"unexpected":true}')).toBe(false);
      expect(store.read(true)).toBe(first);
      expect(store.write(third)).toBe(true);
      expect(store.read()).toBe(third);
      expect(store.read(true)).toBe(first);
      mkdirSync(pending);
      blockPrimary = true;
      expect(store.write(second)).toBe(false);
      expect(store.read()).toBe(third);
    } finally {
      if (blockPrimary) rmdirSync(pending);
      else rmSync(pending, { force: true });
      for (const name of ['autosave.json', 'autosave.backup.json', 'autosave.backup.json.tmp']) rmSync(join(directory, name), { force: true });
      rmdirSync(directory);
    }
  });
});
