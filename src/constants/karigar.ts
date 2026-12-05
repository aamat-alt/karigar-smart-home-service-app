// Karigar design tokens — same values as the Figma file (colour variables + text styles).

export const colors = {
  primary: '#1F6F7E',
  primaryDark: '#165663',
  primarySoft: '#E6F1F3',
  text: '#1B1F23',
  textMuted: '#5F686E',
  border: '#E3E6E9',
  surface: '#FFFFFF',
  bg: '#F4F5F7',
  danger: '#C62828',
  dangerSoft: '#FDECEC',
  success: '#2E7D32',
  successSoft: '#EAF4EA',
  amber: '#8A5A00',
  amberSoft: '#FFF4DB',
} as const;

export const font = {
  regular: 'FiraSans_400Regular',
  medium: 'FiraSans_500Medium',
  semibold: 'FiraSans_600SemiBold',
  bold: 'FiraSans_700Bold',
} as const;

// Text styles from Figma: Karigar/Display, H1, H2, Title, Body, Small, Caption, Button
export const type = {
  display: { fontFamily: font.semibold, fontSize: 26, lineHeight: 32 },
  h1: { fontFamily: font.semibold, fontSize: 22, lineHeight: 28 },
  h2: { fontFamily: font.semibold, fontSize: 18, lineHeight: 24 },
  title: { fontFamily: font.semibold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: font.regular, fontSize: 15, lineHeight: 22 },
  bodyMedium: { fontFamily: font.medium, fontSize: 15, lineHeight: 22 },
  small: { fontFamily: font.regular, fontSize: 13, lineHeight: 18 },
  smallMedium: { fontFamily: font.medium, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: font.medium, fontSize: 12, lineHeight: 16 },
  button: { fontFamily: font.semibold, fontSize: 16, lineHeight: 20 },
} as const;

export type TextVariant = keyof typeof type;

export const radius = { sm: 8, md: 10, lg: 14, pill: 999 } as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
