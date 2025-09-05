import { getFont, getFonts } from '../src/fonts';

describe('font handlers', () => {
  it('retrieves a single font by family name', () => {
    const font = getFont('noto sans');
    expect(font).toEqual({ family: 'Noto Sans', weight: 400, style: 'normal' });
  });

  it('retrieves fonts for multiple families', () => {
    const fonts = getFonts(['Inter', 'Noto Sans']);
    const families = fonts.map((f) => f.family);
    expect(families).toEqual(expect.arrayContaining(['Inter', 'Noto Sans']));
  });
});
