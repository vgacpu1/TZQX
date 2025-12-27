
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.investtrack.pro',
  appName: '投资追踪Pro',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  backgroundColor: '#02120b'
};

export default config;
