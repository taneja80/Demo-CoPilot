import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { 
  type MarketConfig, 
  MARKETS, 
  DEFAULT_MARKET, 
  getMarket,
  formatCurrency as formatCurrencyUtil,
  formatCompactCurrency as formatCompactCurrencyUtil,
  formatDate as formatDateUtil,
  formatNumber as formatNumberUtil,
  formatPercent as formatPercentUtil
} from '../../../shared/markets';

interface MarketContextType {
  market: MarketConfig;
  marketId: string;
  setMarketId: (id: string) => void;
  availableMarkets: MarketConfig[];
  formatCurrency: (amount: number | string) => string;
  formatCompactCurrency: (amount: number | string) => string;
  formatDate: (date: Date | string) => string;
  formatNumber: (value: number | string) => string;
  formatPercent: (value: number | string, decimalPlaces?: number) => string;
}

const MarketContext = createContext<MarketContextType | null>(null);

interface MarketProviderProps {
  children: ReactNode;
  defaultMarket?: string;
}

export function MarketProvider({ children, defaultMarket = DEFAULT_MARKET }: MarketProviderProps) {
  const [marketId, setMarketIdState] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('adviser-copilot-market');
      if (saved && MARKETS[saved]) {
        return saved;
      }
    }
    return defaultMarket;
  });

  const setMarketId = useCallback((id: string) => {
    if (MARKETS[id]) {
      setMarketIdState(id);
      if (typeof window !== 'undefined') {
        localStorage.setItem('adviser-copilot-market', id);
      }
    }
  }, []);

  const market = getMarket(marketId);
  const availableMarkets = Object.values(MARKETS);

  const formatCurrency = useCallback((amount: number | string) => {
    return formatCurrencyUtil(amount, marketId);
  }, [marketId]);

  const formatCompactCurrency = useCallback((amount: number | string) => {
    return formatCompactCurrencyUtil(amount, marketId);
  }, [marketId]);

  const formatDate = useCallback((date: Date | string) => {
    return formatDateUtil(date, marketId);
  }, [marketId]);

  const formatNumber = useCallback((value: number | string) => {
    return formatNumberUtil(value, marketId);
  }, [marketId]);

  const formatPercent = useCallback((value: number | string, decimalPlaces?: number) => {
    return formatPercentUtil(value, decimalPlaces);
  }, []);

  return (
    <MarketContext.Provider value={{
      market,
      marketId,
      setMarketId,
      availableMarkets,
      formatCurrency,
      formatCompactCurrency,
      formatDate,
      formatNumber,
      formatPercent
    }}>
      {children}
    </MarketContext.Provider>
  );
}

export function useMarket() {
  const context = useContext(MarketContext);
  if (!context) {
    throw new Error('useMarket must be used within a MarketProvider');
  }
  return context;
}
