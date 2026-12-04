export const GITHUB_REPO_URL = 'https://github.com/racsou/bobinagedrow';
export const GITHUB_RELEASES_URL =
  'https://github.com/racsou/bobinagedrow/releases/latest';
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

export type StudyPresetKey = 'three-phase' | 'water-pump';

export interface PreviewWire {
  id: string;
  fromSlot: number;
  toSlot: number;
  color: string;
  label: string;
  group: string;
}

export interface StatorStudyPreset {
  key: StudyPresetKey;
  label: string;
  subtitle: string;
  statorTypeLabel: string;
  slots: number;
  odMm: number;
  idMm: number;
  depthMm: number;
  widthMm: number;
  wires: PreviewWire[];
}

export const STATOR_STUDY_PRESETS: Record<StudyPresetKey, StatorStudyPreset> = {
  'three-phase': {
    key: 'three-phase',
    label: '24-Slot 3-Phase',
    subtitle: '4-pole distributed bobinage (Phase U / V / W)',
    statorTypeLabel: 'Semi-Closed Radial',
    slots: 24,
    odMm: 140,
    idMm: 86,
    depthMm: 15,
    widthMm: 5.5,
    wires: [
      { id: 'u1', fromSlot: 1, toSlot: 7, color: '#EF4444', label: 'U1', group: 'Group A (Red)' },
      { id: 'u2', fromSlot: 2, toSlot: 8, color: '#EF4444', label: 'U2', group: 'Group A (Red)' },
      { id: 'v1', fromSlot: 5, toSlot: 11, color: '#2563EB', label: 'V1', group: 'Group B (Blue)' },
      { id: 'v2', fromSlot: 6, toSlot: 12, color: '#2563EB', label: 'V2', group: 'Group B (Blue)' },
      { id: 'w1', fromSlot: 9, toSlot: 15, color: '#16A34A', label: 'W1', group: 'Group C (Green)' },
      { id: 'w2', fromSlot: 10, toSlot: 16, color: '#16A34A', label: 'W2', group: 'Group C (Green)' },
    ],
  },
  'water-pump': {
    key: 'water-pump',
    label: '12-Slot Water Pump',
    subtitle: 'Single-phase pump stator (Main + Auxiliary Start)',
    statorTypeLabel: 'Tapered Radial',
    slots: 12,
    odMm: 112,
    idMm: 64,
    depthMm: 14,
    widthMm: 7.5,
    wires: [
      { id: 'm1', fromSlot: 1, toSlot: 6, color: '#EF4444', label: 'Main', group: 'Main Winding' },
      { id: 'm2', fromSlot: 7, toSlot: 12, color: '#EF4444', label: 'Main', group: 'Main Winding' },
      { id: 'a1', fromSlot: 3, toSlot: 8, color: '#2563EB', label: 'Aux', group: 'Aux Start' },
      { id: 'a2', fromSlot: 9, toSlot: 2, color: '#2563EB', label: 'Aux', group: 'Aux Start' },
    ],
  },
};
