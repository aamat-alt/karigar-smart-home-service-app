// C-07 Live Bidding (FR-22 – FR-25). Bids arrive on a timer to simulate nearby workers.
import { router } from 'expo-router';
import { Clock, ShieldCheck, Star } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { Avatar, Button, KText, Screen, TopBar } from '@/components/k/ui';
import { colors, radius } from '@/constants/karigar';
import { BID_SCRIPT, BIDDING_WINDOW_SEC, getCategory, WORKERS } from '@/data/mock';
import { formatRs, formatTimer, type Bid } from '@/lib/ranking';
import { useAppStore } from '@/store/app-store';

export default function Bidding() {
  const { request, cancelRequest } = useAppStore();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const elapsed = request ? Math.floor((now - request.postedAt) / 1000) : 0;
  const left = BIDDING_WINDOW_SEC - elapsed;
  const closed = left <= 0;

  const bids: Bid[] = useMemo(() => {
    if (!request) return [];
    return BID_SCRIPT.filter((b) => b.atSec <= elapsed)
      .map((b) => ({
        id: request.id + '-' + b.workerIndex,
        worker: WORKERS[b.workerIndex],
        price: Math.round((request.budget * b.priceFactor) / 50) * 50,
        etaMin: b.etaMin,
        receivedAt: request.postedAt + b.atSec * 1000,
      }))
      .reverse(); // newest first
  }, [request, elapsed]);

  if (!request) {
    return (
      <Screen>
        <TopBar title="Live bidding" />
        <KText color={colors.textMuted}>No open request.</KText>
        <Button label="Go home" onPress={() => router.replace('/home')} />
      </Screen>
    );
  }

  const cancel = () =>
    Alert.alert('Cancel request?', 'Workers who bid will be notified.', [
      { text: 'Keep it', style: 'cancel' },
      { text: 'Cancel request', style: 'destructive', onPress: () => { cancelRequest(); router.replace('/home'); } },
    ]);

  return (
    <Screen
      scroll
      footer={
        <>
          <Button label={bids.length ? `See AI-ranked bids (${bids.length})` : 'Waiting for bids…'} kind="outline" disabled={!bids.length} onPress={() => router.push('/bids')} />
          <Button label="Cancel request" kind="ghost" onPress={cancel} style={{ height: 40 }} />
        </>
      }>
      <TopBar title="Live bidding" onBack={() => router.replace('/home')} />

      <View style={s.timer}>
        <View style={s.timerTop}>
          <KText variant="smallMedium" color={colors.primarySoft}>{closed ? 'Bidding closed' : 'Bidding closes in'}</KText>
          <View style={s.live}>
            <View style={[s.liveDot, closed && { backgroundColor: colors.border }]} />
            <KText variant="caption" color={colors.surface}>{closed ? 'Closed' : 'Live'}</KText>
          </View>
        </View>
        <KText variant="display" color={colors.surface}>{formatTimer(left)}</KText>
        <View style={s.track}>
          <View style={[s.fill, { width: `${Math.min(100, (elapsed / BIDDING_WINDOW_SEC) * 100)}%` }]} />
        </View>
        <KText variant="small" color={colors.primarySoft}>
          {getCategory(request.category).label} · Budget {formatRs(request.budget)} · 10 km radius
        </KText>
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <KText variant="title">Bids received ({bids.length})</KText>
        <KText variant="small" color={colors.textMuted}>Newest first</KText>
      </View>

      {bids.map((b, i) => {
        const isNew = i === 0 && now - b.receivedAt < 4000;
        return (
          <View key={b.id} style={[s.bid, isNew && { borderColor: colors.primary, backgroundColor: colors.primarySoft }]}>
            <Avatar initials={b.worker.initials} />
            <View style={{ flex: 1, gap: 3 }}>
              <View style={s.row}>
                <KText variant="bodyMedium">{b.worker.name}</KText>
                <ShieldCheck size={16} color={colors.primary} />
              </View>
              <View style={s.row}>
                <Star size={14} color={colors.amber} fill={colors.amber} />
                <KText variant="small" color={colors.textMuted}>
                  {b.worker.rating} · {b.worker.distanceKm} km · {b.etaMin} min
                </KText>
              </View>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <KText variant="title">{formatRs(b.price)}</KText>
              {isNew ? <KText variant="caption" color={colors.primary}>New bid</KText> : null}
            </View>
          </View>
        );
      })}

      {!closed && (
        <View style={[s.row, { justifyContent: 'center' }]}>
          <Clock size={16} color={colors.textMuted} />
          <KText variant="small" color={colors.textMuted}>Waiting for more workers to bid…</KText>
        </View>
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  timer: { backgroundColor: colors.primary, borderRadius: radius.lg, padding: 18, gap: 10 },
  timerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  live: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.primaryDark, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.successSoft },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.primaryDark, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3, backgroundColor: colors.surface },
  bid: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12, backgroundColor: colors.surface },
});
