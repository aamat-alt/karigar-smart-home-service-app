// C-09 Booking Confirmed & door OTP (FR-29, FR-34, FR-35)
import { router } from 'expo-router';
import { Check, IdCard, Lock, MessageCircle, Phone, Share2 } from 'lucide-react-native';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { Avatar, Button, IconBox, KText, Screen } from '@/components/k/ui';
import { colors, radius } from '@/constants/karigar';
import { formatRs } from '@/lib/ranking';
import { useAppStore } from '@/store/app-store';

const soon = (what: string) => Alert.alert(what, 'This part is planned for FYP Phase II.');

export default function Confirmed() {
  const { job } = useAppStore();

  if (!job) {
    return (
      <Screen>
        <KText variant="h1" style={{ marginTop: 40 }}>No booking yet</KText>
        <Button label="Go home" onPress={() => router.replace('/home')} />
      </Screen>
    );
  }
  const { bid, otp } = job;

  return (
    <Screen
      scroll
      footer={
        <>
          <Button label="Track worker" onPress={() => soon('Live tracking')} />
          <Button label="Back to home" kind="ghost" style={{ height: 40 }} onPress={() => router.replace('/home')} />
        </>
      }>
      <View style={{ alignItems: 'center', gap: 12, marginTop: 28 }}>
        <IconBox size={72} round bg={colors.successSoft}>
          <Check size={34} color={colors.success} />
        </IconBox>
        <KText variant="h1">Booking confirmed</KText>
        <KText color={colors.textMuted} center>
          {bid.worker.name} accepted at {formatRs(bid.price)} and will arrive in about {bid.etaMin} min.
        </KText>
      </View>

      <View style={s.otpCard}>
        <View style={s.row}>
          <Lock size={18} color={colors.primaryDark} />
          <KText variant="smallMedium" color={colors.primaryDark}>Your door code</KText>
        </View>
        <View style={[s.row, { gap: 10 }]}>
          {otp.split('').map((d, i) => (
            <View key={i} style={s.digit}>
              <KText variant="display">{d}</KText>
            </View>
          ))}
        </View>
        <KText variant="small" color={colors.primaryDark} center>
          Share this code only after the worker arrives. He must enter it to start the job.
        </KText>
      </View>

      <View style={s.workerCard}>
        <View style={[s.row, { gap: 12 }]}>
          <Avatar initials={bid.worker.initials} size={48} />
          <View style={{ flex: 1, gap: 4 }}>
            <View style={s.row}>
              <KText variant="title">{bid.worker.name}</KText>
              <View style={s.verified}>
                <IdCard size={14} color={colors.success} />
                <KText variant="caption" color={colors.success}>CNIC verified</KText>
              </View>
            </View>
            <KText variant="small" color={colors.textMuted}>
              {bid.worker.rating} ★ · {bid.worker.jobs} jobs
            </KText>
          </View>
        </View>
        <View style={[s.row, { justifyContent: 'space-around' }]}>
          {[
            ['Call', Phone],
            ['Chat', MessageCircle],
            ['Share', Share2],
          ].map(([l, Icon]) => {
            const I = Icon as typeof Phone;
            return (
              <Pressable key={l as string} style={{ alignItems: 'center', gap: 6 }} onPress={() => soon(l as string)}>
                <IconBox size={52} round><I size={22} color={colors.primary} /></IconBox>
                <KText variant="smallMedium">{l as string}</KText>
              </Pressable>
            );
          })}
        </View>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  otpCard: { backgroundColor: colors.primarySoft, borderRadius: radius.lg, padding: 18, gap: 12, alignItems: 'center' },
  digit: { width: 56, height: 64, borderRadius: radius.md, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  workerCard: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: 16, gap: 16 },
  verified: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.successSoft, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 2 },
});
