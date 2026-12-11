// A-03 CNIC verifications (FR-07 – FR-09): review a worker's CNIC, approve or reject with a reason
import { useLocalSearchParams } from 'expo-router';
import { Check, IdCard, Search, X } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Panel, SmallButton, StatusPill, Tabs } from '@/components/k/admin-ui';
import { Chip, KText } from '@/components/k/ui';
import { colors, radius } from '@/constants/karigar';
import { REJECT_REASONS, type VerificationStatus } from '@/data/admin-mock';
import { getCategory } from '@/data/mock';
import { confirm } from '@/lib/dialog';
import { useAdmin } from '@/store/admin-store';

export default function Verifications() {
  const params = useLocalSearchParams<{ id?: string }>();
  const { verifications, workerById, approve, reject } = useAdmin();
  const { width } = useWindowDimensions();
  const [tab, setTab] = useState<VerificationStatus>('Pending');
  const [selected, setSelected] = useState<string | undefined>(params.id);
  const [reason, setReason] = useState<string>();

  const list = verifications.filter((v) => v.status === tab);
  const current = verifications.find((v) => v.workerId === selected && v.status === tab) ?? list[0];
  const worker = current ? workerById(current.workerId) : undefined;
  const count = (st: VerificationStatus) => verifications.filter((v) => v.status === st).length;
  const twoCol = width >= 1100;

  const doApprove = () =>
    current && worker &&
    confirm(`Approve ${worker.name}?`, 'They get the CNIC-verified badge and can start bidding.', 'Approve', () => {
      approve(current.workerId);
      setReason(undefined);
    });
  const doReject = () => {
    if (!current || !worker || !reason) return;
    confirm(`Reject ${worker.name}?`, `Reason sent to the worker: “${reason}”`, 'Reject', () => {
      reject(current.workerId, reason);
      setReason(undefined);
    }, { destructive: true });
  };

  return (
    <View style={{ flexDirection: twoCol ? 'row' : 'column', gap: 20, alignItems: 'flex-start' }}>
      <Panel padded={false} style={{ width: twoCol ? 360 : '100%', gap: 0 }}>
        <View style={{ padding: 16 }}>
          <Tabs
            items={[{ id: 'Pending', label: `Pending (${count('Pending')})` }, { id: 'Approved', label: `Approved (${count('Approved')})` }, { id: 'Rejected', label: `Rejected (${count('Rejected')})` }]}
            value={tab}
            onChange={(t) => { setTab(t); setSelected(undefined); setReason(undefined); }}
          />
        </View>
        {list.length === 0 && <KText color={colors.textMuted} style={{ padding: 16 }}>No {tab.toLowerCase()} verifications.</KText>}
        {list.map((v) => {
          const w = workerById(v.workerId);
          if (!w) return null;
          const on = v.workerId === current?.workerId;
          return (
            <Pressable key={v.workerId} onPress={() => { setSelected(v.workerId); setReason(undefined); }} style={[s.item, on && { backgroundColor: colors.primarySoft }]}>
              <View style={s.avatar}><KText variant="smallMedium" color={colors.primaryDark}>{w.initials}</KText></View>
              <View style={{ flex: 1 }}>
                <KText variant="bodyMedium">{w.name}</KText>
                <KText variant="small" color={colors.textMuted}>{getCategory(w.category).label} · {w.area}</KText>
              </View>
              {tab === 'Pending' && (
                <KText variant="caption" color={v.waitingHours >= 24 ? colors.danger : colors.textMuted}>{v.waitingHours}h</KText>
              )}
            </Pressable>
          );
        })}
      </Panel>

      {current && worker ? (
        <Panel style={{ flex: twoCol ? 1 : undefined, alignSelf: 'stretch' }}>
          <View style={s.row}>
            <View style={[s.avatar, { width: 56, height: 56, borderRadius: 28 }]}><KText variant="h2" color={colors.primaryDark}>{worker.initials}</KText></View>
            <View style={{ flex: 1, gap: 2 }}>
              <KText variant="h2">{worker.name}</KText>
              <KText variant="small" color={colors.textMuted}>
                {getCategory(worker.category).label} · {current.experienceYears} yrs experience · {worker.phone}
                {current.status === 'Pending' ? ` · submitted ${current.waitingHours} hours ago` : ''}
              </KText>
            </View>
            <StatusPill status={current.status === 'Pending' ? 'Pending' : current.status} />
          </View>

          <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
            {['Front side', 'Back side'].map((side) => (
              <View key={side} style={{ flex: 1, minWidth: 240, gap: 8 }}>
                <KText variant="smallMedium" color={colors.textMuted}>{side}</KText>
                <View style={s.cnic}>
                  <IdCard size={56} color={colors.textMuted} strokeWidth={1.4} />
                  <KText variant="caption" color={colors.textMuted}>cnic_{side === 'Front side' ? 'front' : 'back'}.jpg · encrypted</KText>
                </View>
                <View style={s.row}><Search size={14} color={colors.primary} /><KText variant="smallMedium" color={colors.primary}>Zoom</KText></View>
              </View>
            ))}
          </View>

          <View style={s.checks}>
            <KText variant="title">Checks</KText>
            {[
              ['Name on CNIC matches profile', current.nameMatches ? worker.name : 'Different name on CNIC', current.nameMatches],
              ['CNIC number', current.cnic, true],
              ['Image quality', current.imageClear ? 'Clear, all corners visible' : 'Blurry or cut off', current.imageClear],
              ['Duplicate CNIC check (AI)', current.duplicateFound ? 'Already used by another account' : 'No other account found', !current.duplicateFound],
            ].map(([l, v, ok]) => (
              <View key={l as string} style={s.row}>
                {ok ? <Check size={18} color={colors.success} /> : <X size={18} color={colors.danger} />}
                <KText style={{ flex: 1 }}>{l as string}</KText>
                <KText variant="bodyMedium" color={ok ? colors.text : colors.danger}>{v as string}</KText>
              </View>
            ))}
          </View>

          {current.status === 'Pending' ? (
            <>
              <View style={{ gap: 8 }}>
                <KText variant="smallMedium">Reason (needed only to reject)</KText>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {REJECT_REASONS.map((r) => <Chip key={r} label={r} selected={reason === r} onPress={() => setReason(reason === r ? undefined : r)} />)}
                </View>
              </View>
              <View style={[s.row, { justifyContent: 'flex-end' }]}>
                <SmallButton kind="danger" label={reason ? 'Reject' : 'Reject (pick a reason)'} disabled={!reason} onPress={doReject} />
                <SmallButton kind="primary" label="Approve & add badge" onPress={doApprove} />
              </View>
            </>
          ) : (
            <KText color={current.status === 'Approved' ? colors.success : colors.danger}>
              {current.status === 'Approved' ? 'Approved · worker can bid and shows the CNIC-verified badge.' : `Rejected · ${current.reason ?? ''}`}
            </KText>
          )}
        </Panel>
      ) : (
        <Panel style={{ flex: 1, alignSelf: 'stretch' }}>
          <KText color={colors.textMuted}>Nothing to review here.</KText>
        </Panel>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14, borderTopWidth: 1, borderTopColor: colors.border },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  cnic: { height: 200, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', gap: 8 },
  checks: { backgroundColor: colors.bg, borderRadius: radius.md, padding: 16, gap: 12 },
});
