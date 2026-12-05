// W-04 Worker home — online toggle, today's stats, nearby requests (FR-22)
import { router } from 'expo-router';
import { ClipboardList, Clock, House, ShieldCheck, User, Wallet } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar, CategoryIcon, IconBox, KText, Pill } from '@/components/k/ui';
import { colors, radius } from '@/constants/karigar';
import { getCategory } from '@/data/mock';
import { formatRs, formatTimer } from '@/lib/ranking';
import { useNearbyRequests } from '@/lib/worker';
import { useAppStore } from '@/store/app-store';
import { soon } from '@/lib/dialog';


export default function WorkerHome() {
  const { me, online, setOnline, workerJob, earningsToday, jobsToday, setRole } = useAppStore();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const requests = useNearbyRequests(now).filter((r) => r.deadline > now);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <View style={s.header}>
        <Avatar initials={me.initials} />
        <View style={{ flex: 1, gap: 2 }}>
          <KText variant="title">{me.name}</KText>
          <View style={s.row}>
            <ShieldCheck size={14} color={colors.success} />
            <KText variant="caption" color={colors.success}>CNIC verified</KText>
          </View>
        </View>
        <View style={[s.onlinePill, { backgroundColor: online ? colors.successSoft : colors.bg }]}>
          <KText variant="smallMedium" color={online ? colors.success : colors.textMuted}>{online ? 'Online' : 'Offline'}</KText>
          <Switch
            value={online}
            onValueChange={setOnline}
            trackColor={{ true: colors.success, false: colors.border }}
            thumbColor={colors.surface}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <View style={s.stats}>
          {[
            [formatRs(earningsToday), 'Today'],
            [String(jobsToday), 'Jobs done'],
            [`${me.rating} ★`, 'Rating'],
          ].map(([v, l]) => (
            <View key={l} style={{ flex: 1, alignItems: 'center', gap: 2 }}>
              <KText variant="h2" color={colors.surface}>{v}</KText>
              <KText variant="caption" color={colors.primarySoft}>{l}</KText>
            </View>
          ))}
        </View>

        {workerJob && workerJob.status !== 'completed' && (
          <Pressable style={s.current} onPress={() => router.push(workerJob.status === 'accepted' ? '/bid-sent' : '/worker-job')}>
            <IconBox><CategoryIcon id={workerJob.request.category} color={colors.primary} /></IconBox>
            <View style={{ flex: 1 }}>
              <KText variant="bodyMedium">Current job · {formatRs(workerJob.price)}</KText>
              <KText variant="small" color={colors.textMuted}>
                {workerJob.status === 'accepted' ? 'Bid accepted · go to the customer' : 'In progress'}
              </KText>
            </View>
            <Pill label="Open" fg={colors.surface} bg={colors.primary} />
          </Pressable>
        )}

        <View style={[s.row, { justifyContent: 'space-between' }]}>
          <KText variant="title">Nearby requests ({online ? requests.length : 0})</KText>
          <KText variant="small" color={colors.textMuted}>Within 10 km</KText>
        </View>

        {!online ? (
          <KText color={colors.textMuted}>You’re offline. Go online to receive requests.</KText>
        ) : (
          requests.map((r) => (
            <Pressable
              key={r.id}
              style={[s.card, r.isLive && { borderColor: colors.primary, borderWidth: 1 }]}
              onPress={() => router.push({ pathname: '/worker-request', params: { id: r.id } })}>
              <View style={[s.row, { gap: 12 }]}>
                <IconBox><CategoryIcon id={r.category} color={colors.primary} /></IconBox>
                <View style={{ flex: 1, gap: 2 }}>
                  <KText variant="bodyMedium" numberOfLines={1}>{r.description}</KText>
                  <KText variant="small" color={colors.textMuted}>
                    {getCategory(r.category).label} · {r.distanceKm} km · {r.area}
                  </KText>
                </View>
                <View style={s.timer}>
                  <Clock size={14} color={colors.amber} />
                  <KText variant="caption" color={colors.amber}>{formatTimer(Math.round((r.deadline - now) / 1000))}</KText>
                </View>
              </View>
              <View style={[s.row, { justifyContent: 'space-between' }]}>
                <KText variant="small" color={colors.textMuted}>
                  Budget <KText variant="title">{formatRs(r.budget)}</KText> · {r.bids} {r.bids === 1 ? 'bid' : 'bids'}
                </KText>
                {r.myBid ? (
                  <Pill label={`Your bid ${formatRs(r.myBid.price)}`} fg={colors.primaryDark} bg={colors.primarySoft} />
                ) : (
                  <View style={s.bidBtn}><KText variant="smallMedium" color={colors.surface}>Place bid</KText></View>
                )}
              </View>
            </Pressable>
          ))
        )}

        <KText variant="caption" color={colors.textMuted} center>
          Demo: requests you post from the customer side appear at the top.{' '}
          <KText variant="caption" color={colors.primary} onPress={() => { setRole('customer'); router.replace('/home'); }}>
            Switch to customer app
          </KText>
        </KText>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={s.nav}>
        {[
          ['Requests', House, true],
          ['My Jobs', ClipboardList, false],
          ['Earnings', Wallet, false],
          ['Profile', User, false],
        ].map(([label, Icon, on]) => {
          const I = Icon as typeof House;
          const c = on ? colors.primary : colors.textMuted;
          return (
            <Pressable key={label as string} style={{ flex: 1, alignItems: 'center', gap: 4 }} onPress={() => !on && soon(label as string)}>
              <I size={24} color={c} />
              <KText variant={on ? 'smallMedium' : 'small'} color={c}>{label as string}</KText>
            </Pressable>
          );
        })}
      </SafeAreaView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, paddingHorizontal: 20, paddingVertical: 12 },
  onlinePill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: radius.pill, paddingLeft: 12, paddingRight: 4, paddingVertical: 2 },
  stats: { flexDirection: 'row', backgroundColor: colors.primary, borderRadius: radius.lg, paddingVertical: 14 },
  current: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.primary, padding: 12 },
  card: { backgroundColor: colors.surface, borderRadius: 12, padding: 14, gap: 12, borderWidth: 1, borderColor: 'transparent' },
  timer: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.amberSoft, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 4 },
  bidBtn: { backgroundColor: colors.primary, borderRadius: radius.sm, paddingHorizontal: 14, paddingVertical: 8 },
  nav: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.surface, paddingTop: 10, paddingBottom: 8 },
});
