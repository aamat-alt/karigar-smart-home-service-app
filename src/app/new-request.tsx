// C-06 Post Service Request (UC-03, FR-11 – FR-21)
import { router, useLocalSearchParams } from 'expo-router';
import { Camera, MapPin, Mic, Sparkles } from 'lucide-react-native';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Button, Chip, Field, IconBox, KText, Screen, TopBar } from '@/components/k/ui';
import { colors, radius } from '@/constants/karigar';
import { CATEGORIES, DEFAULT_ADDRESS, getCategory, type CategoryId } from '@/data/mock';
import { formatRs } from '@/lib/ranking';
import { useAppStore } from '@/store/app-store';
import { notify } from '@/lib/dialog';

export default function NewRequest() {
  const params = useLocalSearchParams<{ category?: CategoryId }>();
  const { postRequest } = useAppStore();
  const [category, setCategory] = useState<CategoryId>(params.category ?? 'ac');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [touched, setTouched] = useState(false);

  const cat = getCategory(category);
  const amount = Number(budget.replace(/\D/g, ''));
  const [lo, hi] = cat.priceRange;
  const descError = description.trim().length < 10 ? 'Describe the problem in at least 10 characters' : undefined;
  const budgetError = !amount ? 'Enter your budget' : undefined;

  // FR-19: AI price suggestion (Phase I: category range; Phase II: ML model on past jobs)
  const fairness =
    !amount ? `Similar ${cat.label} jobs near you cost ${formatRs(lo)} – ${formatRs(hi)}.`
    : amount < lo ? 'Your budget is below the usual range, so you may get fewer bids.'
    : amount > hi ? 'Your budget is above the usual range. You could lower it.'
    : 'Your budget is fair for this kind of job.';

  const submit = () => {
    setTouched(true);
    if (descError || budgetError) return;
    postRequest({ category, description: description.trim(), budget: amount, address: DEFAULT_ADDRESS });
    router.replace('/bidding');
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen
        scroll
        footer={
          <>
            <Button label="Post request" onPress={submit} />
            <KText variant="caption" color={colors.textMuted} center>
              Sent to verified workers within 10 km · bids open for 5 minutes
            </KText>
          </>
        }>
        <TopBar title="New request" />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {CATEGORIES.map((c) => (
            <Chip key={c.id} label={c.label} selected={c.id === category} onPress={() => setCategory(c.id)} />
          ))}
        </ScrollView>

        <Field
          label="Describe the problem"
          placeholder="e.g. AC is running but not cooling"
          multiline
          maxLength={500}
          value={description}
          onChangeText={setDescription}
          error={touched ? descError : undefined}
        />
        <Pressable
          style={s.voice}
          onPress={() => notify('Voice input', 'Urdu / English speech-to-text (FR-13 – FR-15) is planned for Phase II.')}>
          <Mic size={16} color={colors.primary} />
          <KText variant="caption" color={colors.primaryDark}>Speak · اردو / EN</KText>
        </Pressable>

        <View style={{ gap: 6 }}>
          <KText variant="smallMedium">Photos (optional)</KText>
          <Pressable
            style={s.addPhoto}
            onPress={() => notify('Photos', 'Camera and gallery upload (FR-16) is planned for Phase II.')}>
            <Camera size={24} color={colors.primary} />
          </Pressable>
        </View>

        <View style={{ gap: 6 }}>
          <KText variant="smallMedium">Service location</KText>
          <View style={s.location}>
            <IconBox size={44}><MapPin size={22} color={colors.primary} /></IconBox>
            <View style={{ flex: 1 }}>
              <KText variant="bodyMedium">{DEFAULT_ADDRESS.split(', ').slice(0, 3).join(', ')}</KText>
              <KText variant="small" color={colors.textMuted}>Lahore · from your GPS</KText>
            </View>
          </View>
        </View>

        <Field
          label="Your budget"
          prefix="Rs"
          placeholder={String(lo)}
          keyboardType="number-pad"
          value={budget}
          onChangeText={(t) => setBudget(t.replace(/\D/g, ''))}
          error={touched ? budgetError : undefined}
        />

        <View style={s.ai}>
          <Sparkles size={20} color={colors.primary} />
          <View style={{ flex: 1, gap: 2 }}>
            <KText variant="smallMedium" color={colors.primaryDark}>
              AI suggested range: {formatRs(lo)} – {formatRs(hi)}
            </KText>
            <KText variant="caption" color={colors.primaryDark}>{fairness}</KText>
          </View>
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  voice: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6, marginTop: -8 },
  addPhoto: { width: 68, height: 68, borderRadius: radius.md, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  location: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 10 },
  ai: { flexDirection: 'row', gap: 10, backgroundColor: colors.primarySoft, borderRadius: radius.md, padding: 12 },
});
