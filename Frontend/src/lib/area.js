export const AREA_UNITS = { MARLA: 'Marla', KANAL: 'Kanal', SQ_FT: 'sq ft', SQ_YD: 'sq yd' };

const SQFT_PER_MARLA = 272.25;
const MARLA_PER_KANAL = 20;
const SQFT_PER_KANAL = SQFT_PER_MARLA * MARLA_PER_KANAL;
const SQFT_PER_SQYD = 9;

export const CONVERSIONS_TO_SQFT = {
  [AREA_UNITS.MARLA]: SQFT_PER_MARLA,
  [AREA_UNITS.KANAL]: SQFT_PER_KANAL,
  [AREA_UNITS.SQ_FT]: 1,
  [AREA_UNITS.SQ_YD]: SQFT_PER_SQYD,
};

export function parseArea(sizeStr) {
  if (!sizeStr) return null;
  const s = String(sizeStr).trim().toLowerCase();
  const num = parseFloat(s.replace(/[^0-9.]/g, ''));
  if (isNaN(num)) return null;

  if (s.includes('kanal')) return { value: num, unit: AREA_UNITS.KANAL };
  if (s.includes('marla')) return { value: num, unit: AREA_UNITS.MARLA };
  if (s.includes('sq ft') || s.includes('sqft') || s.includes('ft')) return { value: num, unit: AREA_UNITS.SQ_FT };
  if (s.includes('sq yd') || s.includes('sqyd') || s.includes('yard') || s.includes('yd')) return { value: num, unit: AREA_UNITS.SQ_YD };

  return { value: num, unit: null };
}

export function toSqft(parsed) {
  if (!parsed || !parsed.unit) return parsed?.value || 0;
  return parsed.value * (CONVERSIONS_TO_SQFT[parsed.unit] || 1);
}

export function formatArea(parsed, targetUnit) {
  if (!parsed) return 'N/A';

  if (!parsed.unit || !targetUnit) {
    return parsed.value ? `${parsed.value} ${parsed.unit || ''}`.trim() : 'N/A';
  }

  if (parsed.unit === targetUnit) {
    return `${parsed.value} ${targetUnit}`;
  }

  const sqft = toSqft(parsed);
  if (sqft === 0) return 'N/A';

  let converted;
  switch (targetUnit) {
    case AREA_UNITS.MARLA:
      converted = sqft / SQFT_PER_MARLA;
      break;
    case AREA_UNITS.KANAL:
      converted = sqft / SQFT_PER_KANAL;
      break;
    case AREA_UNITS.SQ_FT:
      converted = sqft;
      break;
    case AREA_UNITS.SQ_YD:
      converted = sqft / SQFT_PER_SQYD;
      break;
    default:
      return `${parsed.value} ${parsed.unit}`;
  }

  const rounded = converted % 1 === 0 ? converted : converted.toFixed(2);
  return `${rounded} ${targetUnit}`;
}

const PREF_KEY = 'realuxia_area_unit';

export function getStoredAreaUnit() {
  try {
    const stored = localStorage.getItem(PREF_KEY);
    if (Object.values(AREA_UNITS).includes(stored)) return stored;
  } catch { /* ignore */ }
  return AREA_UNITS.MARLA;
}

export function setStoredAreaUnit(unit) {
  try { localStorage.setItem(PREF_KEY, unit); } catch { /* ignore */ }
}

export const CITY_SOCIETIES = {
  Lahore: ['DHA', 'Bahria Town', 'Gulberg', 'Model Town', 'Johar Town', 'Cantt', 'Valencia', 'Lake City', 'Wapda Town'],
  Islamabad: ['F-10', 'F-11', 'G-10', 'G-11', 'Bahria Town', 'E-11', 'I-8', 'DHA Islamabad', 'Sector H', 'Park View City'],
  Karachi: ['Clifton', 'DHA', 'Gulshan-e-Maymar', 'Gulshan-e-Iqbal', 'Saddar', 'North Nazimabad', 'Scheme 33', 'Defence'],
  Rawalpindi: ['Bahria Town', 'Gulraiz', 'Westridge', 'Satellite Town', 'Chaklala', 'Adiala Road', 'DHA Rawalpindi'],
  Gujranwala: ['Satellite Town', 'Model Town', 'Civil Lines', 'Peoples Colony'],
  Faisalabad: ['D Ground', 'Peoples Colony', 'Canal Road', 'Jinnah Colony', 'Satellite Town'],
  Multan: ['Shah Rukn-e-Alam', 'Gulgasht Colony', 'LMQ Road', 'Qadirpur', 'Jalalpur Pirwala', 'Wapda Town'],
  'All Cities': [],
};
