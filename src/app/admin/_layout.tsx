// Admin portal shell: sidebar + header around every admin page (web, desktop layout).
import { Redirect, router, Slot, usePathname } from 'expo-router';
import {
  Bell,
  ChartColumn,
  Flag,
  House,
  IdCard,
  LogOut,
  Search,
  Smartphone,
  TriangleAlert,
  Users,
  type LucideIcon,
} from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { KText } from '@/components/k/ui';
import { colors, radius } from '@/constants/karigar';
import { AdminStoreProvider, useAdmin } from '@/store/admin-store';

export default function AdminLayout() {
  return (
    <AdminStoreProvider>
      <Shell />
    </AdminStoreProvider>
  );
}

type Nav = { href: string; label: string; Icon: LucideIcon; badge?: number };

function Shell() {
  const path = usePathname();
  const { loggedIn, verifications, fraud, sos, disputes, logout } = useAdmin();
  const { width } = useWindowDimensions();

  if (path === '/admin/login') return <Slot />;
  if (!loggedIn) return <Redirect href="/admin/login" />;

  const nav: Nav[] = [
    { href: '/admin', label: 'Overview', Icon: House },
    { href: '/admin/verifications', label: 'Verifications', Icon: IdCard, badge: verifications.filter((v) => v.status === 'Pending').length },
    { href: '/admin/workers', label: 'Workers', Icon: Users },
    { href: '/admin/alerts', label: 'Alerts', Icon: TriangleAlert, badge: fraud.filter((f) => f.status === 'Open').length + sos.filter((s) => s.status === 'Active').length },
    { href: '/admin/disputes', label: 'Disputes', Icon: Flag, badge: disputes.filter((d) => d.status !== 'Resolved').length },
    { href: '/admin/reports', label: 'Reports', Icon: ChartColumn },
  ];
  const current = nav.find((n) => n.href === path) ?? nav[0];
  const wide = width >= 960;
  const signOut = () => {
    logout();
    router.replace('/admin/login');
  };

  const navItems = nav.map(({ href, label, Icon, badge }) => {
    const on = href === current.href;
    return (
      <Pressable
        key={href}
        accessibilityRole="link"
        onPress={() => router.push(href as never)}
        style={(state) => [s.navItem, on && s.navOn, !on && (state as { hovered?: boolean }).hovered && { backgroundColor: colors.bg }]}>
        <Icon size={20} color={on ? colors.primary : colors.textMuted} />
        <KText variant={on ? 'bodyMedium' : 'body'} color={on ? colors.primaryDark : colors.text} style={wide ? { flex: 1 } : undefined}>
          {label}
        </KText>
        {badge ? (
          <View style={[s.badge, on && { backgroundColor: colors.primary }]}>
            <KText variant="caption" color={on ? colors.surface : colors.textMuted}>{badge}</KText>
          </View>
        ) : null}
      </Pressable>
    );
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg, flexDirection: wide ? 'row' : 'column' }}>
      {wide ? (
        <View style={s.sidebar}>
          <View style={s.brand}>
            <View style={s.logo}><KText variant="title" color={colors.surface}>K</KText></View>
            <View>
              <KText variant="title">Karigar</KText>
              <KText variant="caption" color={colors.textMuted}>Admin Portal</KText>
            </View>
          </View>
          <View style={{ gap: 4 }}>{navItems}</View>
          <View style={{ flex: 1 }} />
          <Pressable style={s.navItem} onPress={() => router.push('/')}>
            <Smartphone size={20} color={colors.textMuted} />
            <KText style={{ flex: 1 }}>Open mobile app</KText>
          </Pressable>
          <View style={s.me}>
            <View style={s.avatar}><KText variant="smallMedium" color={colors.primaryDark}>SA</KText></View>
            <View style={{ flex: 1 }}>
              <KText variant="smallMedium">Sana Ahmed</KText>
              <KText variant="caption" color={colors.textMuted}>Super admin</KText>
            </View>
            <Pressable accessibilityLabel="Log out" onPress={signOut} hitSlop={8}>
              <LogOut size={18} color={colors.textMuted} />
            </Pressable>
          </View>
        </View>
      ) : (
        <ScrollView horizontal style={s.topNav} contentContainerStyle={{ gap: 4, padding: 8 }}>
          {navItems}
          <Pressable style={s.navItem} onPress={signOut}>
            <LogOut size={20} color={colors.textMuted} />
            <KText>Log out</KText>
          </Pressable>
        </ScrollView>
      )}

      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={s.header}>
          <KText variant="h1" style={{ flex: 1 }}>{current.label}</KText>
          {wide && (
            <View style={s.search}>
              <Search size={18} color={colors.textMuted} />
              <KText variant="small" color={colors.textMuted}>Search workers, jobs, CNIC…</KText>
            </View>
          )}
          <View>
            <Bell size={22} color={colors.text} />
            <View style={s.dot} />
          </View>
          <View style={s.chip}><KText variant="smallMedium">Lahore · Today</KText></View>
        </View>
        <ScrollView contentContainerStyle={{ padding: wide ? 32 : 16, gap: 20 }}>
          <Slot />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  sidebar: { width: 248, backgroundColor: colors.surface, borderRightWidth: 1, borderRightColor: colors.border, padding: 16, gap: 8 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 8, paddingBottom: 20, paddingTop: 8 },
  logo: { width: 34, height: 34, borderRadius: 9, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  navItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, paddingVertical: 10, borderRadius: radius.sm },
  navOn: { backgroundColor: colors.primarySoft },
  badge: { backgroundColor: colors.bg, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 2 },
  me: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: radius.md, backgroundColor: colors.bg },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  topNav: { flexGrow: 0, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  header: { height: 72, flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 32, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, width: 300, height: 40, borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 12 },
  dot: { position: 'absolute', right: -2, top: -2, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.danger },
  chip: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 8 },
});
