import { Font } from '@shared/types';

const fonts: Font[] = [
  { family: 'Inter', weight: 400, style: 'normal' },
  { family: 'Inter', weight: 700, style: 'italic' },
  { family: 'Noto Sans', weight: 400, style: 'normal' },
];

export function getFont(
  family: string,
  options: { weight?: number; style?: Font['style'] } = {}
): Font | null {
  const { weight = 400, style = 'normal' } = options;
  const font = fonts.find(
    (f) =>
      f.family.toLowerCase() === family.toLowerCase() &&
      f.weight === weight &&
      f.style === style
  );
  return font || null;
}

export function getFonts(families?: string[]): Font[] {
  if (!families || families.length === 0) {
    return fonts;
  }
  const set = families.map((f) => f.toLowerCase());
  return fonts.filter((f) => set.includes(f.family.toLowerCase()));
}
