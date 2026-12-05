// Cross-platform dialogs. React Native's Alert does nothing on web,
// so on web we fall back to the browser's own confirm/alert boxes.
import { Alert, Platform } from 'react-native';

export function notify(title: string, message?: string, onClose?: () => void) {
  if (Platform.OS === 'web') {
    window.alert(message ? `${title}\n\n${message}` : title);
    onClose?.();
    return;
  }
  Alert.alert(title, message, [{ text: 'OK', onPress: onClose }]);
}

export function confirm(
  title: string,
  message: string,
  okLabel: string,
  onOk: () => void,
  opts: { cancelLabel?: string; destructive?: boolean } = {}
) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onOk();
    return;
  }
  Alert.alert(title, message, [
    { text: opts.cancelLabel ?? 'Cancel', style: 'cancel' },
    { text: okLabel, style: opts.destructive ? 'destructive' : 'default', onPress: onOk },
  ]);
}

export const soon = (what: string) => notify(what, 'This part is planned for FYP Phase II.');
