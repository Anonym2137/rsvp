export type NightModeSetting = 'off' | 'on' | 'auto';

export interface NightSettings {
  mode: NightModeSetting;
  /** Local hours, 0–23. Used by the automatic mode. */
  startHour: number;
  endHour: number;
  /** Opacity of the black layer drawn over the app, for screens that stay too bright. */
  dim: number;
  /** Pause reading after this many minutes without a touch; 0 turns it off. */
  sleepMinutes: number;
  /** A manual switch in automatic mode, valid until the schedule next changes. */
  override: { active: boolean; until: number } | null;
}

export const MAX_DIM = 0.6;
export const SLEEP_OPTIONS = [0, 15, 30, 60] as const;

export const DEFAULT_NIGHT: NightSettings = {
  mode: 'off',
  startHour: 21,
  endHour: 6,
  dim: 0,
  sleepMinutes: 30,
  override: null,
};

export function shiftHour(hour: number, by: number): number {
  return (hour + by + 24) % 24;
}

/** Moves one end of the schedule, skipping the other: equal hours would mean no night. */
export function stepHour(hour: number, by: 1 | -1, other: number): number {
  const next = shiftHour(hour, by);
  return next === other ? shiftHour(next, by) : next;
}

export function isWithinNight(now: Date, startHour: number, endHour: number): boolean {
  const hour = now.getHours();
  return startHour <= endHour
    ? hour >= startHour && hour < endHour
    : hour >= startHour || hour < endHour;
}

export function nextBoundary(now: Date, startHour: number, endHour: number): Date {
  const upcoming = [startHour, endHour].map((hour) => {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour);
    return today > now ? today : new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, hour);
  });
  return upcoming[0] < upcoming[1] ? upcoming[0] : upcoming[1];
}

export function isNightActive(settings: NightSettings, now: Date): boolean {
  if (settings.mode !== 'auto') return settings.mode === 'on';
  if (settings.override && now.getTime() < settings.override.until) return settings.override.active;
  return isWithinNight(now, settings.startHour, settings.endHour);
}

/** `shown` is what the user sees, which can lag a moment behind the schedule. */
export function toggleNight(settings: NightSettings, now: Date, shown = isNightActive(settings, now)): NightSettings {
  const active = !shown;
  if (settings.mode !== 'auto') return { ...settings, mode: active ? 'on' : 'off', override: null };
  const until = nextBoundary(now, settings.startHour, settings.endHour).getTime();
  return { ...settings, override: { active, until } };
}

const isHour = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0 && (value as number) < 24;

/** Reads saved settings; anything missing or invalid falls back to its default. */
export function parseNightSettings(json: string | null): NightSettings {
  let saved: Partial<Record<keyof NightSettings, any>>;
  try {
    saved = JSON.parse(json ?? '{}') ?? {};
  } catch {
    return DEFAULT_NIGHT;
  }
  const { mode, startHour, endHour, dim, sleepMinutes, override } = saved;
  return {
    mode: mode === 'on' || mode === 'auto' ? mode : DEFAULT_NIGHT.mode,
    startHour: isHour(startHour) ? startHour : DEFAULT_NIGHT.startHour,
    endHour: isHour(endHour) ? endHour : DEFAULT_NIGHT.endHour,
    dim: typeof dim === 'number' && dim >= 0 && dim <= MAX_DIM ? dim : DEFAULT_NIGHT.dim,
    sleepMinutes: SLEEP_OPTIONS.includes(sleepMinutes) ? sleepMinutes : DEFAULT_NIGHT.sleepMinutes,
    override: typeof override?.active === 'boolean' && typeof override?.until === 'number'
      ? { active: override.active, until: override.until }
      : null,
  };
}
