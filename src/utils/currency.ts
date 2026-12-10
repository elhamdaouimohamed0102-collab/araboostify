export interface CurrencyInfo {
  code: string;
  name: string;
  nameAr: string;
  nameFr: string;
  symbol: string;
  flag: string;
  countryCode: string;
  rateFromUsd: number;
  decimals: number;
}

export const SUPPORTED_CURRENCIES: CurrencyInfo[] = [
  {
    code: 'USD',
    name: 'US Dollar',
    nameAr: 'دولار أمريكي',
    nameFr: 'Dollar américain',
    symbol: '$',
    flag: '🇺🇸',
    countryCode: 'US',
    rateFromUsd: 1,
    decimals: 2,
  },
  {
    code: 'MAD',
    name: 'Moroccan Dirham',
    nameAr: 'درهم مغربي',
    nameFr: 'Dirham marocain',
    symbol: 'MAD',
    flag: '🇲🇦',
    countryCode: 'MA',
    rateFromUsd: 9.95,
    decimals: 2,
  },
  {
    code: 'EUR',
    name: 'Euro',
    nameAr: 'يورو',
    nameFr: 'Euro',
    symbol: '€',
    flag: '🇪🇺',
    countryCode: 'EU',
    rateFromUsd: 0.92,
    decimals: 2,
  },
  {
    code: 'EGP',
    name: 'Egyptian Pound',
    nameAr: 'جنيه مصري',
    nameFr: 'Livre égyptienne',
    symbol: 'EGP',
    flag: '🇪🇬',
    countryCode: 'EG',
    rateFromUsd: 49.5,
    decimals: 2,
  },
  {
    code: 'AED',
    name: 'UAE Dirham',
    nameAr: 'درهم إماراتي',
    nameFr: 'Dirham des Émirats',
    symbol: 'AED',
    flag: '🇦🇪',
    countryCode: 'AE',
    rateFromUsd: 3.6725,
    decimals: 2,
  },
  {
    code: 'SAR',
    name: 'Saudi Riyal',
    nameAr: 'ريال سعودي',
    nameFr: 'Riyal saoudien',
    symbol: 'SAR',
    flag: '🇸🇦',
    countryCode: 'SA',
    rateFromUsd: 3.75,
    decimals: 2,
  },
  {
    code: 'GBP',
    name: 'British Pound',
    nameAr: 'جنيه إسترليني',
    nameFr: 'Livre sterling',
    symbol: '£',
    flag: '🇬🇧',
    countryCode: 'GB',
    rateFromUsd: 0.79,
    decimals: 2,
  },
  {
    code: 'TRY',
    name: 'Turkish Lira',
    nameAr: 'ليرة تركية',
    nameFr: 'Livre turque',
    symbol: '₺',
    flag: '🇹🇷',
    countryCode: 'TR',
    rateFromUsd: 34.8,
    decimals: 2,
  },
  {
    code: 'CAD',
    name: 'Canadian Dollar',
    nameAr: 'دولار كندي',
    nameFr: 'Dollar canadien',
    symbol: 'CA$',
    flag: '🇨🇦',
    countryCode: 'CA',
    rateFromUsd: 1.41,
    decimals: 2,
  },
];

export function getCurrencyInfo(
  code: string,
  customRates?: Record<string, number>
): CurrencyInfo {
  const found =
    SUPPORTED_CURRENCIES.find((c) => c.code === code.toUpperCase()) ||
    SUPPORTED_CURRENCIES[0];
  if (customRates && typeof customRates[found.code] === 'number' && customRates[found.code] > 0) {
    return { ...found, rateFromUsd: customRates[found.code] };
  }
  return found;
}

export function convertFromUsd(
  amountUsd: number,
  currencyCode: string,
  customRates?: Record<string, number>
): number {
  if (!Number.isFinite(amountUsd)) return 0;
  const info = getCurrencyInfo(currencyCode, customRates);
  return Number((amountUsd * info.rateFromUsd).toFixed(4));
}

export function convertToUsd(
  amountLocal: number,
  currencyCode: string,
  customRates?: Record<string, number>
): number {
  if (!Number.isFinite(amountLocal) || amountLocal <= 0) return 0;
  const info = getCurrencyInfo(currencyCode, customRates);
  return Number((amountLocal / info.rateFromUsd).toFixed(4));
}

export function formatCurrency(
  amountUsd: number,
  currencyCode: string,
  options?: {
    customRates?: Record<string, number>;
    minDecimals?: number;
    maxDecimals?: number;
  }
): string {
  const info = getCurrencyInfo(currencyCode, options?.customRates);
  const converted = amountUsd * info.rateFromUsd;
  const abs = Math.abs(converted);
  const minD = options?.minDecimals ?? info.decimals;
  const maxD =
    options?.maxDecimals ?? (abs > 0 && abs < 0.05 ? 4 : info.decimals);
  const formattedNumber = converted.toLocaleString('en-US', {
    minimumFractionDigits: minD,
    maximumFractionDigits: Math.max(minD, maxD),
  });
  if (info.code === 'USD' || info.code === 'EUR' || info.code === 'GBP' || info.code === 'TRY' || info.code === 'CAD') {
    return `${info.symbol}${formattedNumber}`;
  }
  return `${formattedNumber} ${info.code}`;
}

export function detectCurrencyFromCountry(
  countryCode?: string | null,
  timeZone?: string | null,
  locale?: string | null
): string {
  const cc = (countryCode || '').toUpperCase();
  const countryMap: Record<string, string> = {
    MA: 'MAD',
    EG: 'EGP',
    AE: 'AED',
    SA: 'SAR',
    GB: 'GBP',
    UK: 'GBP',
    TR: 'TRY',
    CA: 'CAD',
    US: 'USD',
    FR: 'EUR',
    DE: 'EUR',
    ES: 'EUR',
    IT: 'EUR',
    NL: 'EUR',
    BE: 'EUR',
    PT: 'EUR',
  };
  if (cc && countryMap[cc]) return countryMap[cc];

  const tz = (timeZone || '').toLowerCase();
  if (tz.includes('casablanca')) return 'MAD';
  if (tz.includes('cairo')) return 'EGP';
  if (tz.includes('dubai')) return 'AED';
  if (tz.includes('riyadh')) return 'SAR';
  if (tz.includes('istanbul')) return 'TRY';
  if (tz.includes('london')) return 'GBP';
  if (tz.includes('toronto') || tz.includes('vancouver') || tz.includes('montreal')) return 'CAD';
  if (tz.startsWith('europe/')) return 'EUR';

  const loc = (locale || '').toLowerCase();
  if (loc.includes('-ma')) return 'MAD';
  if (loc.includes('-eg')) return 'EGP';
  if (loc.includes('-ae')) return 'AED';
  if (loc.includes('-sa')) return 'SAR';
  if (loc.includes('-gb')) return 'GBP';
  if (loc.includes('-fr') || loc.includes('-es') || loc.includes('-de')) return 'EUR';

  return 'USD';
}
