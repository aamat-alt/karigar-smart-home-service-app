// W-10 Job in progress → completed (FR-37)
import { router } from 'expo-router';
import { Check, MessageCircle, Phone, ShieldCheck } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button, CategoryIcon, IconBox, KText, Note, Screen, TopBar } from '@/components/k/ui';
import { colors, radius } from '@/constants/karigar';
import { formatRs } from '@/lib/ranking';
import { useAppStore } from '@/store/app-store';
import { confirm, soon } from '@/lib/dialog';

const clock = (ms: number) => {
  const t = Math.max(0, Math.floor(ms / 1000));
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(Math.floor(t / 3600))}:${p(Math.floor((t % 3600) / 60))}:${p(t % 60)}`;
};

export default function WorkerJob() {
  const { workerJob, completeWorkerJob, closeWorkerJob, earningsToday } = useAppStore();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  if (!workerJob || workerJob.status === 'accepted') {
    return (
      <Screen>
        <TopBar title="Current job" />
        <KText color={colors.textMuted}>No job in progress.</KText>
        <Button label="Back to requests" onPress={() => router.replace('/worker')} />
      </Screen>
    );
  }

  const done = () => {
    closeWorkerJob();
    router.replace('/worker');
  };

  if (workerJob.status === 'completed') {
    return (
      <Screen footer={<Button label="Back to requests" onPress={done} />}>
        <View style={{ alignItems: 'center', gap: 12, marginTop: 48 }}>
          <IconBox size={76} round bg={colors.successSoft}><Check size={36} color={colors.success} /></IconBox>
          <KText variant="h1">Job completed</KText>
          <KText color={colors.textMuted} center>
            {formatRs(workerJob.price)} added. Today’s earnings: {formatRs(earningsToday)}.
          </KText>
        </View>
        <Note icon={ShieldCheck} tone="muted" text="The customer confirms the work, then pays with JazzCash or Easypaisa. You’ll be notified when the payment arrives." />
      </Screen>
    );
  }

  const complete = () =>
    confirm('Mark job as completed?', 'The customer will be asked to confirm.', 'Mark completed', completeWorkerJob, { cancelLabel: 'Not yet' });

  return (
    <Screen footer={<Button label="Mark as completed" onPress={complete} />}>
      <TopBar title="Current job" onBack={() => router.replace('/worker')} />
      <View style={s.status}>
        <View style={[s.row, { justifyContent: 'space-between' }]}>
          <KText variant="smallMedium" color={colors.primarySoft}>In progress</KText>
          <View style={s.badge}>
            <Check size={14} color={colors.surface} />
            <KText variant="caption" color={colors.surface}>OTP verified</KText>
          </View>
        </View>
        <KText variant="display" color={colors.surface}>{clock(now - (workerJob.startedAt ?? now))}</KText>
        <KText variant="small" color={colors.primarySoft}>
          Started at {new Date(workerJob.startedAt ?? now).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
        </KText>
      </View>

      <View style={s.card}>
        <View style={[s.row, { gap: 12 }]}>
          <IconBox><CategoryIcon id={workerJob.request.category} color={colors.primary} /></IconBox>
          <View style={{ flex: 1 }}>
            <KText variant="title" numberOfLines={2}>{workerJob.request.description}</KText>
            <KText variant="small" color={colors.textMuted}>{workerJob.request.area}</KText>
          </View>
        </View>
        <View style={{ height: 1, backgroundColor: colors.border }} />
        <View style={[s.row, { justifyContent: 'space-between' }]}>
          <KText color={colors.textMuted}>Agreed price</KText>
          <KText variant="title">{formatRs(workerJob.price)}</KText>
        </View>
      </View>

      <View style={[s.row, { gap: 10 }]}>
        {([['Chat', MessageCircle], ['Call', Phone]] as const).map(([l, I]) => (
          <Pressable key={l} style={s.action} onPress={() => soon(l)}>
            <I size={18} color={colors.primary} />
            <KText variant="bodyMedium">{l}</KText>
          </Pressable>
        ))}
      </View>
      <Note icon={ShieldCheck} tone="muted" text="The customer confirms completion before paying you." />
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  status: { backgroundColor: colors.primary, borderRadius: radius.lg, padding: 18, gap: 8 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.primaryDark, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 },
  card: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: 16, gap: 12 },
  action: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingVertical: 12 },
});
