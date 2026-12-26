/**
 * App-wide state, held in React context.
 *
 * Three kinds of state live here:
 *  - settings (activity, prefs, units, theme, webcams) — persisted as
 *    one JSON blob, loaded before first render, written back on change;
 *  - favourites and the home hill — rows in SQLite, keyed on the inventory
 *    key, reloaded after every write;
 *  - session state (selected hour, selected forecast cell, breakdown open)
 *    — memory only.
 *
 * `places` is the derived list the screens consume: each favourite joined
 * with its distance from the phone and its cached forecast.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState as RNAppState, Platform, useColorScheme } from 'react-native';

import { refreshForecasts } from '@/data/forecast-refresh';
import type { Forecast } from '@/data/open-meteo';
import type { SkiArea } from '@/data/openskidata';
import { ACTS, placeFromArea, shortNameOf, type ActivityKey, type Place } from '@/data/places';
import * as fav from '@/db/favourites';
import { pruneForecasts } from '@/db/forecasts';
import { setSetting } from '@/db/settings';
import type { Units } from '@/lib/format';
import type { LatLon } from '@/lib/geo';
import { DEFAULT_PREFS, knownActivity, mergePrefs, type Prefs, type PrefsByAct } from '@/lib/scoring';
import { strings } from '@/strings';
import type { Appearance, Scheme } from '@/theme/tokens';

export type SelCell = { loc: string; day: number };

type State = {
  activity: ActivityKey;
  myActs: ActivityKey[];
  prefs: PrefsByAct;
  units: Units;
  /**
   * Light, dark, or whatever the phone is set to (the default). The scheme
   * actually drawn is `theme`, worked out from this and the phone's setting.
   * Before Nov 2026 the scheme itself was saved, starting as the phone's at
   * first launch: the first time any setting was saved it stuck, and the app
   * stopped following the phone without the user having chosen anything.
   */
  appearance: Appearance;
  /** Last known phone position; persisted so distances render on the next launch too. */
  location: LatLon | null;
  /** Show a webcam for the place on screen (and so ask windy.com for one). */
  webcams: boolean;
  selHour: number;
  selCell: SelCell | null;
  showBreakdown: boolean;
};

type Actions = {
  setActivity: (k: ActivityKey) => void;
  toggleActivity: (k: ActivityKey) => void;
  addFavourite: (key: string) => Promise<void>;
  removeFavourite: (key: string) => Promise<void>;
  setHome: (key: string) => Promise<void>;
  setPref: (key: keyof Prefs, v: number) => void;
  resetPrefs: () => void;
  setUnits: (u: Units) => void;
  setAppearance: (a: Appearance) => void;
  setWebcams: (on: boolean) => void;
  setSelHour: (h: number) => void;
  setSelCell: (c: SelCell) => void;
  toggleBreakdown: () => void;
};

type Derived = {
  /** The colour scheme in use: the user's choice, or the phone's when that is "system". Follows the phone live. */
  theme: Scheme;
  /** Favourites as scoreable places, home hill first. Unlisted ones have `listed: false`. */
  places: Place[];
  /** True while a forecast refresh is in flight (foreground or after a save). */
  refreshing: boolean;
  /** The home hill, or null when the user has not picked one yet. */
  home: Place | null;
  /** The set of favourite keys, for quick "is this saved?" checks. */
  savedKeys: Set<string>;
  /** The favourites' inventory records, home first, for lists that show places to pick from. */
  savedAreas: SkiArea[];
};

const Ctx = createContext<(State & Actions & Derived) | null>(null);

/** The slice of state that survives a relaunch. Stored as one JSON blob. */
export type PersistedState = Pick<State, 'activity' | 'myActs' | 'prefs' | 'units' | 'appearance' | 'location' | 'webcams'>;
export const PERSIST_KEY = 'state';
const PERSISTED: (keyof PersistedState)[] = ['activity', 'myActs', 'prefs', 'units', 'appearance', 'location', 'webcams'];

