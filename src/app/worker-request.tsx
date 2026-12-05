// W-05 Request details + W-06 Place bid (FR-23, FR-24, FR-25)
import { router, useLocalSearchParams } from 'expo-router';
import { Clock, Lock, MapPin, Mic, Minus, Plus, Sparkles, Star } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Button, CategoryIcon, Chip, KText, Screen, TopBar } from '@/components/k/ui';
import { colors, radius, type } from '@/constants/karigar';
import { getCategory } from '@/data/mock';
import { formatRs, formatTimer } from '@/lib/ranking';
import { useNearbyRequests } from '@/lib/worker';
import { useAppStore } from '@/store/app-store';
import { notify } from '@/lib/dialog';

const ETAS = [15, 20, 30, 45];

export default function WorkerRequest() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { placeBid, startWorkerJob, workerJob } = useAppStore();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const req = useNearbyRequests(now).find((r) => r.id === id);

  const [price, setPrice] = useState<number>(req?.myBid?.price ?? req?.budget ?? 0);
  const [eta, setEta] = useState<number>(req?.myBid?.etaMin ?? 20);
  const [note, setNote] = useState('');

  if (!req) {
    return (
      <Screen>
        <TopBar title="Request details" />
        <KText color={colors.textMuted}>This request is no longer open.</KText>
        <Button label="Back to requests" onPress={() => router.replace('/worker')} />
      </Screen>
    );
  }

  const cat = getCategory(req.category);
  const [lo, hi] = cat.priceRange;
  const left = Math.round((req.deadline - now) / 1000);
  const closed = left <= 0;
  const inRange = price >= lo && price <= hi;

  const submit = () => {
    if (closed) return notify('Bidding closed', 'This request is no longer accepting bids.');
    if (!price || price <= 0) return notify('Enter a valid price');
    if (workerJob && workerJob.status !== 'completed') return notify('You already have a job', 'Finish your current job first.');
    if (req.isLive) {
      // Real request from the customer side: the bid appears in the customer's live bidding list.
      placeBid(req.id, price, eta);
      notify('Bid sent', 'The customer can now see your bid in their AI-ranked list.', () => router.replace('/worker'));
    } else {
      // Mock request from another customer: simulate the customer accepting after a moment.
      startWorkerJob({
        request: { id: req.id, category: req.category, description: req.description, budget: req.budget, address: `House 7, ${req.area}, Lahore`, area: req.area, distanceKm: req.distanceKm, postedAt: now },
        price,
        etaMin: eta,
        otp: String(Math.floor(1000 + Math.random() * 9000)),
      });
      router.replace('/bid-sent');
    }
  };

  return (
    <Screen
      scroll
      footer={<Button label={req.myBid ? `Update bid · ${formatRs(price)}` : `Submit bid · ${formatRs(price)}`} onPress={submit} disabled={closed} />}>
      <TopBar title="Place your bid" />

      <View style={[s.row, { justifyContent: 'space-between' }]}>
        <View style={s.catPill}>
          <CategoryIcon id={req.category} size={14} color={colors.primary} />
          <KText variant="caption" color={colors.primaryDark}>{cat.label}</KText>
        </View>
        <View style={s.timer}>
          <Clock size={14} color={colors.amber} />
          <KText variant="caption" color={colors.amber}>{closed ? 'Bidding closed' : `Bids close in ${formatTimer(left)}`}</KText>
        </View>
      </View>

      <KText variant="h2">{req.description}</KText>
      {req.voice && (
        <View style={s.voice}>
          <Mic size={14} color={colors.textMuted} />
          <KText variant="caption" color={colors.textMuted}>Described by voice (Urdu) · auto-translated</KText>
        </View>
      )}

      <View style={s.info}>
        {[
          ['Customer budget', formatRs(req.budget)],
          ['AI fair range', `${formatRs(lo)} – ${formatRs(hi)}`],
          ['Distance', `${req.distanceKm} km · ${req.area}`],
          ['Bids so far', String(req.bids)],
        ].map(([l, v]) => (
          <View key={l} style={[s.row, { justifyContent: 'space-between' }]}>
            <KText color={colors.textMuted}>{l}</KText>
            <KText variant="bodyMedium" color={l === 'AI fair range' ? colors.primary : colors.text}>{v}</KText>
          </View>
        ))}
      </View>

      <View style={{ alignItems: 'center', gap: 8 }}>
        <KText variant="smallMedium" color={colors.textMuted}>Your price</KText>
        <View style={[s.row, { gap: 20 }]}>
          <Pressable accessibilityLabel="Lower price by 100" style={s.step} onPress={() => setPrice((p) => Math.max(100, p - 100))}>
            <Minus size={22} color={colors.text} />
          </Pressable>
          <View style={[s.row, { alignItems: 'flex-end' }]}>
            <KText variant="h2" color={colors.textMuted}>Rs</KText>
            <TextInput
              value={String(price)}
              onChangeText={(t) => setPrice(Number(t.replace(/\D/g, '')) || 0)}
              keyboardType="number-pad"
              style={[type.display, { fontSize: 36, lineHeight: 44, color: colors.text, minWidth: 100, textAlign: 'center', padding: 0 }]}
            />
          </View>
          <Pressable accessibilityLabel="Raise price by 100" style={s.step} onPress={() => setPrice((p) => p + 100)}>
            <Plus size={22} color={colors.text} />
          </Pressable>
        </View>
      </View>

      <View style={[s.ai, !inRange && { backgroundColor: colors.amberSoft }]}>
        <Sparkles size={18} color={inRange ? colors.primary : colors.amber} />
        <KText variant="small" color={inRange ? colors.primaryDark : colors.amber} style={{ flex: 1 }}>
          {inRange ? 'Your bid is inside the AI fair range.' : `Outside the fair range of ${formatRs(lo)} – ${formatRs(hi)}. Customers may skip it.`}
        </KText>
      </View>

      <View style={{ gap: 8 }}>
        <KText variant="smallMedium">I can arrive in</KText>
        <View style={[s.row, { gap: 8 }]}>
          {ETAS.map((m) => (
            <Chip key={m} label={`${m} min`} selected={eta === m} onPress={() => setEta(m)} />
          ))}
        </View>
      </View>

      <View style={{ gap: 6 }}>
        <KText variant="smallMedium">Note to customer (optional)</KText>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="e.g. I carry spare parts"
          placeholderTextColor={colors.textMuted}
          style={[type.body, s.note]}
        />
      </View>

      <View style={s.row}>
        <Star size={16} color={colors.textMuted} />
        <KText variant="small" color={colors.textMuted} style={{ flex: 1 }}>
          Customers see bids ranked by price, rating, distance and trust score.
        </KText>
      </View>
      <View style={s.row}>
        <Lock size={14} color={colors.textMuted} />
        <MapPin size={14} color={colors.textMuted} />
        <KText variant="caption" color={colors.textMuted}>Exact address is shared after your bid is accepted.</KText>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  catPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 5 },
  timer: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.amberSoft, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 5 },
  voice: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', backgroundColor: colors.bg, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6 },
  info: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 14, gap: 10 },
  step: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  ai: { flexDirection: 'row', gap: 10, backgroundColor: colors.primarySoft, borderRadius: radius.md, padding: 12 },
  note: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 12, color: colors.text },
});
