import { useMarket } from '../contexts/MarketContext';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Globe } from 'lucide-react';

export function MarketSelector() {
  const { marketId, setMarketId, availableMarkets, market } = useMarket();

  return (
    <div className="flex items-center gap-2">
      <Globe className="h-4 w-4 text-muted-foreground" />
      <Select value={marketId} onValueChange={setMarketId}>
        <SelectTrigger className="w-[140px] h-8 text-xs">
          <SelectValue>
            <span className="flex items-center gap-2">
              <span>{market.currency.symbol}</span>
              <span>{market.name}</span>
            </span>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {availableMarkets.map((m) => (
            <SelectItem key={m.id} value={m.id}>
              <span className="flex items-center gap-2">
                <span className="font-mono">{m.currency.symbol}</span>
                <span>{m.name}</span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
