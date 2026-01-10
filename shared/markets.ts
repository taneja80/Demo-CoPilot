export interface MarketConfig {
  id: string;
  name: string;
  country: string;
  currency: {
    code: string;
    symbol: string;
    position: 'before' | 'after';
    decimalPlaces: number;
    thousandsSeparator: string;
    decimalSeparator: string;
  };
  locale: string;
  dateFormat: string;
  timezone: string;
  regulations: {
    suitabilityRequired: boolean;
    riskProfilingMandatory: boolean;
    coolingOffPeriodDays: number;
    maxLeverageRatio: number;
    taxWrappers: string[];
  };
  disclosures: {
    riskWarning: string;
    regulatoryBody: string;
    licenseInfo: string;
  };
  products: {
    availableFundTypes: string[];
    restrictedAssetClasses: string[];
  };
}

export const MARKETS: Record<string, MarketConfig> = {
  PH: {
    id: 'PH',
    name: 'Philippines',
    country: 'Philippines',
    currency: {
      code: 'PHP',
      symbol: '₱',
      position: 'before',
      decimalPlaces: 2,
      thousandsSeparator: ',',
      decimalSeparator: '.'
    },
    locale: 'en-PH',
    dateFormat: 'MM/dd/yyyy',
    timezone: 'Asia/Manila',
    regulations: {
      suitabilityRequired: true,
      riskProfilingMandatory: true,
      coolingOffPeriodDays: 10,
      maxLeverageRatio: 1.0,
      taxWrappers: ['PERA']
    },
    disclosures: {
      riskWarning: 'Investments are not deposits and are not insured by PDIC. Past performance is not indicative of future results. Please read the fund prospectus before investing.',
      regulatoryBody: 'Securities and Exchange Commission (SEC) Philippines',
      licenseInfo: 'Licensed by the Insurance Commission of the Philippines'
    },
    products: {
      availableFundTypes: ['Equity', 'Fixed Income', 'Balanced', 'Money Market', 'UITF', 'VUL'],
      restrictedAssetClasses: ['Crypto', 'Derivatives']
    }
  },
  SG: {
    id: 'SG',
    name: 'Singapore',
    country: 'Singapore',
    currency: {
      code: 'SGD',
      symbol: 'S$',
      position: 'before',
      decimalPlaces: 2,
      thousandsSeparator: ',',
      decimalSeparator: '.'
    },
    locale: 'en-SG',
    dateFormat: 'dd/MM/yyyy',
    timezone: 'Asia/Singapore',
    regulations: {
      suitabilityRequired: true,
      riskProfilingMandatory: true,
      coolingOffPeriodDays: 7,
      maxLeverageRatio: 2.0,
      taxWrappers: ['CPF-IS', 'SRS']
    },
    disclosures: {
      riskWarning: 'This advertisement has not been reviewed by the Monetary Authority of Singapore. Past performance is not indicative of future performance.',
      regulatoryBody: 'Monetary Authority of Singapore (MAS)',
      licenseInfo: 'Licensed Financial Adviser under the Financial Advisers Act'
    },
    products: {
      availableFundTypes: ['Equity', 'Fixed Income', 'Balanced', 'Money Market', 'ETF', 'ILP'],
      restrictedAssetClasses: ['Unlisted Securities']
    }
  },
  HK: {
    id: 'HK',
    name: 'Hong Kong',
    country: 'Hong Kong',
    currency: {
      code: 'HKD',
      symbol: 'HK$',
      position: 'before',
      decimalPlaces: 2,
      thousandsSeparator: ',',
      decimalSeparator: '.'
    },
    locale: 'en-HK',
    dateFormat: 'dd/MM/yyyy',
    timezone: 'Asia/Hong_Kong',
    regulations: {
      suitabilityRequired: true,
      riskProfilingMandatory: true,
      coolingOffPeriodDays: 21,
      maxLeverageRatio: 1.5,
      taxWrappers: ['MPF']
    },
    disclosures: {
      riskWarning: 'Investment involves risks. Past performance is not indicative of future performance. Please refer to the offering documents for details.',
      regulatoryBody: 'Securities and Futures Commission (SFC)',
      licenseInfo: 'Licensed by the SFC to carry on Type 1, 4 and 9 regulated activities'
    },
    products: {
      availableFundTypes: ['Equity', 'Fixed Income', 'Balanced', 'Money Market', 'ETF', 'MPF'],
      restrictedAssetClasses: []
    }
  },
  ID: {
    id: 'ID',
    name: 'Indonesia',
    country: 'Indonesia',
    currency: {
      code: 'IDR',
      symbol: 'Rp',
      position: 'before',
      decimalPlaces: 0,
      thousandsSeparator: '.',
      decimalSeparator: ','
    },
    locale: 'id-ID',
    dateFormat: 'dd/MM/yyyy',
    timezone: 'Asia/Jakarta',
    regulations: {
      suitabilityRequired: true,
      riskProfilingMandatory: true,
      coolingOffPeriodDays: 14,
      maxLeverageRatio: 1.0,
      taxWrappers: ['DPLK']
    },
    disclosures: {
      riskWarning: 'Investasi mengandung risiko. Kinerja masa lalu bukan indikasi kinerja masa depan. Baca prospektus sebelum berinvestasi.',
      regulatoryBody: 'Otoritas Jasa Keuangan (OJK)',
      licenseInfo: 'Terdaftar dan diawasi oleh OJK'
    },
    products: {
      availableFundTypes: ['Reksa Dana Saham', 'Reksa Dana Pendapatan Tetap', 'Reksa Dana Campuran', 'Reksa Dana Pasar Uang'],
      restrictedAssetClasses: ['Crypto', 'Derivatives']
    }
  }
};

