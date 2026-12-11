// A-06 Disputes (UC-12, FR-60 – FR-61): review evidence, request info, resolve with a note
import { Check, Image as ImageIcon } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

import { Panel, SmallButton, StatusPill, Tabs } from '@/components/k/admin-ui';
import { CategoryIcon, KText } from '@/components/k/ui';
import { colors, radius, type } from '@/constants/karigar';
import type { DisputeStatus } from '@/data/admin-mock';
import { getCategory } from '@/data/mock';
import { confirm, notify } from '@/lib/dialog';
import { formatRs } from '@/lib/ranking';
import { useAdmin } from '@/store/admin-store';

const TIMELINE = ['Bid accepted', 'OTP verified', 'Completed', 'Paid', 'Dispute raised'];

export default function Disputes() {
  const { disputes, workerById, updateDispute } = useAdmin();
  const { width } = useWindowDimensions();
  const [tab, setTab] = useState<DisputeStatus>('Open');
  const [selected, setSelected] = useState<string>();
  const [note, setNote] = useState('');

  const list = disputes.filter((d) => d.status === tab);
  const d = list.find((x) => x.id === selected) ?? list[0];
  const worker = d ? workerById(d.workerId) : undefined;
  const count = (st: DisputeStatus) => disputes.filter((x) => x.status === st).length;
  const twoCol = width >= 1100;

  const resolve = () => {
    if (!d) return;
    if (note.trim().length < 10) return notify('Add a resolution note', 'Write at least a short note (10+ characters) explaining the decision.');
    confirm(`Resolve dispute ${d.id}?`, 'The customer and worker will both be notified.', 'Resolve', () => {
      updateDispute(d.id, { status: 'Resolved', note: note.trim() });
      setNote('');
    });
  };
  const askInfo = () => {
    if (!d) return;
    updateDispute(d.id, { status: 'Under review' });
    notify('Request sent', `${d.customer} and ${worker?.name ?? 'the worker'} were asked for more details.`);
  };

  return (
    <View style={{ flexDirection: twoCol ? 'row' : 'column', gap: 20, alignItems: 'flex-start' }}>
      <Panel padded={false} style={{ width: twoCol ? 360 : '100%', gap: 0 }}>
        <View style={{ padding: 16 }}>
          <Tabs
            items={(['Open', 'Under review', 'Resolved'] as DisputeStatus[]).map((st) => ({ id: st, label: `${st} (${count(st)})` }))}
            value={tab}
            onChange={(t) => { setTab(t); setSelected(undefined); setNote(''); }}
          />
        </View>
        {list.length === 0 && <KText color={colors.textMuted} style={{ padding: 16 }}>No disputes here.</KText>}
        {list.map((x) => {
          const on = x.id === d?.id;
          return (
            <Pressable key={x.id} onPress={() => { setSelected(x.id); setNote(''); }} style={[s.item, on && { backgroundColor: colors.primarySoft }]}>
              <View style={{ flex: 1, gap: 2 }}>
                <KText variant="bodyMedium">#{x.jobId}</KText>
                <KText variant="small" color={colors.textMuted}>{x.reason}</KText>
              </View>
              {x.status !== 'Resolved' && (
                <KText variant="caption" color={x.daysLeft <= 3 ? colors.danger : colors.textMuted}>{x.daysLeft} days left</KText>
              )}
            </Pressable>
          );
        })}
      </Panel>

      {d ? (
        <Panel style={{ flex: twoCol ? 1 : undefined, alignSelf: 'stretch' }}>
          <View style={s.row}>
            <View style={s.icon}><CategoryIcon id={d.category} color={colors.primary} /></View>
            <View style={{ flex: 1 }}>
              <KText variant="h2">{d.reason}</KText>
              <KText variant="small" color={colors.textMuted}>
                Job #{d.jobId} · {getCategory(d.category).label} · customer {d.customer} · worker {worker?.name ?? d.workerId} · {formatRs(d.amount)} paid · completed {d.completed}
              </KText>
            </View>
            <StatusPill status={d.status} />
          </View>

          <View style={s.box}>
            <KText variant="smallMedium" color={colors.textMuted}>Customer’s complaint</KText>
            <KText>“{d.complaint}”</KText>
          </View>

          <View style={{ gap: 8 }}>
            <KText variant="smallMedium">Evidence</KText>
            <View style={s.row}>
              {[0, 1].map((i) => <View key={i} style={s.photo}><ImageIcon size={22} color={colors.textMuted} /></View>)}
            </View>
          </View>

          <View style={{ gap: 8 }}>
            <KText variant="smallMedium">Job timeline</KText>
            <View style={[s.row, { flexWrap: 'wrap' }]}>
              {TIMELINE.map((t, i) => (
                <View key={t} style={s.row}>
                  <View style={[s.step, i === TIMELINE.length - 1 && { backgroundColor: colors.amberSoft }]}>
                    <Check size={12} color={i === TIMELINE.length - 1 ? colors.amber : colors.success} />
                    <KText variant="caption" color={i === TIMELINE.length - 1 ? colors.amber : colors.text}>{t}</KText>
                  </View>
                  {i < TIMELINE.length - 1 && <KText color={colors.textMuted}>→</KText>}
                </View>
              ))}
            </View>
          </View>

          {d.chat.length > 0 && (
            <View style={{ gap: 8 }}>
              <KText variant="smallMedium">Chat history</KText>
              {d.chat.map((m, i) => (
                <View key={i} style={[s.bubble, m.from === 'Customer' ? { alignSelf: 'flex-start' } : { alignSelf: 'flex-end', backgroundColor: colors.primarySoft }]}>
                  <KText variant="caption" color={colors.textMuted}>{m.from}</KText>
                  <KText variant="small">{m.text}</KText>
                </View>
              ))}
            </View>
          )}

          {d.status === 'Resolved' ? (
            <View style={[s.box, { backgroundColor: colors.successSoft }]}>
              <KText variant="smallMedium" color={colors.success}>Resolution</KText>
              <KText>{d.note}</KText>
            </View>
          ) : (
            <>
              <View style={{ gap: 6 }}>
                <KText variant="smallMedium">Resolution note</KText>
                <TextInput
                  value={note}
                  onChangeText={setNote}
                  multiline
                  placeholder="e.g. Worker to revisit within 24 hours at no cost."
                  placeholderTextColor={colors.textMuted}
                  style={[type.body, s.note]}
                />
              </View>
              <View style={[s.row, { justifyContent: 'flex-end' }]}>
                <SmallButton label="Request more info" onPress={askInfo} />
                <SmallButton kind="primary" label="Resolve dispute" onPress={resolve} />
              </View>
            </>
          )}
        </Panel>
      ) : (
        <Panel style={{ flex: 1, alignSelf: 'stretch' }}><KText color={colors.textMuted}>Select a dispute.</KText></Panel>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14, borderTopWidth: 1, borderTopColor: colors.border },
  icon: { width: 44, height: 44, borderRadius: 10, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  box: { backgroundColor: colors.bg, borderRadius: radius.md, padding: 14, gap: 6 },
  photo: { width: 72, height: 72, borderRadius: radius.md, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  step: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.successSoft, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 },
  bubble: { maxWidth: '70%', backgroundColor: colors.bg, borderRadius: 12, padding: 10, gap: 2 },
  note: { minHeight: 90, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 12, color: colors.text, textAlignVertical: 'top' },
});
