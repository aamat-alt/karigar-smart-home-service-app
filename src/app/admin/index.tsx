// A-02 Overview — KPIs, demand heatmap (FR-66), live alerts, pending verifications
import { router } from 'expo-router';
import { Flag, IdCard, Star, TriangleAlert, Users } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Kpi, Panel, SmallButton, Tabs } from '@/components/k/admin-ui';
import { KText } from '@/components/k/ui';
import { colors, radius } from '@/constants/karigar';
import { HEAT_SPOTS } from '@/data/admin-mock';
import { getCategory } from '@/data/mock';
import { useAdmin } from '@/store/admin-store';

const RANGE_FACTOR = { today: 0.18, week: 1, month: 4.1 } as const;

export default function Overview() {
  const { verifications, workerById, fraud, sos, disputes } = useAdmin();
  const { width } = useWindowDimensions();
  const [range, setRange] = useState<keyof typeof RANGE_FACTOR>('week');
  const [hover, setHover] = useState<string | null>(null);

  const pending = verifications.filter((v) => v.status === 'Pending');
  const openDisputes = disputes.filter((d) => d.status !== 'Resolved');
  const liveSos = sos.filter((x) => x.status === 'Active');
  const openFraud = fraud.filter((f) => f.status === 'Open');
  const spots = HEAT_SPOTS.map((h) => ({ ...h, requests: Math.max(1, Math.round(h.requests * RANGE_FACTOR[range])) }));
  const maxReq = Math.max(...spots.map((h) => h.requests));
  const twoCol = width >= 1200;

  return (
    <>
      <View style={s.kpis}>
        <Kpi label="Active jobs" value="128" note="+12% vs last week" />
        <Kpi label="Pending CNIC" value={String(pending.length)} note={`${pending.filter((p) => p.waitingHours >= 24).length} waiting over 24 h`} tone="amber" />
        <Kpi label="Open disputes" value={String(openDisputes.length)} note={`${openDisputes.filter((d) => d.daysLeft <= 3).length} due within 3 days`} tone="danger" />
        <Kpi label="Revenue this month" value="Rs 1.84M" note="+8% vs last month" />
      </View>

      <View style={{ flexDirection: twoCol ? 'row' : 'column', gap: 20, alignItems: 'flex-start' }}>
        <Panel
          title="Service demand · Lahore"
          right={<Tabs items={[{ id: 'today', label: 'Today' }, { id: 'week', label: '7 days' }, { id: 'month', label: '30 days' }]} value={range} onChange={setRange} />}
          style={{ flex: twoCol ? 2 : undefined, alignSelf: 'stretch' }}>
          <KText variant="small" color={colors.textMuted} style={{ marginTop: -8 }}>Requests posted per area · darker and bigger = more demand</KText>
          <View style={s.map}>
            {[18, 40, 62, 84].map((x) => <View key={'v' + x} style={[s.road, { left: `${x}%`, top: 0, bottom: 0, width: 10 }]} />)}
            {[26, 52, 76].map((y) => <View key={'h' + y} style={[s.road, { top: `${y}%`, left: 0, right: 0, height: 10 }]} />)}
            <View style={[s.park, { left: '3%', top: '5%', width: '13%', height: '18%' }]} />
            <View style={[s.park, { left: '64%', top: '80%', width: '18%', height: '17%' }]} />
            {spots.map((h) => {
              const t = h.requests / maxReq;
              const size = 34 + t * 86;
              const on = hover === h.area;
              return (
                <Pressable
                  key={h.area}
                  accessibilityLabel={`${h.area}: ${h.requests} requests`}
                  onHoverIn={() => setHover(h.area)}
                  onHoverOut={() => setHover(null)}
                  onPress={() => setHover(on ? null : h.area)}
                  style={[s.spot, { left: `${h.x}%`, top: `${h.y}%`, width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2, borderRadius: size / 2, backgroundColor: colors.primary, opacity: 0.22 + t * 0.55 }]}
                />
              );
            })}
            {spots.map((h) => (
              <View key={'l' + h.area} pointerEvents="none" style={[s.tag, { left: `${h.x}%`, top: `${h.y}%` }, hover === h.area && { borderColor: colors.primary }]}>
                <KText variant="caption">{h.area} · {h.requests}</KText>
              </View>
            ))}
            <View style={s.legend}>
              <KText variant="caption" color={colors.textMuted}>Low</KText>
              {[0.3, 0.5, 0.77].map((o) => <View key={o} style={{ width: 20, height: 8, borderRadius: 2, backgroundColor: colors.primary, opacity: o }} />)}
              <KText variant="caption" color={colors.textMuted}>High</KText>
            </View>
          </View>
        </Panel>

        <View style={{ flex: twoCol ? 1 : undefined, gap: 20, alignSelf: 'stretch' }}>
          <Panel title="Live alerts" right={<SmallButton kind="link" label="View all" onPress={() => router.push('/admin/alerts')} />}>
            {liveSos.map((x) => (
              <AlertRow key={x.id} icon={<TriangleAlert size={18} color={colors.danger} />} soft={colors.dangerSoft} title={`SOS · Job #${x.jobId}`} sub={`${x.customer} in ${x.area} · contact notified`} time={x.time} />
            ))}
            {openFraud.slice(0, 3).map((f) => (
              <AlertRow
                key={f.id}
                icon={f.type === 'Fake review' ? <Star size={18} color={colors.amber} /> : f.type === 'Duplicate account' ? <Users size={18} color={colors.amber} /> : <Flag size={18} color={colors.amber} />}
                soft={colors.amberSoft}
                title={f.type}
                sub={`${workerById(f.workerId)?.name ?? f.workerId} · score ${f.score.toFixed(2)}`}
                time={f.time}
              />
            ))}
            {liveSos.length + openFraud.length === 0 && <KText color={colors.textMuted}>No open alerts.</KText>}
          </Panel>

          <Panel title="Pending verifications" right={<KText variant="smallMedium" color={colors.textMuted}>{pending.length}</KText>}>
            {pending.slice(0, 4).map((v) => {
              const w = workerById(v.workerId);
              if (!w) return null;
              return (
                <View key={v.workerId} style={s.row}>
                  <View style={s.avatar}><KText variant="smallMedium" color={colors.primaryDark}>{w.initials}</KText></View>
                  <View style={{ flex: 1 }}>
                    <KText variant="smallMedium">{w.name}</KText>
                    <KText variant="caption" color={v.waitingHours >= 24 ? colors.danger : colors.textMuted}>
                      {getCategory(w.category).label} · waiting {v.waitingHours}h
                    </KText>
                  </View>
                  <SmallButton kind="link" label="Review" onPress={() => router.push({ pathname: '/admin/verifications', params: { id: v.workerId } })} />
                </View>
              );
            })}
            {pending.length === 0 && (
              <View style={s.row}><IdCard size={18} color={colors.success} /><KText color={colors.textMuted}>All CNICs reviewed.</KText></View>
            )}
          </Panel>
        </View>
      </View>
    </>
  );
}

