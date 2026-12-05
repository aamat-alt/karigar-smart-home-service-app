// C-01 Welcome & Role (UC-01)
import { router } from 'expo-router';
import { ShieldCheck } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button, CategoryIcon, KText, Screen } from '@/components/k/ui';
import { colors, font, radius } from '@/constants/karigar';
import { CATEGORIES } from '@/data/mock';
import { useAppStore } from '@/store/app-store';

export default function Welcome() {
  const { role, setRole } = useAppStore();

  return (
    <Screen
      footer={
        <>
          <View style={s.trust}>
            <ShieldCheck size={14} color={colors.textMuted} />
            <KText variant="caption" color={colors.textMuted}>CNIC-verified · OTP door check · SOS</KText>
          </View>
          <Button label="Continue" onPress={() => router.push('/register')} />
          <KText variant="small" color={colors.textMuted} center>
            Already have an account?{' '}
            <KText variant="smallMedium" color={colors.primary} onPress={() => router.push('/register')}>
              Log in
            </KText>
          </KText>
        </>
      }>
      <View style={s.brand}>
        <View style={s.logo}>
          <KText variant="title" color={colors.surface}>K</KText>
        </View>
        <KText variant="h2">Karigar</KText>
      </View>

      <View style={s.hero}>
        <KText style={s.punch}>
          Skilled hands.{'\n'}
          <KText style={[s.punch, { color: colors.primary }]}>Fair prices.</KText>
        </KText>
        <KText color={colors.textMuted}>Verified workers near you bid for your job.</KText>
        <View style={s.icons}>
          {CATEGORIES.map((c) => (
            <View key={c.id} style={s.icon}>
              <CategoryIcon id={c.id} size={20} color={colors.primary} />
            </View>
          ))}
        </View>
      </View>

      <View style={s.switch} accessibilityRole="radiogroup">
        {(['customer', 'worker'] as const).map((r) => {
          const on = role === r;
          return (
            <Pressable
              key={r}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              onPress={() => setRole(r)}
              style={[s.option, on && s.optionOn]}>
              <KText variant="bodyMedium" color={on ? colors.text : colors.textMuted}>
                {r === 'customer' ? 'I need a service' : 'I’m a worker'}
              </KText>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 12 },
  logo: { width: 32, height: 32, borderRadius: 9, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  hero: { flex: 1, justifyContent: 'center', gap: 14 },
  punch: { fontFamily: font.bold, fontSize: 40, lineHeight: 46, letterSpacing: -0.8, color: colors.text },
  icons: { flexDirection: 'row', gap: 10, marginTop: 14 },
  icon: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  switch: { flexDirection: 'row', backgroundColor: colors.bg, borderRadius: radius.md + 2, padding: 4 },
  option: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: radius.md },
  optionOn: { backgroundColor: colors.surface, shadowColor: '#1B1F23', shadowOpacity: 0.08, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  trust: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
});
