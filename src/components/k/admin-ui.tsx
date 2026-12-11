// Admin portal building blocks (web, desktop width) — match the Figma "Admin Portal" page.
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { KText } from '@/components/k/ui';
import { colors, radius } from '@/constants/karigar';

export function Panel({ title, right, children, style, padded = true }: { title?: string; right?: React.ReactNode; children: React.ReactNode; style?: StyleProp<ViewStyle>; padded?: boolean }) {
  return (
    <View style={[a.panel, !padded && { padding: 0 }, style]}>
      {title ? (
        <View style={[a.panelHead, !padded && { paddingHorizontal: 20, paddingTop: 18 }]}>
          <KText variant="title" style={{ flex: 1 }}>{title}</KText>
          {right}
        </View>
      ) : null}
      {children}
    </View>
  );
}

export function Kpi({ label, value, note, tone = 'success' }: { label: string; value: string; note: string; tone?: 'success' | 'amber' | 'danger' | 'muted' }) {
  const c = { success: colors.success, amber: colors.amber, danger: colors.danger, muted: colors.textMuted }[tone];
  return (
    <View style={[a.panel, { flex: 1, minWidth: 180, gap: 6 }]}>
      <KText variant="smallMedium" color={colors.textMuted}>{label}</KText>
      <KText variant="display">{value}</KText>
      <KText variant="caption" color={c}>{note}</KText>
    </View>
  );
}

const STATUS: Record<string, [string, string]> = {
  Active: [colors.success, colors.successSoft],
  Approved: [colors.success, colors.successSoft],
  Resolved: [colors.success, colors.successSoft],
  Pending: [colors.amber, colors.amberSoft],
  Open: [colors.amber, colors.amberSoft],
  'Under review': [colors.primaryDark, colors.primarySoft],
  Suspended: [colors.danger, colors.dangerSoft],
  Rejected: [colors.danger, colors.dangerSoft],
  Dismissed: [colors.textMuted, colors.bg],
  Actioned: [colors.primaryDark, colors.primarySoft],
};
export function StatusPill({ status }: { status: string }) {
  const [fg, bg] = STATUS[status] ?? [colors.textMuted, colors.bg];
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: bg, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 3 }}>
      <KText variant="caption" color={fg}>{status}</KText>
    </View>
  );
}

export function Tabs<T extends string>({ items, value, onChange }: { items: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={a.tabs}>
      {items.map((t) => {
        const on = t.id === value;
        return (
          <Pressable key={t.id} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => onChange(t.id)} style={[a.tab, on && a.tabOn]}>
            <KText variant="smallMedium" color={on ? colors.text : colors.textMuted}>{t.label}</KText>
          </Pressable>
        );
      })}
    </View>
  );
}

export function SmallButton({ label, onPress, kind = 'outline', disabled }: { label: string; onPress?: () => void; kind?: 'primary' | 'outline' | 'danger' | 'link'; disabled?: boolean }) {
  const st = {
    primary: { bg: colors.primary, fg: colors.surface, border: colors.primary },
    outline: { bg: colors.surface, fg: colors.text, border: colors.border },
    danger: { bg: colors.surface, fg: colors.danger, border: colors.border },
    link: { bg: 'transparent', fg: colors.primary, border: 'transparent' },
  }[kind];
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={(state) => [
        a.smallBtn,
        { backgroundColor: st.bg, borderColor: st.border },
        kind === 'link' && { paddingHorizontal: 0 },
        (state.pressed || (state as { hovered?: boolean }).hovered) && { opacity: 0.8 },
        disabled && { opacity: 0.4 },
      ]}>
      <KText variant="smallMedium" color={st.fg}>{label}</KText>
    </Pressable>
  );
}