function AlertRow({ icon, soft, title, sub, time }: { icon: React.ReactNode; soft: string; title: string; sub: string; time: string }) {
  return (
    <View style={s.row}>
      <View style={[s.avatar, { backgroundColor: soft }]}>{icon}</View>
      <View style={{ flex: 1 }}>
        <KText variant="smallMedium">{title}</KText>
        <KText variant="caption" color={colors.textMuted} numberOfLines={1}>{sub}</KText>
      </View>
      <KText variant="caption" color={colors.textMuted}>{time}</KText>
    </View>
  );
}

const s = StyleSheet.create({
  kpis: { flexDirection: 'row', flexWrap: 'wrap', gap: 20 },
  map: { height: 460, borderRadius: radius.md, backgroundColor: colors.bg, overflow: 'hidden' },
  road: { position: 'absolute', backgroundColor: colors.surface },
  park: { position: 'absolute', backgroundColor: colors.successSoft, borderRadius: 10 },
  spot: { position: 'absolute' },
  tag: { position: 'absolute', marginTop: 8, marginLeft: -40, backgroundColor: colors.surface, borderRadius: 6, borderWidth: 1, borderColor: 'transparent', paddingHorizontal: 8, paddingVertical: 3 },
  legend: { position: 'absolute', left: 16, top: 16, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.surface, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
});
