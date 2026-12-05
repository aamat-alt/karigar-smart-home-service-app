// W-07 Bid sent → accepted (FR-29)
import { router } from 'expo-router';
import { Check, Lock, MessageCircle, Phone } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { Avatar, Button, CategoryIcon, IconBox, KText, Note, Screen } from '@/components/k/ui';
import { colors, radius } from '@/constants/karigar';
import { getCategory } from '@/data/mock';
import { formatRs } from '@/lib/ranking';
import { useAppStore } from '@/store/app-store';
import { soon } from '@/lib/dialog';

const ACCEPT_AFTER_MS = 4000; // simulated customer decision for mock requests

export default function BidSent() {
  const { workerJob, user } = useAppStore();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);

  if (!workerJob) {
    return (
      <Screen>
        <KText variant="h1" style={{ marginTop: 40 }}>No active bid</KText>
        <Button label="Back to requests" onPress={() => router.replace('/worker')} />
      </Screen>
    );
  }

  const accepted = now - workerJob.request.postedAt >= ACCEPT_AFTER_MS;
  const customer = user?.role === 'customer' && user.name ? user.name : 'Ayesha K.';
  const arriveBy = new Date(workerJob.request.postedAt + workerJob.etaMin * 60000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  if (!accepted) {
    return (
      <Screen>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
          <ActivityIndicator size="large" color={colors.primary} />
          <KText variant="h2">Bid sent · {formatRs(workerJob.price)}</KText>
          <KText color={colors.textMuted} center>Waiting for the customer to choose a worker…</KText>
        </View>
      </Screen>
    );
  }

  return (
    <Screen
      scroll
      footer={
        <>
          <Button label="I’ve arrived · enter door code" onPress={() => router.push('/worker-otp')} />
          <Button label="Back to requests" kind="ghost" style={{ height: 40 }} onPress={() => router.replace('/worker')} />
        </>
      }>
      <View style={{ alignItems: 'center', gap: 12, marginTop: 28 }}>
        <IconBox size={76} round bg={colors.successSoft}>
          <Check size={36} color={colors.success} />
        </IconBox>
        <KText variant="h1">Your bid was accepted!</KText>
        <KText color={colors.textMuted} center>{customer} chose you for this job.</KText>
      </View>

      <View style={s.card}>
        <View style={[s.row, { gap: 12 }]}>
          <Avatar initials={customer.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase()} />
          <View style={{ flex: 1, gap: 2 }}>
            <KText variant="title">{customer}</KText>
            <KText variant="small" color={colors.textMuted}>{workerJob.request.address}</KText>
          </View>
          {[MessageCircle, Phone].map((I, i) => (
            <Pressable key={i} style={s.iconBtn} onPress={() => soon(i ? 'Call' : 'Chat')}>
              <I size={18} color={colors.primary} />
            </Pressable>
          ))}
        </View>
        <View style={s.divider} />
        <View style={[s.row, { gap: 10 }]}>
          <CategoryIcon id={workerJob.request.category} color={colors.primary} />
          <KText variant="bodyMedium" style={{ flex: 1 }} numberOfLines={2}>{workerJob.request.description}</KText>
        </View>
        {[
          ['Service', getCategory(workerJob.request.category).label],
          ['Agreed price', formatRs(workerJob.price)],
          ['Arrive by', `${arriveBy} (${workerJob.etaMin} min)`],
        ].map(([l, v]) => (
          <View key={l} style={[s.row, { justifyContent: 'space-between' }]}>
            <KText color={colors.textMuted}>{l}</KText>
            <KText variant="bodyMedium">{v}</KText>
          </View>
        ))}
      </View>

      <Note icon={Lock} tone="amber" text="Ask the customer for the 4-digit door code when you arrive. You need it to start the job." />
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  card: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: 16, gap: 12 },
  divider: { height: 1, backgroundColor: colors.border },
  iconBtn: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
});