/* ---- Table: header row + rows, columns with fixed widths, scrolls sideways when narrow ---- */
export type Column<R> = { key: string; label: string; width: number; render: (row: R) => React.ReactNode; align?: 'left' | 'right' };
export function Table<R>({ columns, rows, rowKey, empty = 'Nothing here.' }: { columns: Column<R>[]; rows: R[]; rowKey: (r: R) => string; empty?: string }) {
  const minWidth = columns.reduce((s, c) => s + c.width, 0) + 40;
  return (
    <ScrollView horizontal contentContainerStyle={{ minWidth, flexGrow: 1 }}>
      <View style={{ flex: 1 }}>
        <View style={[a.tr, { backgroundColor: colors.bg }]}>
          {columns.map((c) => (
            <View key={c.key} style={[a.td, { flexBasis: c.width, flexGrow: c.width, alignItems: c.align === 'right' ? 'flex-end' : 'flex-start' }]}>
              <KText variant="caption" color={colors.textMuted}>{c.label}</KText>
            </View>
          ))}
        </View>
        {rows.length === 0 ? (
          <View style={{ padding: 24 }}><KText color={colors.textMuted}>{empty}</KText></View>
        ) : (
          rows.map((r) => (
            <View key={rowKey(r)} style={a.tr}>
              {columns.map((c) => (
                <View key={c.key} style={[a.td, { flexBasis: c.width, flexGrow: c.width, alignItems: c.align === 'right' ? 'flex-end' : 'flex-start' }]}>
                  {c.render(r)}
                </View>
              ))}
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

/* ---- Charts (single series → one hue, no legend; hover shows the exact value) ---- */
export function BarChart({ labels, values, format, highlightLast = true, height = 220 }: { labels: string[]; values: number[]; format: (n: number) => string; highlightLast?: boolean; height?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...values);
  const min = Math.min(0, ...values);
  const shown = hover ?? (highlightLast ? values.length - 1 : null);
  return (
    <View style={{ gap: 8 }}>
      <View style={{ height, flexDirection: 'row', alignItems: 'flex-end', gap: 2, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        {values.map((v, i) => {
          const h = Math.max(4, ((v - min) / (max - min || 1)) * (height - 28));
          const on = i === shown;
          return (
            <Pressable
              key={labels[i]}
              accessibilityLabel={`${labels[i]}: ${format(v)}`}
              onHoverIn={() => setHover(i)}
              onHoverOut={() => setHover(null)}
              onPress={() => setHover(i)}
              style={{ flex: 1, height: '100%', justifyContent: 'flex-end', alignItems: 'center', paddingHorizontal: 6 }}>
              {on ? <KText variant="caption" style={{ marginBottom: 4 }}>{format(v)}</KText> : null}
              <View style={{ width: '100%', maxWidth: 44, height: h, borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: colors.primary, opacity: on ? 1 : 0.55 }} />
            </Pressable>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', gap: 2 }}>
        {labels.map((l, i) => (
          <KText key={l} variant="caption" color={i === shown ? colors.text : colors.textMuted} center style={{ flex: 1 }}>{l}</KText>
        ))}
      </View>
    </View>
  );
}

export function HBar({ label, value, max, format = (n: number) => n.toLocaleString('en-US') }: { label: string; value: number; max: number; format?: (n: number) => string }) {
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <KText variant="small">{label}</KText>
        <KText variant="smallMedium">{format(value)}</KText>
      </View>
      <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.bg, overflow: 'hidden' }}>
        <View style={{ width: `${(value / max) * 100}%`, height: 8, borderRadius: 4, backgroundColor: colors.primary }} />
      </View>
    </View>
  );
}

export const a = StyleSheet.create({
  panel: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 20, gap: 14 },
  panelHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tabs: { flexDirection: 'row', backgroundColor: colors.bg, borderRadius: radius.sm, padding: 3, alignSelf: 'flex-start', flexWrap: 'wrap' },
  tab: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  tabOn: { backgroundColor: colors.surface },
  smallBtn: { borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 7, alignItems: 'center', justifyContent: 'center' },
  tr: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, minHeight: 52, borderBottomWidth: 1, borderBottomColor: colors.border },
  td: { paddingRight: 12, paddingVertical: 8, justifyContent: 'center' },
});
