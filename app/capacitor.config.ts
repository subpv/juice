import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'dk.maidev.juice',
  appName: 'Juice',
  webDir: 'dist',
  backgroundColor: '#0e0e11',
  android: { allowMixedContent: false },
};
export default config;
