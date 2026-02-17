/**
 * LDraw color palette — maps LDraw color codes to display information.
 * Covers the 20+ most common LEGO colors.
 */
export const LDRAW_COLORS: Record<
  number,
  { name: string; hex: string; edge: string; alpha?: number }
> = {
  0: { name: 'Black', hex: '#1B2A34', edge: '#808080' },
  1: { name: 'Blue', hex: '#1E5AA8', edge: '#333333' },
  2: { name: 'Green', hex: '#00852B', edge: '#333333' },
  4: { name: 'Red', hex: '#B40000', edge: '#333333' },
  5: { name: 'Dark Pink', hex: '#D3359D', edge: '#333333' },
  6: { name: 'Brown', hex: '#543324', edge: '#1E1E1E' },
  7: { name: 'Light Gray', hex: '#8A928D', edge: '#333333' },
  14: { name: 'Yellow', hex: '#FFD67F', edge: '#333333' },
  15: { name: 'White', hex: '#F4F4F4', edge: '#333333' },
  19: { name: 'Tan', hex: '#DDC48E', edge: '#333333' },
  22: { name: 'Purple', hex: '#81007B', edge: '#333333' },
  25: { name: 'Orange', hex: '#F49B00', edge: '#333333' },
  27: { name: 'Lime', hex: '#A5CA18', edge: '#333333' },
  28: { name: 'Dark Tan', hex: '#897D62', edge: '#333333' },
  33: { name: 'Trans Blue', hex: '#0020A0', edge: '#000B38', alpha: 0.5 },
  36: { name: 'Trans Red', hex: '#C91A09', edge: '#880000', alpha: 0.5 },
  41: { name: 'Trans Green', hex: '#009900', edge: '#005E00', alpha: 0.5 },
  46: { name: 'Trans Yellow', hex: '#F5CD2F', edge: '#B49208', alpha: 0.5 },
  70: { name: 'Reddish Brown', hex: '#5F3109', edge: '#1E1E1E' },
  71: { name: 'Light Bluish Gray', hex: '#A0A5A9', edge: '#333333' },
  72: { name: 'Dark Bluish Gray', hex: '#6C6E68', edge: '#333333' },
};

const FALLBACK_COLOR = { name: 'Unknown', hex: '#FF00FF', edge: '#333333' };

/** Returns the display name for an LDraw color code. */
export function getColorName(code: number): string {
  return (LDRAW_COLORS[code] ?? FALLBACK_COLOR).name;
}

/** Returns the hex color string for an LDraw color code. */
export function getColorHex(code: number): string {
  return (LDRAW_COLORS[code] ?? FALLBACK_COLOR).hex;
}
