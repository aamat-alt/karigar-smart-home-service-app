// Karigar UI kit — React Native versions of the Figma components
// (Button, TopBar, Chip, Field, Avatar, Card, CategoryIcon).

import { router } from 'expo-router';
import {
  AirVent,
  ChevronLeft,
  Droplet,
  Hammer,
  PaintRoller,
  Plus,
  Zap,
  type LucideIcon,
} from 'lucide-react-native';
import React from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radius, space, type, type TextVariant } from '@/constants/karigar';
import type { CategoryId } from '@/data/mock';

/* ---------- Text ---------- */
type KTextProps = TextProps & { variant?: TextVariant; color?: string; center?: boolean };
export function KText({ variant = 'body', color = colors.text, center, style, ...rest }: KTextProps) {
  return (
    <Text
      {...rest}
      style={[type[variant], { color }, center && { textAlign: 'center' }, style as StyleProp<TextStyle>]}
    />
  );
}

/* ---------- Screen ---------- */
// Keeps the footer buttons above the keyboard (iPhone number pads have no "Done" key),
// and closes the keyboard when the user taps outside a field or scrolls.
export function Screen({
  children,
  scroll,
  bg = colors.surface,
  footer,
  padded = true,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  bg?: string;
  footer?: React.ReactNode;
  padded?: boolean;
}) {
  const pad = padded ? { paddingHorizontal: space.xl } : null;
  const body = scroll ? (
    <ScrollView
      contentContainerStyle={[{ paddingBottom: space.xl, gap: space.lg }, pad]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag">
      {children}
    </ScrollView>
  ) : (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={[{ flex: 1, gap: space.lg }, pad]}>{children}</View>
    </TouchableWithoutFeedback>
  );
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={{ flex: 1 }}>{body}</View>
        {footer ? <View style={[styles.footer, pad]}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/* ---------- TopBar ---------- */
export function TopBar({ title = '', onBack }: { title?: string; onBack?: () => void }) {
  return (
    <View style={styles.topBar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        hitSlop={8}
        style={styles.iconBtn}
        onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))}>
        <ChevronLeft size={24} color={colors.text} />
      </Pressable>
      <KText variant="title" style={{ flex: 1 }} numberOfLines={1}>
        {title}
      </KText>
      <View style={{ width: 44 }} />
    </View>
  );
}

/* ---------- Button ---------- */
type ButtonType = 'primary' | 'outline' | 'danger' | 'soft' | 'ghost';
const BTN: Record<ButtonType, { bg: string; fg: string; border?: string }> = {
  primary: { bg: colors.primary, fg: colors.surface },
  outline: { bg: colors.surface, fg: colors.primary, border: colors.border },
  danger: { bg: colors.danger, fg: colors.surface },
  soft: { bg: colors.primarySoft, fg: colors.primaryDark },
  ghost: { bg: 'transparent', fg: colors.textMuted },
};
export function Button({
  label,
  onPress,
  kind = 'primary',
  disabled,
  loading,
  small,
  style,
}: {
  label: string;
  onPress?: () => void;
  kind?: ButtonType;
  disabled?: boolean;
  loading?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const c = BTN[kind];
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        small && { height: 44 },
        { backgroundColor: c.bg, borderColor: c.border ?? c.bg, borderWidth: c.border ? 1 : 0 },
        (disabled || loading) && { opacity: 0.45 },
        pressed && { opacity: 0.85 },
        style,
      ]}>
      {loading ? <ActivityIndicator color={c.fg} /> : <KText variant="button" color={c.fg}>{label}</KText>}
    </Pressable>
  );
}

/* ---------- Chip ---------- */
export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.chip,
        selected
          ? { backgroundColor: colors.primary, borderColor: colors.primary }
          : { backgroundColor: colors.surface, borderColor: colors.border },
      ]}>
      <KText variant="smallMedium" color={selected ? colors.surface : colors.text}>
        {label}
      </KText>
    </Pressable>
  );
}

/* ---------- Field ---------- */
export function Field({
  label,
  error,
  prefix,
  right,
  style,
  ...input
}: TextInputProps & { label: string; error?: string; prefix?: string; right?: React.ReactNode }) {
  return (
    <View style={{ gap: 6 }}>
      <KText variant="smallMedium">{label}</KText>
      <View
        style={[
          styles.input,
          input.multiline && { height: undefined, minHeight: 100, alignItems: 'flex-start', paddingVertical: 12 },
          error ? { borderColor: colors.danger } : null,
        ]}>
        {prefix ? <KText color={colors.textMuted}>{prefix}</KText> : null}
        <TextInput
          placeholderTextColor={colors.textMuted}
          style={[type.body, { flex: 1, color: colors.text, padding: 0 }, input.multiline && { textAlignVertical: 'top' }, style]}
          {...input}
        />
        {right}
      </View>
      {error ? <KText variant="small" color={colors.danger}>{error}</KText> : null}
    </View>
  );
}

/* ---------- Avatar ---------- */
export function Avatar({ initials, size = 44 }: { initials: string; size?: number }) {
  return (
    <View style={[styles.center, { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.primarySoft }]}>
      <KText variant={size > 48 ? 'h2' : 'title'} color={colors.primaryDark}>
        {initials}
      </KText>
    </View>
  );
}

/* ---------- Card / Pill / Note ---------- */
export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Pill({ label, fg, bg }: { label: string; fg: string; bg: string }) {
  return (
    <View style={{ backgroundColor: bg, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 }}>
      <KText variant="caption" color={fg}>{label}</KText>
    </View>
  );
}

export function Note({ icon: Icon, text, tone = 'primary' }: { icon: LucideIcon; text: string; tone?: 'primary' | 'muted' | 'amber' }) {
  const t = {
    primary: [colors.primarySoft, colors.primaryDark, colors.primary],
    muted: [colors.bg, colors.textMuted, colors.textMuted],
    amber: [colors.amberSoft, colors.amber, colors.amber],
  }[tone];
  return (
    <View style={[styles.note, { backgroundColor: t[0] }]}>
      <Icon size={18} color={t[2]} />
      <KText variant="small" color={t[1]} style={{ flex: 1 }}>{text}</KText>
    </View>
  );
}

/* ---------- Category icon ---------- */
const CATEGORY_ICONS: Record<CategoryId | 'new', LucideIcon> = {
  electrician: Zap,
  plumber: Droplet,
  ac: AirVent,
  carpenter: Hammer,
  painter: PaintRoller,
  new: Plus,
};
export function CategoryIcon({ id, size = 24, color = colors.text }: { id: CategoryId | 'new'; size?: number; color?: string }) {
  const Icon = CATEGORY_ICONS[id];
  return <Icon size={size} color={color} strokeWidth={1.8} />;
}

export function IconBox({ children, size = 44, bg = colors.primarySoft, round }: { children: React.ReactNode; size?: number; bg?: string; round?: boolean }) {
  return (
    <View style={[styles.center, { width: size, height: size, borderRadius: round ? size / 2 : radius.sm, backgroundColor: bg }]}>
      {children}
    </View>
  );
}

export const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  footer: { paddingTop: space.md, paddingBottom: space.lg, gap: space.md, backgroundColor: 'transparent' },
  topBar: { height: 56, flexDirection: 'row', alignItems: 'center', gap: 4, marginHorizontal: -space.lg },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  btn: { height: 52, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1 },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
  },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: space.lg, gap: space.md },
  note: { flexDirection: 'row', gap: 10, borderRadius: radius.md, padding: 14, alignItems: 'flex-start' },
});
