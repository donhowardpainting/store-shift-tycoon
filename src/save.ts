import type { SaveData } from './types';

const KEY = 'store-shift-tycoon-v1';
const EMPTY: SaveData = { best: 0, highest: 1, run: null, muted: false, music: true };

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...EMPTY };
    const data = { ...EMPTY, ...(JSON.parse(raw) as Partial<SaveData>) };
    if (data.run && (!Array.isArray(data.run.crew) || !data.run.crew.length || !data.run.upgrades)) data.run = null;
    return data;
  } catch {
    return { ...EMPTY };
  }
}

export function patchSave(patch: Partial<SaveData>): SaveData {
  const next = { ...loadSave(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private browsing or a full disk: the game still runs, it just will not remember.
  }
  return next;
}