type ProviderProps = {
  children: ReactNode;
  initial?: Partial<PersistedState> | null;
  /** Favourites loaded before first render, so the first frame is not empty. */
  initialFavourites?: fav.Favourite[];
  /** Cached forecasts by place key, loaded (and refreshed) during boot. */
  initialForecasts?: Map<string, Forecast[]>;
  /** The launch refresh, when the app opened before it finished. */
  pendingForecasts?: Promise<Map<string, Forecast[]>> | null;
};

export function AppStateProvider({ children, initial, initialFavourites, initialForecasts, pendingForecasts }: ProviderProps) {
  const system = useColorScheme();
  const [state, setState] = useState<State>(() => {
    const saved = initial ?? {};
    const myActs = (saved.myActs ?? []).filter(knownActivity);
    return {
      units: 'metric',
      location: null,
      selHour: Math.max(7, Math.min(17, new Date().getHours())),
      selCell: null,
      showBreakdown: false,
      ...saved,
      // Repaired values go after the spread, so a blob written by an older
      // version cannot reintroduce a missing activity or an unknown one.
      prefs: mergePrefs(saved.prefs),
      myActs: myActs.length ? myActs : ACTS.map((a) => a.key),
      activity: knownActivity(saved.activity) ? saved.activity : 'classic',
      // On unless turned off; a blob from before webcams existed has no value.
      webcams: typeof saved.webcams === 'boolean' ? saved.webcams : true,
      // Follows the phone unless the user has chosen. A blob from before this
      // setting holds a `theme` instead, which may only be the phone's scheme
      // on the day it stuck, so it is not taken as a choice.
      appearance: saved.appearance === 'light' || saved.appearance === 'dark' ? saved.appearance : 'system',
    };
  });
  const [favourites, setFavourites] = useState<fav.Favourite[]>(initialFavourites ?? []);
  const [forecasts, setForecasts] = useState<Map<string, Forecast[]>>(initialForecasts ?? new Map());
  const [refreshing, setRefreshing] = useState(!!pendingForecasts);

  // The launch refresh the loading screen stopped waiting for: when it lands,
  // its forecasts replace the cached ones. Merged, not swapped, so a place
  // saved in the meantime keeps the forecast it was given.
  useEffect(() => {
    if (!pendingForecasts) return;
    let live = true;
    pendingForecasts
      .then((next) => { if (live) setForecasts((prev) => new Map([...prev, ...next])); })
      .finally(() => { if (live) setRefreshing(false); });
    return () => { live = false; };
  }, [pendingForecasts]);

  // Write the persisted slice back whenever it changes. Debounced, because a
  // slider fires many changes a second. Skips the very first render (that is
  // what we just loaded) and web, which has no database.
  const persisted = PERSISTED.map((k) => state[k]);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (Platform.OS === 'web') return;
    const slice = Object.fromEntries(PERSISTED.map((k) => [k, state[k]])) as PersistedState;
    const timer = setTimeout(() => { setSetting(PERSIST_KEY, slice).catch(() => {}); }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, persisted);

  const patch = useCallback((p: Partial<State> | ((s: State) => Partial<State>)) => {
    setState((s) => ({ ...s, ...(typeof p === 'function' ? p(s) : p) }));
  }, []);

  const reloadFavourites = useCallback(async () => {
    if (Platform.OS === 'web') return;
    setFavourites(await fav.listFavourites());
  }, []);

  /**
   * Refresh forecasts for every saved place. It reads the favourites itself
   * rather than taking a list, because the map it returns replaces the whole
   * cache and the prune deletes rows for every key not in it — a subset would
   * silently discard the other places' forecasts. refreshForecasts fetches
   * only what is stale, so calling this after saving a place fetches that one
   * and leaves the rest alone.
   */
  const refresh = useCallback(async (force = false) => {
    if (Platform.OS === 'web') return;
    const areas = (await fav.listFavourites()).map((f) => f.area).filter((a): a is NonNullable<typeof a> => !!a);
    setRefreshing(true);
    try {
      const { forecasts: next } = await refreshForecasts(areas, { force });
      setForecasts(next);
      await pruneForecasts(areas.map((a) => a.key));
    } catch {
      // Keep whatever we had; the age shown on screen says how old it is.
    } finally {
      setRefreshing(false);
    }
  }, []);

  // Coming back to the foreground: refresh anything stale. refreshForecasts
  // itself decides what is stale, so this is cheap when nothing is.
  useEffect(() => {
    const sub = RNAppState.addEventListener('change', (st) => { if (st === 'active') void refresh(); });
    return () => sub.remove();
  }, [refresh]);

  const actions = useMemo<Actions>(
    () => ({
      setActivity: (activity) => patch({ activity }),
      toggleActivity: (k) =>
        patch((s) => {
          const on = s.myActs.includes(k);
          if (on && s.myActs.length === 1) return {};
          const next = on
            ? s.myActs.filter((x) => x !== k)
            : ACTS.map((a) => a.key).filter((x) => x === k || s.myActs.includes(x));
          return { myActs: next, activity: next.includes(s.activity) ? s.activity : next[0] };
        }),
      addFavourite: async (key) => {
        await fav.addFavourite(key);
        await reloadFavourites();
        // The new place has no cache, so this fetches it and skips the rest.
        void refresh();
      },
      removeFavourite: async (key) => { await fav.removeFavourite(key); await reloadFavourites(); },
      setHome: async (key) => {
        await fav.setHome(key);
        await reloadFavourites();
        if (!forecasts.has(key)) void refresh();
      },
      setPref: (key, v) =>
        patch((s) => ({
          prefs: { ...s.prefs, [s.activity]: { ...s.prefs[s.activity], [key]: v } },
        })),
      resetPrefs: () => patch({ prefs: DEFAULT_PREFS }),
      setUnits: (units) => patch({ units }),
      setAppearance: (appearance) => patch({ appearance }),
      setWebcams: (webcams) => patch({ webcams }),
      setSelHour: (selHour) => patch({ selHour }),
      setSelCell: (selCell) => patch({ selCell }),
      toggleBreakdown: () => patch((s) => ({ showBreakdown: !s.showBreakdown })),
    }),
    [patch, reloadFavourites, refresh, forecasts],
  );

  const derived = useMemo<Derived>(() => {
    const places = favourites.map((f) =>
      f.area ? placeFromArea(f.area, state.location, forecasts.get(f.key) ?? [], true) : unlistedPlace(f.key, f.name),
    );
    const homeIndex = favourites.findIndex((f) => f.isHome);
    const home = homeIndex >= 0 && places[homeIndex].listed ? places[homeIndex] : null;
    const savedAreas = favourites.map((f) => f.area).filter((a): a is SkiArea => !!a);
    // `system` comes from useColorScheme, which re-renders when the phone switches, so this follows it live.
    const theme: Scheme = state.appearance === 'system' ? (system === 'dark' ? 'dark' : 'light') : state.appearance;
    return { theme, places, home, refreshing, savedKeys: new Set(favourites.map((f) => f.key)), savedAreas };
  }, [favourites, forecasts, refreshing, state.location, state.appearance, system]);

  const value = useMemo(() => ({ ...state, ...actions, ...derived }), [state, actions, derived]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/**
 * A favourite the inventory no longer lists: keep it visible, under the name
 * it was last listed by, but it cannot be scored. (It used to show its key,
 * "osm:way/1135735100", which told the user nothing about which place it was.)
 */
function unlistedPlace(key: string, savedName: string | null): Place {
  const name = savedName ?? strings.places.unlistedName;
  return {
    key, name, shortName: shortNameOf(name), lat: 0, lon: 0, minElev: null, maxElev: null, area: null,
    acts: [], website: null, country: null, distanceKm: null, listed: false,
    forecastAt: null, days: [], hours: null, downhill: { days: [], hours: null }, surface: null, snowpack: null, timezone: null, nowHour: null,
  };
}

export function useAppState() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAppState must be used inside AppStateProvider');
  return v;
}

/** Null outside the provider — for the few things drawn before it exists (the loading screen). */
export function useOptionalAppState() {
  return useContext(Ctx);
}
