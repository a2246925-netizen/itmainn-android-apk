import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.itmainn.adhkar',
  appName: 'اطمئنّ',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    LocalNotifications: {
      iconColor: '#0F5132',
      sound: 'subhanallah.mp3',
      presentationOptions: ['badge', 'sound', 'banner', 'list'],
    },
  },
};

export default config;
