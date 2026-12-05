// C-01 Welcome & Role (UC-01)
import { router } from 'expo-router';
import { Hammer, House, MapPin, ShieldCheck, Users } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button, CategoryIcon, KText, Screen } from '@/components/k/ui';
import { colors, radius, space } from '@/constants/karigar';
import { CATEGORIES } from '@/data/mock';
import { useAppStore } from '@/store/app-store';

export default function Welcome() {
  const { role, setRole } = useAppStore();

  const roles = [
    { id: 'customer' as const, title: 'Customer', sub: 'I need a job done', Icon: House },
    { id: 'worker' as const, title: 'Worker', sub: 'I offer services', Icon: Hammer },
  ];

  return (
    <Screen
      scroll
      footer={
        <>
          <Button label="Continue" onPress={() => router.push('/register')} />
          <KText variant="small" color={colors.textMuted} center>
            Already have an account?{' '}
            <KText variant="smallMedium" color={colors.primary} onPress={() => router.push('/register')}>
              Log in
            </KText>
          </KText>
        </>
      }>
      <View style={s.header}>
        <View style={s.brand}>
          <View style={s.logo}>
            <KText variant="h2" color={colors.surface}>K</KText>
          </View>
          <KText variant="h1">Karigar</KText>
        </View>
      </View>

      <View style={s.strip}>
        {CATEGORIES.map((c) => (
          <View key={c.id} style={s.stripTile}>
            <CategoryIcon id={c.id} color={colors.primary} size={26} />
          </View>
        ))}
      </View>

      <View style={{ gap: 10 }}>
        <KText variant="display">Trusted home services, priced by fair bidding.</KText>
        <KText color={colors.textMuted}>
          Post your job, receive bids from CNIC-verified workers nearby, and track them to your door.
        </KText>
      </View>

      <View style={{ gap: 14 }}>
        {[
          [ShieldCheck, 'CNIC-verified workers only'],
          [MapPin, 'Live tracking and OTP door check'],
          [Users, 'SOS and one-tap family sharing'],
        ].map(([Icon, t]) => {
          const I = Icon as typeof ShieldCheck;
          return (
            <View key={t as string} style={s.row}>
              <I size={22} color={colors.primary} />
              <KText variant="bodyMedium">{t as string}</KText>
            </View>
          );
        })}
      </View>

      <View style={{ gap: 10 }}>
        <KText variant="smallMedium" color={colors.textMuted}>Continue as</KText>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {roles.map(({ id, title, sub, Icon }) => {
            const on = role === id;
            return (
              <Pressable
                key={id}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => setRole(id)}
                style={[
                  s.role,
                  on
                    ? { borderColor: colors.primary, borderWidth: 2, backgroundColor: colors.primarySoft }
                    : { borderColor: colors.border, borderWidth: 1 },
                ]}>
                <Icon size={22} color={on ? colors.primary : colors.text} />
                <KText variant="title">{title}</KText>
                <KText variant="small" color={colors.textMuted}>{sub}</KText>
              </Pressable>
            );
          })}
        </View>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: space.md },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 38, height: 38, borderRadius: 10, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  strip: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: colors.primarySoft, borderRadius: 16, padding: 20 },
  stripTile: { width: 52, height: 52, borderRadius: 12, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  role: { flex: 1, borderRadius: radius.md + 2, padding: 14, gap: 6, backgroundColor: colors.surface },
});
