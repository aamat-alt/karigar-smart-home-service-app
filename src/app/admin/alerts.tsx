// A-05 Fraud & SOS alerts (FR-46 – FR-49, FR-63 – FR-65)
import { MapPin, Phone, TriangleAlert } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Panel, SmallButton, StatusPill, Table, Tabs, type Column } from '@/components/k/admin-ui';
import { KText } from '@/components/k/ui';
import { colors, radius } from '@/constants/karigar';
import type { FraudAlert } from '@/data/admin-mock';
import { confirm, notify } from '@/lib/dialog';
import { useAdmin } from '@/store/admin-store';

type Tab = 'open' | 'sos' | 'fraud' | 'closed';

export default function Alerts() {
  const { fraud, sos, workerById, setFraudStatus, resolveSos, setWorkerStatus } = useAdmin();
  const [tab, setTab] = useState<Tab>('open');

  const liveSos = sos.filter((x) => x.status === 'Active');
  const openFraud = fraud.filter((f) => f.status === 'Open');
  const showSos = tab === 'open' || tab === 'sos';
  const fraudRows = tab === 'closed' ? fraud.filter((f) => f.status !== 'Open') : tab === 'sos' ? [] : openFraud;

  const suspend = (f: FraudAlert) => {
    const w = workerById(f.workerId);
    confirm(`Suspend ${w?.name ?? f.workerId}?`, `${f.type}: ${f.evidence}`, 'Suspend worker', () => {
      setWorkerStatus(f.workerId, 'Suspended');
      setFraudStatus(f.id, 'Actioned');
    }, { destructive: true });
  };

  const columns: Column<FraudAlert>[] = [
    { key: 'type', label: 'Type', width: 150, render: (f) => <KText variant="smallMedium">{f.type}</KText> },
    {
      key: 'w', label: 'Worker', width: 150, render: (f) => (
        <View><KText variant="small">{workerById(f.workerId)?.name ?? f.workerId}</KText><KText variant="caption" color={colors.textMuted}>{f.workerId}</KText></View>
      ),
    },
    {
      key: 'score', label: 'AI score', width: 90, render: (f) => (
        <KText variant="smallMedium" color={f.score >= 0.8 ? colors.danger : colors.amber}>{f.score.toFixed(2)}</KText>
      ),
    },
    { key: 'e', label: 'Evidence', width: 300, render: (f) => <KText variant="small" color={colors.textMuted}>{f.evidence}</KText> },
    { key: 't', label: 'Time', width: 90, render: (f) => <KText variant="small" color={colors.textMuted}>{f.time}</KText> },
    {
      key: 'a', label: '', width: 210, align: 'right', render: (f) =>
        f.status === 'Open' ? (
          <View style={s.row}>
            <SmallButton label="Dismiss" onPress={() => setFraudStatus(f.id, 'Dismissed')} />
            <SmallButton kind="danger" label="Suspend worker" onPress={() => suspend(f)} />
          </View>
        ) : <StatusPill status={f.status} />,
    },
  ];

  return (
    <>
      <Tabs
        items={[
          { id: 'open', label: `All open (${liveSos.length + openFraud.length})` },
          { id: 'sos', label: `SOS (${liveSos.length})` },
          { id: 'fraud', label: `Fraud (${openFraud.length})` },
          { id: 'closed', label: 'Reviewed' },
        ]}
        value={tab}
        onChange={setTab}
      />

      {showSos && liveSos.map((x) => {
        const w = workerById(x.workerId);
        return (
          <View key={x.id} style={s.sos}>
            <View style={[s.row, { flex: 1, alignItems: 'flex-start', gap: 14, minWidth: 320 }]}>
              <View style={s.sosIcon}><TriangleAlert size={22} color={colors.danger} /></View>
              <View style={{ flex: 1, gap: 4 }}>
                <KText variant="title" color={colors.danger}>SOS · Job #{x.jobId} · {x.time}</KText>
                <KText>Customer <KText variant="bodyMedium">{x.customer}</KText> in {x.area} · worker <KText variant="bodyMedium">{w?.name ?? x.workerId}</KText></KText>
                <KText variant="small" color={colors.textMuted}>Emergency contact notified: {x.contactNotified}</KText>
                <View style={[s.row, { marginTop: 4 }]}><MapPin size={14} color={colors.primary} /><KText variant="smallMedium" color={colors.primary}>Live location shared</KText></View>
              </View>
            </View>
            <View style={[s.row, { flexWrap: 'wrap' }]}>
              <SmallButton label="Call customer" onPress={() => notify('Calling Ayesha K.', 'Phone calls from the portal are planned for Phase II.')} />
              <SmallButton label="Call worker" onPress={() => notify(`Calling ${w?.name ?? 'worker'}`, 'Phone calls from the portal are planned for Phase II.')} />
              <SmallButton kind="primary" label="Mark resolved" onPress={() => confirm('Mark SOS as resolved?', 'Confirm the customer is safe.', 'Resolved', () => resolveSos(x.id))} />
            </View>
          </View>
        );
      })}
      {tab === 'sos' && liveSos.length === 0 && (
        <Panel><View style={s.row}><Phone size={18} color={colors.success} /><KText color={colors.textMuted}>No active SOS alerts.</KText></View></Panel>
      )}

      {tab !== 'sos' && (
        <Panel title={tab === 'closed' ? 'Reviewed fraud alerts' : 'AI fraud alerts'} padded={false} style={{ gap: 12, overflow: 'hidden' }}>
          <Table columns={columns} rows={fraudRows} rowKey={(f) => f.id} empty={tab === 'closed' ? 'Nothing reviewed yet.' : 'No open fraud alerts.'} />
          <KText variant="caption" color={colors.textMuted} style={{ paddingHorizontal: 20, paddingBottom: 16 }}>
            Flagged reviews are left out of the worker’s average rating until reviewed.
          </KText>
        </Panel>
      )}
    </>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sos: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 16, backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 2, borderColor: colors.danger, padding: 20 },
  sosIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.dangerSoft, alignItems: 'center', justifyContent: 'center' },
});
