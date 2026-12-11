// A-01 Admin login
import { Redirect, router } from 'expo-router';
import { IdCard, Lock, MapPin, ShieldCheck, TriangleAlert, User } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Field, KText, Note } from '@/components/k/ui';
import { colors, font } from '@/constants/karigar';
import { useAdmin } from '@/store/admin-store';

export default function AdminLogin() {
  const { loggedIn, login, failedLogins } = useAdmin();
  const { width } = useWindowDimensions();
  const [email, setEmail] = useState('admin@karigar.pk');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();
  const locked = failedLogins >= 5;

  if (loggedIn) return <Redirect href="/admin" />;

  const submit = () => {
    const r = login(email, password);
    if (r === 'ok') return router.replace('/admin');
    setError(r === 'locked' ? 'Too many failed attempts. The account is locked for 15 minutes.' : `Wrong email or password. ${4 - failedLogins} attempt(s) left.`);
  };

  return (
    <SafeAreaView style={{ flex: 1, flexDirection: 'row', backgroundColor: colors.surface }}>
      {width >= 900 && (
        <View style={s.brand}>
          <View style={s.row}>
            <View style={s.logo}><KText variant="h2" color={colors.primary}>K</KText></View>
            <KText variant="h1" color={colors.surface}>Karigar</KText>
          </View>
          <View style={{ flex: 1 }} />
          <KText style={s.title}>Admin Portal</KText>
          <KText color={colors.primarySoft} style={{ maxWidth: 440 }}>
            Verify workers, review fraud and SOS alerts, resolve disputes and track demand across the city.
          </KText>
          <View style={{ gap: 14, marginTop: 16 }}>
            {([[IdCard, 'CNIC verification queue'], [TriangleAlert, 'AI fraud and SOS alerts'], [MapPin, 'City demand heatmap']] as const).map(([I, t]) => (
              <View key={t} style={s.row}>
                <View style={s.pointIcon}><I size={18} color={colors.surface} /></View>
                <KText variant="bodyMedium" color={colors.surface}>{t}</KText>
              </View>
            ))}
          </View>
          <View style={{ flex: 1 }} />
          <KText variant="caption" color={colors.primarySoft}>© Karigar · The University of Lahore FYP</KText>
        </View>
      )}
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <View style={{ width: '100%', maxWidth: 400, gap: 20 }}>
          <View style={{ gap: 6 }}>
            <KText variant="display">Sign in</KText>
            <KText color={colors.textMuted}>Use your admin account to continue.</KText>
          </View>
          <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" right={<User size={18} color={colors.textMuted} />} />
          <Field label="Password" value={password} onChangeText={(t) => { setPassword(t); setError(undefined); }} secureTextEntry placeholder="••••••••" onSubmitEditing={submit} error={error} right={<Lock size={18} color={colors.textMuted} />} />
          <Button label="Sign in" onPress={submit} disabled={locked} />
          <Note icon={ShieldCheck} tone="muted" text="Admin access only. The account locks for 15 minutes after 5 failed attempts." />
          <KText variant="caption" color={colors.textMuted} center>Demo: admin@karigar.pk with any password of 6+ characters.</KText>
        </View>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  brand: { width: 560, backgroundColor: colors.primary, padding: 64, gap: 16 },
  logo: { width: 44, height: 44, borderRadius: 11, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: font.bold, fontSize: 40, lineHeight: 48, color: colors.surface },
  pointIcon: { width: 36, height: 36, borderRadius: 8, backgroundColor: colors.primaryDark, alignItems: 'center', justifyContent: 'center' },
});
