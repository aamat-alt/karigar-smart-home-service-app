import {
  FiraSans_400Regular,
  FiraSans_500Medium,
  FiraSans_600SemiBold,
  FiraSans_700Bold,
  useFonts,
} from '@expo-google-fonts/fira-sans';
import { Stack, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

import { colors } from '@/constants/karigar';
import { AppStoreProvider } from '@/store/app-store';

SplashScreen.preventAutoHideAsync();

// On a laptop browser, show the app inside an iPhone-sized frame (390 × 844 points) so it looks
// and records exactly like the phone app. The whole phone is scaled down to fit short windows,
// so the layout inside never changes. On a real phone (or a narrow window) it fills the screen.
const SCREEN_W = 390;
const SCREEN_H = 844;
const BEZEL = 10;

function PhoneFrame({ children }: { children: React.ReactNode }) {
  const { width, height } = useWindowDimensions();
  const path = usePathname();
  // The admin portal is a desktop web page, so it gets the full window.
  if (Platform.OS !== 'web' || width < 500 || path.startsWith('/admin')) return <>{children}</>;
  const frameW = SCREEN_W + BEZEL * 2;
  const frameH = SCREEN_H + BEZEL * 2;
  const scale = Math.min(1, (height - 32) / frameH, (width - 32) / frameW);
  return (
    <View style={s.page}>
      <View style={[s.frame, { width: frameW, height: frameH, transform: [{ scale }] }]}>
        <View style={s.screen}>{children}</View>
      </View>
    </View>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    FiraSans_400Regular,
    FiraSans_500Medium,
    FiraSans_600SemiBold,
    FiraSans_700Bold,
  });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <AppStoreProvider>
      <StatusBar style="dark" />
      <PhoneFrame>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.surface } }} />
      </PhoneFrame>
    </AppStoreProvider>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#E4E8EA', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  frame: {
    borderRadius: 52,
    padding: BEZEL,
    backgroundColor: '#1B1F23',
    shadowColor: '#1B1F23',
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
  },
  screen: { flex: 1, borderRadius: 42, overflow: 'hidden', backgroundColor: colors.surface },
});
