import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { UserSettings } from '../types';
import { DAYS_OF_WEEK } from '../constants/assessment';

if (Platform.OS !== 'web') {
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
  } catch {
    // Ignore unsupported environments
  }
}

export const notificationService = {
  async requestPermission(): Promise<boolean> {
    if (Platform.OS === 'web') return false;
    try {
      const existing = await Notifications.getPermissionsAsync();
      if (existing.status === 'granted') return true;
      const result = await Notifications.requestPermissionsAsync();
      return result.status === 'granted';
    } catch {
      return false;
    }
  },

  async syncSchedules(settings: UserSettings): Promise<{ scheduled: number; supported: boolean }> {
    if (Platform.OS === 'web') {
      return { scheduled: 0, supported: false };
    }
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      if (!settings.notificationsEnabled) return { scheduled: 0, supported: true };

      const granted = await this.requestPermission();
      if (!granted) return { scheduled: 0, supported: true };

      const [hourRaw, minuteRaw] = settings.reminderTime.split(':').map(Number);
      const hour = Number.isFinite(hourRaw) ? hourRaw : 18;
      const minute = Number.isFinite(minuteRaw) ? minuteRaw : 0;
      let scheduled = 0;

      if (settings.weeklyCheckInReminder) {
        const dayIndex = DAYS_OF_WEEK.indexOf(settings.checkinDay);
        const weekday = dayIndex >= 0 ? dayIndex + 1 : 1; // Expo: 1=Sunday .. 7=Saturday
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Time for your weekly check-in',
            body: 'Take 3 minutes to reflect on your workload, sleep, control, and recovery.',
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday,
            hour,
            minute,
          },
        });
        scheduled++;
      }

      if (settings.dailyMoodReminder) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Quick daily wellness pause',
            body: 'How is your energy today? Log a gentle mood check-in whenever ready.',
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DAILY,
            hour,
            minute,
          },
        });
        scheduled++;
      }

      if (settings.breakReminders) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Short reset reminder',
            body: 'Step back from your screen for 2–5 minutes, stretch, and hydrate.',
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds: Math.max(15, settings.breakIntervalMinutes) * 60,
            repeats: true,
          },
        });
        scheduled++;
      }

      return { scheduled, supported: true };
    } catch {
      return { scheduled: 0, supported: false };
    }
  },
};