export const DEFAULT_MARKET = 'PH';

export function getMarket(marketId: string): MarketConfig {
  return MARKETS[marketId] || MARKETS[DEFAULT_MARKET];
}

export function getAllMarkets(): MarketConfig[] {
  return Object.values(MARKETS);
}

export function formatCurrency(amount: number | string, marketId: string = DEFAULT_MARKET): string {
  const market = getMarket(marketId);
  const { currency } = market;
  
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  if (isNaN(numAmount)) return `${currency.symbol}0`;
  
  const parts = numAmount.toFixed(currency.decimalPlaces).split('.');
  const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, currency.thousandsSeparator);
  const decimalPart = parts[1];
  
  const formattedNumber = currency.decimalPlaces > 0 
    ? `${integerPart}${currency.decimalSeparator}${decimalPart}`
    : integerPart;
  
  return currency.position === 'before' 
    ? `${currency.symbol}${formattedNumber}`
    : `${formattedNumber}${currency.symbol}`;
}

export function formatCompactCurrency(amount: number | string, marketId: string = DEFAULT_MARKET): string {
  const market = getMarket(marketId);
  const { currency } = market;
  
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  if (isNaN(numAmount)) return `${currency.symbol}0`;
  
  let formatted: string;
  if (numAmount >= 1_000_000_000) {
    formatted = `${(numAmount / 1_000_000_000).toFixed(1)}B`;
  } else if (numAmount >= 1_000_000) {
    formatted = `${(numAmount / 1_000_000).toFixed(1)}M`;
  } else if (numAmount >= 1_000) {
    formatted = `${(numAmount / 1_000).toFixed(1)}K`;
  } else {
    formatted = numAmount.toFixed(0);
  }
  
  return currency.position === 'before' 
    ? `${currency.symbol}${formatted}`
    : `${formatted}${currency.symbol}`;
}

export function formatDate(date: Date | string, marketId: string = DEFAULT_MARKET): string {
  const market = getMarket(marketId);
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  return new Intl.DateTimeFormat(market.locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(dateObj);
}

export function formatNumber(value: number | string, marketId: string = DEFAULT_MARKET): string {
  const market = getMarket(marketId);
  const numValue = typeof value === 'string' ? parseFloat(value) : value;
  
  if (isNaN(numValue)) return '0';
  
  return new Intl.NumberFormat(market.locale).format(numValue);
}

export function formatPercent(value: number | string, decimalPlaces: number = 2): string {
  const numValue = typeof value === 'string' ? parseFloat(value) : value;
  
  if (isNaN(numValue)) return '0%';
  
  return `${numValue.toFixed(decimalPlaces)}%`;
}
