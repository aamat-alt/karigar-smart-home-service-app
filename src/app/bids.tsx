// C-08 AI-Ranked Bids (FR-26 – FR-28)
import { router } from 'expo-router';
import { IdCard, Lock, ShieldCheck, Sparkles } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { Avatar, Button, Chip, KText, Pill, Screen, TopBar } from '@/components/k/ui';
import { colors, radius } from '@/constants/karigar';
import { BID_SCRIPT, WORKERS } from '@/data/mock';
import { formatRs, rankBids, type Bid, type RankedBid } from '@/lib/ranking';
import { useAppStore } from '@/store/app-store';

type Sort = 'best' | 'price' | 'near';

export default function Bids() {
  const { request, acceptBid } = useAppStore();
  const [sort, setSort] = useState<Sort>('best');

  const ranked: RankedBid[] = useMemo(() => {
    if (!request) return [];
    const elapsed = (Date.now() - request.postedAt) / 1000;
    const bids: Bid[] = BID_SCRIPT.filter((b) => b.atSec <= elapsed).map((b) => ({
      id: request.id + '-' + b.workerIndex,
      worker: WORKERS[b.workerIndex],
      price: Math.round((request.budget * b.priceFactor) / 50) * 50,
      etaMin: b.etaMin,
      receivedAt: request.postedAt + b.atSec * 1000,
    }));
    const r = rankBids(bids, request.budget);
    if (sort === 'price') return [...r].sort((a, b) => a.price - b.price);
    if (sort === 'near') return [...r].sort((a, b) => a.worker.distanceKm - b.worker.distanceKm);
    return r;
  }, [request, sort]);

  if (!request) {
    return (
      <Screen>
        <TopBar title="Choose a worker" />
        <KText color={colors.textMuted}>This request is no longer open.</KText>
        <Button label="Go home" onPress={() => router.replace('/home')} />
      </Screen>
    );
  }

  const accept = (b: RankedBid) =>
    Alert.alert(`Accept ${b.worker.name}?`, `${formatRs(b.price)} · arrives in about ${b.etaMin} min`, [
      { text: 'Not yet', style: 'cancel' },
      {
        text: 'Accept bid',
        onPress: () => {
          if (acceptBid(b)) router.replace('/confirmed');
        },
      },
    ]);

  const [top, ...rest] = ranked;

  return (
    <Screen scroll bg={colors.bg}>
      <TopBar title="Choose a worker" />
      <View style={s.row}>
        <Sparkles size={18} color={colors.primary} />
        <KText variant="small" color={colors.textMuted} style={{ flex: 1 }}>
          Ranked on price, rating, distance and trust score
        </KText>
      </View>
      <View style={[s.row, { gap: 8 }]}>
        <Chip label="Best match" selected={sort === 'best'} onPress={() => setSort('best')} />
        <Chip label="Lowest price" selected={sort === 'price'} onPress={() => setSort('price')} />
        <Chip label="Nearest" selected={sort === 'near'} onPress={() => setSort('near')} />
      </View>

      {top && (
        <View style={s.topCard}>
          <View style={[s.row, { justifyContent: 'space-between' }]}>
            <Pill label={sort === 'best' ? '#1 Best match' : '#1'} fg={colors.surface} bg={colors.primary} />
            <KText variant="caption" color={colors.primaryDark}>Match {top.score}/100</KText>
          </View>
          <View style={[s.row, { gap: 12 }]}>
            <Avatar initials={top.worker.initials} size={52} />
            <View style={{ flex: 1, gap: 4 }}>
              <KText variant="title">{top.worker.name}</KText>
              <View style={s.verified}>
                <IdCard size={14} color={colors.success} />
                <KText variant="caption" color={colors.success}>CNIC verified</KText>
              </View>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <KText variant="h2">{formatRs(top.price)}</KText>
              <KText variant="caption" color={colors.textMuted}>Budget {formatRs(request.budget)}</KText>
            </View>
          </View>
          <View style={s.stats}>
            {[
              [`${top.worker.rating} ★`, `${top.worker.jobs} jobs`],
              [`${top.worker.distanceKm} km`, 'Distance'],
              [`${top.etaMin} min`, 'Arrival'],
              [`${top.worker.trust}%`, 'Trust'],
            ].map(([v, l]) => (
              <View key={l} style={{ flex: 1, alignItems: 'center', gap: 2 }}>
                <KText variant="bodyMedium">{v}</KText>
                <KText variant="caption" color={colors.textMuted}>{l}</KText>
              </View>
            ))}
          </View>
          <View style={[s.row, { gap: 10 }]}>
            <Button label="Profile" kind="outline" small style={{ flex: 1 }} onPress={() => Alert.alert(top.worker.name, `Worker ID ${top.worker.id}\n${top.worker.jobs} jobs completed`)} />
            <Button label="Accept bid" small style={{ flex: 2 }} onPress={() => accept(top)} />
          </View>
        </View>
      )}

      {rest.map((b, i) => (
        <Pressable key={b.id} style={s.small} onPress={() => accept(b)}>
          <KText variant="smallMedium" color={colors.textMuted}>#{i + 2}</KText>
          <Avatar initials={b.worker.initials} size={40} />
          <View style={{ flex: 1, gap: 3 }}>
            <View style={s.row}>
              <KText variant="bodyMedium">{b.worker.name}</KText>
              <ShieldCheck size={14} color={colors.primary} />
            </View>
            <KText variant="small" color={colors.textMuted}>
              {b.worker.rating} ★ · {b.worker.distanceKm} km · {b.etaMin} min · match {b.score}
            </KText>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 4 }}>
            <KText variant="title">{formatRs(b.price)}</KText>
            <KText variant="smallMedium" color={colors.primary}>Accept</KText>
          </View>
        </Pressable>
      ))}

      <View style={[s.row, { justifyContent: 'center' }]}>
        <Lock size={16} color={colors.textMuted} />
        <KText variant="small" color={colors.textMuted}>Pay only after the job is done</KText>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  topCard: { backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.primary, borderRadius: radius.lg, padding: 16, gap: 14 },
  verified: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', backgroundColor: colors.successSoft, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 3 },
  stats: { flexDirection: 'row', backgroundColor: colors.bg, borderRadius: radius.md, paddingVertical: 10 },
  small: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 14 },
});
