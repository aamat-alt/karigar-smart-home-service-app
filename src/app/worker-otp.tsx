// W-09 Enter door OTP (FR-36, NFR-15: locks after 3 wrong attempts)
import { router } from 'expo-router';
import { AlertTriangle, Delete, Lock } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button, IconBox, KText, Screen, TopBar } from '@/components/k/ui';
import { colors, radius } from '@/constants/karigar';
import { useAppStore } from '@/store/app-store';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

export default function WorkerOtp() {
  const { workerJob, submitOtp, user } = useAppStore();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();

  if (!workerJob) {
    return (
      <Screen>
        <TopBar title="Verify at the door" />
        <KText color={colors.textMuted}>No active job.</KText>
        <Button label="Back to requests" onPress={() => router.replace('/worker')} />
      </Screen>
    );
  }

  const locked = workerJob.otpAttempts >= 3;
  const customer = user?.role === 'customer' && user.name ? user.name : 'the customer';

  const press = (k: string) => {
    setError(undefined);
    if (k === 'del') return setCode((c) => c.slice(0, -1));
    if (k && code.length < 4) setCode((c) => c + k);
  };

  const start = () => {
    const r = submitOtp(code);
    if (r === 'ok') return router.replace('/worker-job');
    setCode('');
    setError(r === 'locked' ? undefined : `Incorrect code. ${2 - workerJob.otpAttempts} attempt(s) left.`);
  };

  if (locked) {
    return (
      <Screen footer={<Button label="Back to requests" kind="outline" onPress={() => router.replace('/worker')} />}>
        <TopBar title="Verify at the door" />
        <View style={{ alignItems: 'center', gap: 12, marginTop: 24 }}>
          <IconBox size={72} round bg={colors.dangerSoft}>
            <AlertTriangle size={32} color={colors.danger} />
          </IconBox>
          <KText variant="h1">Door code locked</KText>
          <KText color={colors.textMuted} center>
            The code was entered wrong 3 times. The customer has been alerted and a safety flag was sent to the Karigar admin.
          </KText>
        </View>
      </Screen>
    );
  }

  return (
    <Screen footer={<Button label="Start job" onPress={start} disabled={code.length !== 4} />}>
      <TopBar title="Verify at the door" />
      <View style={{ alignItems: 'center', gap: 10 }}>
        <IconBox size={64} round><Lock size={28} color={colors.primary} /></IconBox>
        <KText variant="h1">Enter the door code</KText>
        <KText color={colors.textMuted} center>Ask {customer} for the 4-digit code shown in their app.</KText>
      </View>

      <View style={[s.row, { justifyContent: 'center', gap: 12 }]}>
        {[0, 1, 2, 3].map((i) => {
          const active = i === code.length;
          return (
            <View key={i} style={[s.box, { borderColor: error ? colors.danger : active ? colors.primary : colors.border, borderWidth: active ? 2 : 1, backgroundColor: code[i] ? colors.bg : colors.surface }]}>
              <KText variant="display">{code[i] ?? ''}</KText>
            </View>
          );
        })}
      </View>
      {error ? <KText variant="small" color={colors.danger} center>{error}</KText> : (
        <KText variant="small" color={colors.textMuted} center>3 attempts allowed before the code locks</KText>
      )}

      <View style={{ flex: 1 }} />
      <View style={s.pad}>
        {KEYS.map((k, i) => (
          <Pressable
            key={i}
            disabled={!k}
            accessibilityLabel={k === 'del' ? 'Delete' : k}
            onPress={() => press(k)}
            style={({ pressed }) => [s.key, !k && { backgroundColor: 'transparent' }, pressed && { backgroundColor: colors.border }]}>
            {k === 'del' ? <Delete size={22} color={colors.text} /> : <KText variant="h2">{k}</KText>}
          </Pressable>
        ))}
      </View>
      <KText variant="caption" color={colors.textMuted} center>
        Demo build: the customer’s code is {workerJob.otp}
      </KText>
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  box: { width: 60, height: 68, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  pad: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  key: { width: '31.5%', flexGrow: 1, height: 52, borderRadius: radius.md, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
});
