// C-03 Verify SMS code (FR-03). Phase I: any 6 digits work. Phase II: Firebase phone auth.
import { router, useLocalSearchParams } from 'expo-router';
import { Clock, ShieldCheck } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, Pressable, TextInput, View } from 'react-native';

import { Button, KText, Note, Screen, TopBar } from '@/components/k/ui';
import { colors, radius, type } from '@/constants/karigar';
import { formatTimer } from '@/lib/ranking';
import { useAppStore } from '@/store/app-store';

const LENGTH = 6;

export default function Verify() {
  const { phone } = useLocalSearchParams<{ phone?: string }>();
  const { role } = useAppStore();
  const [code, setCode] = useState('');
  const [left, setLeft] = useState(60);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  const verify = (value = code) => {
    if (value.length !== LENGTH) return setError('Enter all 6 digits');
    Keyboard.dismiss();
    if (value === '000000') return setError('Invalid or expired code.');
    setLoading(true);
    setTimeout(() => router.replace(role === 'worker' ? '/worker' : '/home'), 600);
  };

  return (
    <Screen
      footer={
        <>
          <Note icon={ShieldCheck} tone="muted" text="Never share this code with anyone, including a Karigar worker." />
          <Button label="Verify & continue" onPress={() => verify()} loading={loading} disabled={code.length !== LENGTH} />
        </>
      }>
      <TopBar />
      <View style={{ gap: 8 }}>
        <KText variant="h1">Enter verification code</KText>
        <KText color={colors.textMuted}>
          Sent to {phone ?? 'your number'}{'  '}
          <KText variant="bodyMedium" color={colors.primary} onPress={() => router.back()}>Change</KText>
        </KText>
      </View>

      {/* One hidden input drives the six boxes */}
      <Pressable onPress={() => input.current?.focus()} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {Array.from({ length: LENGTH }).map((_, i) => {
          const active = i === code.length;
          return (
            <View
              key={i}
              style={{
                width: 46,
                height: 56,
                borderRadius: radius.md,
                borderWidth: active ? 2 : 1,
                borderColor: error ? colors.danger : active ? colors.primary : colors.border,
                backgroundColor: code[i] ? colors.bg : colors.surface,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <KText variant="h1">{code[i] ?? ''}</KText>
            </View>
          );
        })}
      </Pressable>
      <TextInput
        ref={input}
        value={code}
        onChangeText={(t) => {
          setError(undefined);
          const v = t.replace(/\D/g, '').slice(0, LENGTH);
          setCode(v);
          if (v.length === LENGTH) verify(v); // no need to reach the button
        }}
        keyboardType="number-pad"
        autoFocus
        maxLength={LENGTH}
        style={[type.body, { position: 'absolute', opacity: 0, height: 1, width: 1 }]}
      />
      {error ? <KText variant="small" color={colors.danger}>{error}</KText> : null}

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Clock size={18} color={colors.textMuted} />
        {left > 0 ? (
          <KText variant="small" color={colors.textMuted}>Resend code in {formatTimer(left)}</KText>
        ) : (
          <KText variant="smallMedium" color={colors.primary} onPress={() => { setLeft(60); setCode(''); }}>
            Resend code
          </KText>
        )}
      </View>
      <KText variant="caption" color={colors.textMuted}>Demo build: any 6 digits work (000000 shows the error state).</KText>
    </Screen>
  );
}
