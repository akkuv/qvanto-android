import { parseDeepLink } from '../lib/deeplinks';

export const linking = {
  prefixes: ['qvanto://', 'https://qvanto.app'],
  getStateFromPath(path: string) {
    const clean = String(path || '').replace(/^\/+/, '');
    const url = clean.startsWith('http://') || clean.startsWith('https://') ? clean : 'https://qvanto.app/' + clean;
    const link = parseDeepLink(url);
    return { routes: [{ name: link.screen, params: link.params }] };
  },
};
