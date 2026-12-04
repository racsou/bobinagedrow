export const GITHUB_REPO_URL = 'https://github.com/racsou/bobinagedrow';
export const GITHUB_RELEASES_URL =
  'https://github.com/racsou/bobinagedrow/releases/tag/v1.0.0';
export const WHATSAPP_NUMBER = '0667068842';
export const WHATSAPP_URL =
  'https://wa.me/212667068842?text=Hello%20Rachid%20Ali%2C%20I%20have%20a%20question%20or%20feature%20request%20for%20Stator%20Designer.';

export function resolveStudioUrl(): string {
  if (typeof window !== 'undefined') {
    if (window.location.pathname.includes('/landing/')) {
      return '../dist/index.html';
    }
    if (window.location.hostname.endsWith('.vercel.app')) {
      return GITHUB_RELEASES_URL;
    }
  }
  return './studio/index.html';
}
