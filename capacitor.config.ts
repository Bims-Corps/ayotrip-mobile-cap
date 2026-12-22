import type { CapacitorConfig } from '@capacitor/cli';

const hostname = process.env.CAPACITOR_HOSTNAME || 'app.yuktrip.id';

const config: CapacitorConfig = {
  appId: 'com.ayotrip.mobile',
  appName: 'AyoTrip Mobile',
  webDir: 'dist',
  backgroundColor: '#FFFFFF',
  server: {
    hostname,
    androidScheme: 'https',
  },
  plugins: {
    SystemBars: {
      insetsHandling: 'native',
      style: 'LIGHT',
      hidden: false,
    },
  },
};

export default config;
