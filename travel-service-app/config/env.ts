export type AppEnv = 'local' | 'lan' | 'prod';

export const APP_ENV: AppEnv = 'local';

const API_HOSTS: Record<AppEnv, string> = {
  local: 'http://localhost:8080',
  lan: 'http://192.168.1.100:8080',
  prod: 'https://your-production-domain.example.com',
};

export const API_BASE_URL = API_HOSTS[APP_ENV];
