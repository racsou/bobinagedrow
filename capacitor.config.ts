import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'org.bobinagehub.statordesigner',
  appName: 'Stator Designer',
  webDir: 'dist',
  backgroundColor: '#081426',
  android: {
    allowMixedContent: false,
    webContentsDebuggingEnabled: false,
  },
};

export default config;
