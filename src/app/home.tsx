// C-04 Home (customer)
import { router } from 'expo-router';
import { Bell, ClipboardList, House, MapPin, Mic, Search, Sparkles, Trophy, User } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CategoryIcon, IconBox, KText, Pill } from '@/components/k/ui';
import { colors, radius, space } from '@/constants/karigar';
import { CATEGORIES, DEFAULT_ADDRESS, getCategory, type CategoryId } from '@/data/mock';
import { formatRs } from '@/lib/ranking';
import { useAppStore } from '@/store/app-store';
import { soon } from '@/lib/dialog';


export default function Home() {
  const { request, job, setRole } = useAppStore();
  const tiles: { id: CategoryId | 'new'; label: string }[] = [
    ...CATEGORIES.map((c) => ({ id: c.id, label: c.label })),
    { id: 'new', label: 'Post a Request' },
  ];

  const openRequest = (category?: CategoryId) =>
    router.push(category ? { pathname: '/new-request', params: { category } } : '/new-request');

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.surface }} edges={['top']}>
      <ScrollView>
        {/* Location bar */}
        <View style={s.locBar}>
          <View style={s.row}>
            <MapPin size={22} color={colors.text} />
            <KText variant="title" style={{ textDecorationLine: 'underline' }}>
              {DEFAULT_ADDRESS.split(', ').slice(2).join(', ')}
            </KText>
          </View>
          <Pressable accessibilityLabel="Notifications" hitSlop={8} onPress={() => soon('Notifications')}>
            <Bell size={24} color={colors.text} />
            <View style={s.dot} />
          </Pressable>
        </View>

        {/* Search */}
        <View style={{ paddingHorizontal: 20, paddingBottom: 16 }}>
          <Pressable style={s.search} onPress={() => openRequest()}>
            <Search size={22} color={colors.textMuted} />
            <KText color={colors.textMuted} style={{ flex: 1 }}>Search for services</KText>
            <Mic size={22} color={colors.primary} />
          </Pressable>
        </View>
        <View style={s.band} />

        {/* AI banner */}
        <View style={{ padding: 20 }}>
          <View style={s.banner}>
            <View style={{ flex: 1, gap: 6 }}>
              <KText variant="caption" color={colors.primarySoft}>AI ASSISTANT</KText>
              <KText variant="h2" color={colors.surface}>Not sure who to call?</KText>
              <KText variant="small" color={colors.primarySoft}>
                Describe it in Urdu or English and get the right service and a fair price.
              </KText>
              <Pressable style={s.bannerBtn} onPress={() => soon('Karigar AI assistant')}>
                <KText variant="smallMedium" color={colors.primaryDark}>Ask Karigar AI</KText>
              </Pressable>
            </View>
            <IconBox size={84} round bg={colors.primaryDark}>
              <Sparkles size={40} color={colors.surface} />
            </IconBox>
          </View>
        </View>
        <View style={s.band} />

        {/* Service grid */}
        <View style={s.grid}>
          {tiles.map((t) => (
            <Pressable
              key={t.id}
              accessibilityRole="button"
              style={({ pressed }) => [s.tile, pressed && { backgroundColor: colors.bg }]}
              onPress={() => openRequest(t.id === 'new' ? undefined : t.id)}>
              <CategoryIcon id={t.id} size={32} />
              <KText variant="smallMedium" center>{t.label}</KText>
            </Pressable>
          ))}
        </View>
        <View style={s.band} />

        {/* Active request / job */}
        <View style={{ padding: 20, gap: 10 }}>
          <KText variant="title">{job ? 'Your booking' : 'Your active request'}</KText>
          {job ? (
            <Pressable style={s.active} onPress={() => router.push('/confirmed')}>
              <IconBox><CategoryIcon id={job.request.category} color={colors.primary} /></IconBox>
              <View style={{ flex: 1 }}>
                <KText variant="bodyMedium">{job.bid.worker.name} · {formatRs(job.bid.price)}</KText>
                <KText variant="small" color={colors.textMuted}>Door code {job.otp} · arriving in {job.bid.etaMin} min</KText>
              </View>
              <Pill label="Booked" fg={colors.success} bg={colors.successSoft} />
            </Pressable>
          ) : request ? (
            <Pressable style={s.active} onPress={() => router.push('/bidding')}>
              <IconBox><CategoryIcon id={request.category} color={colors.primary} /></IconBox>
              <View style={{ flex: 1 }}>
                <KText variant="bodyMedium" numberOfLines={1}>{request.description}</KText>
                <KText variant="small" color={colors.textMuted}>{getCategory(request.category).label} · bidding open</KText>
              </View>
              <Pill label="Live" fg={colors.success} bg={colors.successSoft} />
            </Pressable>
          ) : (
            <KText variant="small" color={colors.textMuted}>No active request. Tap a service above to post one.</KText>
          )}
          <KText variant="caption" color={colors.textMuted}>
            Demo: see this request from a worker’s side.{' '}
            <KText variant="caption" color={colors.primary} onPress={() => { setRole('worker'); router.push('/worker'); }}>
              Switch to worker app
            </KText>
          </KText>
        </View>
      </ScrollView>

      {/* Bottom nav (Home is the only working tab in Phase I) */}
      <SafeAreaView edges={['bottom']} style={s.nav}>
        {[
          ['Home', House, true],
          ['Bookings', ClipboardList, false],
          ['Rewards', Trophy, false],
          ['Profile', User, false],
        ].map(([label, Icon, on]) => {
          const I = Icon as typeof House;
          const c = on ? colors.primary : colors.textMuted;
          return (
            <Pressable key={label as string} style={s.navItem} onPress={() => !on && soon(label as string)}>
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
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  locBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12 },
  dot: { position: 'absolute', right: 0, top: 0, width: 9, height: 9, borderRadius: 5, backgroundColor: colors.danger, borderWidth: 2, borderColor: colors.surface },
  search: { height: 50, borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 10 },
  band: { height: 8, backgroundColor: colors.bg },
  banner: { backgroundColor: colors.primary, borderRadius: 12, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 12 },
  bannerBtn: { alignSelf: 'flex-start', backgroundColor: colors.surface, borderRadius: radius.sm, paddingHorizontal: 14, paddingVertical: 8, marginTop: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 1, backgroundColor: colors.border },
  tile: { width: '33%', flexGrow: 1, height: 108, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 8 },
  active: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 12 },
  nav: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.surface, paddingTop: 10, paddingBottom: space.sm },
  navItem: { flex: 1, alignItems: 'center', gap: 4 },
});
