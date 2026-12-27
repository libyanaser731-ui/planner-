export type PixelGender = 'girl' | 'boy';
export type PixelEyeStyle = 'sparkle' | 'sleepy' | 'happy' | 'cat' | 'round';
export type PixelHairStyle = 'short' | 'long' | 'wavy' | 'braids' | 'hijab';
export type PixelOutfitStyle =
  | 'cardigan'
  | 'hoodie'
  | 'dress'
  | 'sweater'
  | 'shirt'
  | 'vest';
export type PixelAccessoryStyle =
  | 'none'
  | 'glasses'
  | 'bow'
  | 'flower_crown'
  | 'headphones'
  | 'hat';
export type PixelBgPattern = 'none' | 'stars' | 'dots' | 'hearts';

export interface PixelAvatarConfig {
  gender: PixelGender;
  skin: string;
  eyeStyle: PixelEyeStyle;
  eyeColor: string;
  hairStyle: PixelHairStyle;
  hairColor: string;
  outfitStyle: PixelOutfitStyle;
  outfitColor: string;
  accessory: PixelAccessoryStyle;
  accessoryColor: string;
  bgColor: string;
  bgPattern: PixelBgPattern;
}

export const PIXEL_GENDERS: PixelGender[] = ['girl', 'boy'];
export const PIXEL_EYE_STYLES: PixelEyeStyle[] = [
  'sparkle',
  'round',
  'sleepy',
  'happy',
  'cat',
];
export const PIXEL_HAIR_STYLES: PixelHairStyle[] = [
  'short',
  'long',
  'wavy',
  'braids',
  'hijab',
];
export const PIXEL_OUTFIT_STYLES: PixelOutfitStyle[] = [
  'cardigan',
  'hoodie',
  'dress',
  'sweater',
  'shirt',
  'vest',
];
export const PIXEL_ACCESSORY_STYLES: PixelAccessoryStyle[] = [
  'none',
  'glasses',
  'bow',
  'flower_crown',
  'headphones',
  'hat',
];
export const PIXEL_BG_PATTERNS: PixelBgPattern[] = [
  'none',
  'stars',
  'dots',
  'hearts',
];

export const PIXEL_SKIN_COLORS = [
  '#fff0e8',
  '#fde5d6',
  '#f9d5be',
  '#f2c2a3',
  '#e7b08a',
  '#d79b73',
  '#c1845c',
  '#a66c48',
  '#875234',
  '#663b25',
];

export const PIXEL_EYE_COLORS = [
  '#4a3228',
  '#7a4e32',
  '#a36c3e',
  '#c28b42',
  '#4d7c5c',
  '#3f7ea3',
  '#6da9d9',
  '#8c72c9',
  '#c46e92',
  '#3a3f4a',
];

export const PIXEL_HAIR_COLORS = [
  '#2c272b',
  '#47352c',
  '#6b4a36',
  '#946644',
  '#be8b5b',
  '#e4c28f',
  '#f2e2c2',
  '#b8614e',
  '#e095ab',
  '#a897d6',
  '#91c2cf',
  '#b6b8c4',
];

export const PIXEL_OUTFIT_COLORS = [
  '#f7c6d9',
  '#d8c6f7',
  '#ffceb5',
  '#b8e3e8',
  '#c8e0a8',
  '#fff0a6',
  '#e6bdd8',
  '#d6c0ad',
  '#b3e8d2',
  '#c4daf7',
  '#4a4752',
  '#f8f5f2',
];

export const PIXEL_ACCESSORY_COLORS = [
  '#f59fc1',
  '#ffd166',
  '#b399e6',
  '#8fd3e8',
  '#a8d69a',
  '#f7b292',
  '#f7f3f0',
  '#5c4c57',
  '#d9829d',
  '#9fbdf0',
];

export const PIXEL_BG_COLORS = [
  '#ffe3ee',
  '#eee6ff',
  '#ffeadb',
  '#dff4f6',
  '#e6f3d6',
  '#fff8cc',
  '#ffedf3',
  '#eaf2ff',
  '#f3e0ec',
  '#f2e7dc',
  '#dcf9ec',
  '#f8f6f4',
];

export const DEFAULT_PIXEL_AVATAR: PixelAvatarConfig = {
  gender: 'girl',
  skin: '#f9d5be',
  eyeStyle: 'sparkle',
  eyeColor: '#4a3228',
  hairStyle: 'wavy',
  hairColor: '#6b4a36',
  outfitStyle: 'cardigan',
  outfitColor: '#f7c6d9',
  accessory: 'bow',
  accessoryColor: '#f59fc1',
  bgColor: '#ffe3ee',
  bgPattern: 'stars',
};

const HEX_RE = /^#[0-9a-fA-F]{3,8}$/;
const GENDER_SET = new Set<string>(PIXEL_GENDERS);
const EYE_SET = new Set<string>(PIXEL_EYE_STYLES);
const HAIR_SET = new Set<string>(PIXEL_HAIR_STYLES);
const OUTFIT_SET = new Set<string>(PIXEL_OUTFIT_STYLES);
const ACC_SET = new Set<string>(PIXEL_ACCESSORY_STYLES);
const BG_PAT_SET = new Set<string>(PIXEL_BG_PATTERNS);

