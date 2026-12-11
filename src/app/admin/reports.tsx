// A-07 Reports (FR-67, FR-68)
import { Calendar, Download } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { BarChart, HBar, Kpi, Panel, SmallButton, Tabs } from '@/components/k/admin-ui';
import { KText } from '@/components/k/ui';
import { colors, radius } from '@/constants/karigar';
import { JOBS_BY_CATEGORY, REPORT_SERIES, TOP_AREAS, WEEKS } from '@/data/admin-mock';
import { getCategory } from '@/data/mock';
import { notify } from '@/lib/dialog';

type Kind = keyof typeof REPORT_SERIES;

export default function Reports() {
  const { width } = useWindowDimensions();
  const [kind, setKind] = useState<Kind>('Jobs');
  const series = REPORT_SERIES[kind];
  const maxCat = Math.max(...JOBS_BY_CATEGORY.map((c) => c.jobs));
  const maxArea = Math.max(...TOP_AREAS.map((a) => a.jobs));
  const twoCol = width >= 1100;

  return (
    <>
      <View style={[s.row, { flexWrap: 'wrap', gap: 12 }]}>
        <Tabs items={(['Jobs', 'Revenue', 'Ratings'] as Kind[]).map((k) => ({ id: k, label: k }))} value={kind} onChange={setKind} />
        <View style={{ flex: 1 }} />
        <View style={s.range}>
          <Calendar size={16} color={colors.textMuted} />
          <KText variant="smallMedium">6 Oct – 30 Nov 2026 · last 8 weeks</KText>
        </View>
        <View style={s.row}>
          <Download size={16} color={colors.primary} />
          <SmallButton kind="link" label="Export PDF" onPress={() => notify('Export PDF', 'Report export is planned for Phase II.')} />
        </View>
      </View>

      <View style={[s.row, { flexWrap: 'wrap', gap: 20 }]}>
        <Kpi label="Completed jobs" value="2,245" note="+66% vs first week" />
        <Kpi label="Booking value" value="Rs 3.15M" note="Paid through JazzCash and Easypaisa" tone="muted" />
        <Kpi label="Average rating" value="4.6" note="Up from 4.4" />
        <Kpi label="Disputes" value="1.2%" note="of completed jobs" tone="amber" />
      </View>

      <Panel title={series.label} right={<KText variant="smallMedium" color={colors.textMuted}>Total {series.total}</KText>}>
        <KText variant="caption" color={colors.textMuted} style={{ marginTop: -8 }}>Hover a bar for the exact value · latest week highlighted</KText>
        <BarChart labels={WEEKS} values={series.values} format={series.format} />
      </Panel>

      <View style={{ flexDirection: twoCol ? 'row' : 'column', gap: 20 }}>
        <Panel title="Jobs by category" style={{ flex: 1 }}>
          {JOBS_BY_CATEGORY.map((c) => <HBar key={c.category} label={getCategory(c.category).label} value={c.jobs} max={maxCat} />)}
        </Panel>
        <Panel title="Top areas" style={{ flex: 1 }}>
          {TOP_AREAS.map((a) => <HBar key={a.area} label={a.area} value={a.jobs} max={maxArea} />)}
        </Panel>
      </View>
    </>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  range: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: colors.surface },
});
