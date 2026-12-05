// C-02 Register / Login (UC-01, FR-01 – FR-03)
import { router } from 'expo-router';
import { Lock } from 'lucide-react-native';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, View } from 'react-native';

import { Button, Field, KText, Note, Screen, TopBar } from '@/components/k/ui';
import { colors, radius } from '@/constants/karigar';
import { useAppStore } from '@/store/app-store';

export default function Register() {
  const { role, setUser } = useAppStore();
  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [touched, setTouched] = useState(false);

  const digits = phone.replace(/\D/g, '');
  // Pakistani mobile numbers: 10 digits after +92, starting with 3 (e.g. 300 1234567)
  const phoneError = !/^3\d{9}$/.test(digits) ? 'Enter a valid mobile number, e.g. 300 1234567' : undefined;
  const nameError = mode === 'register' && name.trim().length < 3 ? 'Enter your full name' : undefined;
  const valid = !phoneError && !nameError;

  const submit = () => {
    setTouched(true);
    if (!valid) return;
    setUser({ name: name.trim() || 'Karigar user', phone: '+92 ' + digits, role });
    router.push({ pathname: '/verify', params: { phone: '+92 ' + digits.slice(0, 3) + ' ' + digits.slice(3) } });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen
        scroll
        footer={
          <>
            <Button label="Send verification code" onPress={submit} />
            <KText variant="caption" color={colors.textMuted} center>
              By continuing you agree to Karigar’s Terms and Privacy Policy.
            </KText>
          </>
        }>
        <TopBar />
        <View style={{ gap: 8 }}>
          <KText variant="h1">{mode === 'register' ? 'Create your account' : 'Welcome back'}</KText>
          <KText color={colors.textMuted}>We’ll send a one-time code by SMS to verify your mobile number.</KText>
        </View>

        <View style={{ flexDirection: 'row', backgroundColor: colors.bg, borderRadius: radius.md, padding: 4 }}>
          {(['register', 'login'] as const).map((m) => (
            <Pressable
              key={m}
              accessibilityRole="tab"
              accessibilityState={{ selected: mode === m }}
              onPress={() => setMode(m)}
              style={{ flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center', backgroundColor: mode === m ? colors.surface : 'transparent' }}>
              <KText variant="smallMedium" color={mode === m ? colors.text : colors.textMuted}>
                {m === 'register' ? 'Register' : 'Log in'}
              </KText>
            </Pressable>
          ))}
        </View>

        {mode === 'register' && (
          <Field label="Full name" placeholder="e.g. Ayesha Khan" value={name} onChangeText={setName} error={touched ? nameError : undefined} autoCapitalize="words" />
        )}
        <Field
          label="Mobile number"
          prefix="+92"
          placeholder="300 1234567"
          keyboardType="phone-pad"
          maxLength={12}
          value={phone}
          onChangeText={setPhone}
          error={touched ? phoneError : undefined}
        />
        <Note icon={Lock} text="Your number is shared only with the worker you hire, and only during an active job." />
      </Screen>
    </KeyboardAvoidingView>
  );
}