export function sanitizePixelAvatar(raw: unknown): PixelAvatarConfig {
  const o =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const pickHex = (val: unknown, fallback: string) =>
    typeof val === 'string' && HEX_RE.test(val.trim())
      ? val.trim().slice(0, 9)
      : fallback;

  return {
    gender:
      typeof o.gender === 'string' && GENDER_SET.has(o.gender)
        ? (o.gender as PixelGender)
        : DEFAULT_PIXEL_AVATAR.gender,
    skin: pickHex(o.skin, DEFAULT_PIXEL_AVATAR.skin),
    eyeStyle:
      typeof o.eyeStyle === 'string' && EYE_SET.has(o.eyeStyle)
        ? (o.eyeStyle as PixelEyeStyle)
        : DEFAULT_PIXEL_AVATAR.eyeStyle,
    eyeColor: pickHex(o.eyeColor, DEFAULT_PIXEL_AVATAR.eyeColor),
    hairStyle:
      typeof o.hairStyle === 'string' && HAIR_SET.has(o.hairStyle)
        ? (o.hairStyle as PixelHairStyle)
        : DEFAULT_PIXEL_AVATAR.hairStyle,
    hairColor: pickHex(o.hairColor, DEFAULT_PIXEL_AVATAR.hairColor),
    outfitStyle:
      typeof o.outfitStyle === 'string' && OUTFIT_SET.has(o.outfitStyle)
        ? (o.outfitStyle as PixelOutfitStyle)
        : DEFAULT_PIXEL_AVATAR.outfitStyle,
    outfitColor: pickHex(o.outfitColor, DEFAULT_PIXEL_AVATAR.outfitColor),
    accessory:
      typeof o.accessory === 'string' && ACC_SET.has(o.accessory)
        ? (o.accessory as PixelAccessoryStyle)
        : DEFAULT_PIXEL_AVATAR.accessory,
    accessoryColor: pickHex(
      o.accessoryColor,
      DEFAULT_PIXEL_AVATAR.accessoryColor,
    ),
    bgColor: pickHex(o.bgColor, DEFAULT_PIXEL_AVATAR.bgColor),
    bgPattern:
      typeof o.bgPattern === 'string' && BG_PAT_SET.has(o.bgPattern)
        ? (o.bgPattern as PixelBgPattern)
        : DEFAULT_PIXEL_AVATAR.bgPattern,
  };
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function randomPixelAvatar(
  currentGender?: PixelGender,
): PixelAvatarConfig {
  const gender: PixelGender =
    currentGender ?? (Math.random() < 0.72 ? 'girl' : 'boy');
  const hairPool: PixelHairStyle[] =
    gender === 'boy'
      ? ['short', 'wavy']
      : ['short', 'long', 'wavy', 'braids', 'hijab'];
  const outfitPool: PixelOutfitStyle[] =
    gender === 'boy'
      ? ['hoodie', 'sweater', 'shirt', 'vest', 'cardigan']
      : ['cardigan', 'hoodie', 'dress', 'sweater', 'shirt', 'vest'];
  const accPool: PixelAccessoryStyle[] =
    gender === 'boy'
      ? ['none', 'glasses', 'headphones', 'hat']
      : ['none', 'glasses', 'bow', 'flower_crown', 'headphones', 'hat'];

  return {
    gender,
    skin: pickRandom(PIXEL_SKIN_COLORS),
    eyeStyle: pickRandom(PIXEL_EYE_STYLES),
    eyeColor: pickRandom(PIXEL_EYE_COLORS),
    hairStyle: pickRandom(hairPool),
    hairColor: pickRandom(PIXEL_HAIR_COLORS),
    outfitStyle: pickRandom(outfitPool),
    outfitColor: pickRandom(PIXEL_OUTFIT_COLORS),
    accessory: pickRandom(accPool),
    accessoryColor: pickRandom(PIXEL_ACCESSORY_COLORS),
    bgColor: pickRandom(PIXEL_BG_COLORS),
    bgPattern: pickRandom(PIXEL_BG_PATTERNS),
  };
}

function parseHexRgb(hex: string): [number, number, number] {
  let clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    clean = clean
      .split('')
      .map((c) => c + c)
      .join('');
  }
  const num = parseInt(clean.slice(0, 6), 16);
  if (Number.isNaN(num)) return [245, 200, 180];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function toHex(r: number, g: number, b: number): string {
  const h = (n: number) => clampByte(n).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

/** Mix a hex color toward a darker warm tone (-1..0) or lighter highlight (0..1). */
export function shadeHex(hex: string, amount: number): string {
  const [r, g, b] = parseHexRgb(hex);
  if (amount >= 0) {
    return toHex(
      r + (255 - r) * amount,
      g + (255 - g) * amount,
      b + (255 - b) * amount,
    );
  }
  const k = 1 + amount;
  // Slight warm tint on shadows so outlines look cozy instead of muddy grey
  return toHex(r * k * 1.03, g * k * 0.94, b * k * 0.98);
}

/** Choose a soft ink outline color matching the base color brightness. */
export function outlineFor(hex: string, depth = 0.42): string {
  const [r, g, b] = parseHexRgb(hex);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  if (lum < 0.28) return shadeHex(hex, -0.35);
  return shadeHex(hex, -depth);
}
