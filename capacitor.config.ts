import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ayotrip.mobile',
  appName: 'AyoTrip Mobile',
  webDir: 'dist',
  backgroundColor: '#FFFFFF',
  plugins: {
    SystemBars: {
      insetsHandling: 'native',
      style: 'LIGHT',
      hidden: false,
    },
  },
};

export default config;
