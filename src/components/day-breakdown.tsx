import { StyleSheet, View } from 'react-native';

import { AppText } from './ui/app-text';
import { Kicker } from './ui/card';

import type { Place } from '@/data/places';
import { band, why, type WhyCap } from '@/lib/scoring';
import { useAppState } from '@/state/app-state';
import { strings } from '@/strings';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

/**
 * What is holding a day's score back, in words: a banner for deep new snow
 * or rain today, then the factors costing the most points, then the rest in
 * one line, and at the foot what is shown but not scored (the snowpack while
 * the card's note shows, and the surface). Shown inside the answer card when
 * "Why? ›" is open (DayAnswer). A dot's colour repeats what the words say
 * (red for bad, amber for a knock), so nothing rests on colour, and
 * VoiceOver reads each row and the line as one item.
 */
export function DayBreakdown({ place, di }: { place: Place; di: number }) {
  const s = useAppState();
  const theme = useTheme();
  const w = why(place, di, s.activity, s.prefs, s.units);
  if (!w) return null;
  const t = strings.why;
  const restKicker = w.holding.length || w.caps.length ? t.otherwise : t.nothing;
  return (
    <View style={styles.body}>
      {w.caps.map((c) => (
        <CapBanner key={c.key} cap={c} />
      ))}
      {w.holding.length > 0 && (
        <View style={styles.section}>
          <Kicker>{t.holding}</Kicker>
          {w.holding.map((r) => (
            <View key={r.key} style={styles.row} accessible accessibilityLabel={t.rowLabel(r.label, r.value)}>
              <View style={[styles.dot, { backgroundColor: band(r.v).key === 'skip' ? theme.danger : theme.ringFair }]} />
              <AppText size={13.5} weight={600} style={styles.flex}>
                {r.label}
              </AppText>
              <AppText size={12.5} muted>
                {r.value}
              </AppText>
            </View>
          ))}
        </View>
      )}
      <View style={styles.section} accessible accessibilityLabel={t.restLabel(restKicker, w.rest)}>
        <Kicker>{restKicker}</Kicker>
        <AppText size={12.5} muted lh={1.5}>
          {t.rest(w.rest)}
        </AppText>
      </View>
      {(w.snowpack || w.surface) && (
        <View style={styles.unscored}>
          {w.snowpack && (
            <AppText size={12.5} muted>
              {w.snowpack}
            </AppText>
          )}
          {w.surface && (
            <AppText size={12.5} muted>
              {w.surface}
            </AppText>
          )}
        </View>
      )}
    </View>
  );
}

/** Deep new snow or rain today holding the whole score down, in amber. */
function CapBanner({ cap }: { cap: WhyCap }) {
  const theme = useTheme();
  const pair = theme.score.fair;
  return (
    <View style={[styles.cap, { backgroundColor: pair.bg }]} accessible accessibilityLabel={`${cap.title}. ${cap.text}`}>
      <AppText size={13.5} weight={700} color={pair.fg}>
        {cap.title}
      </AppText>
      <AppText size={12.5} lh={1.45} color={pair.fg}>
        {cap.text}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { gap: 14 },
  section: { gap: 7 },
  unscored: { gap: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  dot: { width: 9, height: 9, borderRadius: radius.pill },
  flex: { flex: 1 },
  cap: { borderRadius: radius.md, paddingVertical: 10, paddingHorizontal: 12, gap: 3 },
});
