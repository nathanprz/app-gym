import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

let ready = false;

async function setup() {
  if (ready || Platform.OS === 'web') return;
  ready = true;
  // En primer plano ya vibramos nosotros: no mostramos aviso duplicado.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: false, shouldShowList: false, shouldPlaySound: false, shouldSetBadge: false }),
  });
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('descanso', {
      name: 'Fin del descanso',
      // eslint-disable-next-line import/namespace
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 400, 150, 400],
    });
  }
}

/** Pide permiso para avisar cuando termina el descanso (solo una vez; si lo niegas, la app sigue funcionando). */
export async function askRestPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    await setup();
    const cur = await Notifications.getPermissionsAsync();
    if (cur.granted) return true;
    if (!cur.canAskAgain) return false;
    return (await Notifications.requestPermissionsAsync()).granted;
  } catch {
    return false;
  }
}

/** Programa el aviso para dentro de `seconds` segundos. Devuelve su identificador (o null). */
export async function scheduleRestAlert(seconds: number, nextText: string): Promise<string | null> {
  if (Platform.OS === 'web' || seconds < 3) return null;
  try {
    await setup();
    if (!(await Notifications.getPermissionsAsync()).granted) return null;
    return await Notifications.scheduleNotificationAsync({
      content: { title: 'Descanso terminado', body: nextText, sound: true },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds, channelId: 'descanso' },
    });
  } catch {
    return null;
  }
}

export async function cancelRestAlert(id: string | null) {
  if (!id || Platform.OS === 'web') return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {
    /* nada */
  }
}
