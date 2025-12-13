import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, ArrowRight, RefreshCw, ShieldAlert, TrendingUp } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { api } from '@/lib/api';
import type { Portfolio, Holding, Insight } from '@shared/schema';

export default function HealthCheck() {
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);

  const clientId = 1; // Eleanor Sterling

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [portfolioData, insightsData] = await Promise.all([
          api.getPortfolioByClientId(clientId),
          api.getInsightsByClientId(clientId),
        ]);
        
        setPortfolio(portfolioData);
        setInsights(insightsData);

        if (portfolioData) {
          const holdingsData = await api.getHoldingsByPortfolioId(portfolioData.id);
          setHoldings(holdingsData);
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Calculate allocation data from holdings
  const allocationData = React.useMemo(() => {
    const assetClasses = holdings.reduce((acc, holding) => {
      const assetClass = holding.assetClass;
      if (!acc[assetClass]) {
        acc[assetClass] = 0;
      }
      acc[assetClass] += Number(holding.percentage);
      return acc;
    }, {} as Record<string, number>);

    const colorMap: Record<string, string> = {
      'Equity': 'var(--chart-1)',
      'Fixed Income': 'var(--chart-2)',
      'Alternatives': 'var(--chart-3)',
      'Cash': 'var(--muted)',
    };

    return Object.entries(assetClasses).map(([name, value]) => ({
      name,
      value: Math.round(value * 10) / 10,
      color: colorMap[name] || 'var(--chart-4)',
    }));
  }, [holdings]);

  // Get critical insights for the right panel
  const criticalInsights = insights.filter(i => i.priority === 'critical');
  const warningInsights = insights.filter(i => i.priority === 'high');

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!portfolio) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">No portfolio data available</p>
      </div>
    );
  }
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary">Portfolio Health Check</h1>
          <p className="text-muted-foreground mt-1">Diagnostics & Attribution Analysis.</p>
        </div>
        <div className="flex gap-3">
          <span className="text-xs text-muted-foreground self-center">Last scanned: 2 mins ago</span>
          <Button variant="outline" size="sm" className="gap-2">
            <RefreshCw className="size-4" />
            Re-scan
          </Button>
          <Button size="sm" className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
            Generate Report <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-5 gap-4">
        <Card className="border-l-4 border-l-primary/10 shadow-sm hover:shadow-md transition-shadow" data-testid="kpi-aum">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total AUM</p>
            <div className="text-2xl font-serif font-bold mt-1 text-primary">
              ${(Number(portfolio.totalValue) / 1000000).toFixed(2)}M
            </div>
            <div className={`text-xs mt-1 font-medium ${Number(portfolio.ytdReturn) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {portfolio.ytdReturn ? `${Number(portfolio.ytdReturn) > 0 ? '+' : ''}${Number(portfolio.ytdReturn).toFixed(1)}% YTD` : 'N/A'}
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-l-4 border-l-primary/10 shadow-sm hover:shadow-md transition-shadow" data-testid="kpi-sharpe">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Sharpe Ratio</p>
            <div className="text-2xl font-serif font-bold mt-1 text-primary">
              {portfolio.sharpeRatio ? Number(portfolio.sharpeRatio).toFixed(1) : 'N/A'}
            </div>
            <div className="text-xs mt-1 font-medium text-green-600">
              {Number(portfolio.sharpeRatio) > 1 ? 'Top Decile' : 'Above Average'}
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-l-4 border-l-primary/10 shadow-sm hover:shadow-md transition-shadow" data-testid="kpi-alpha">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Alpha</p>
            <div className={`text-2xl font-serif font-bold mt-1 ${Number(portfolio.alpha) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {portfolio.alpha ? `${Number(portfolio.alpha) > 0 ? '+' : ''}${Number(portfolio.alpha).toFixed(1)}%` : 'N/A'}
            </div>
            <div className={`text-xs mt-1 font-medium ${Number(portfolio.alpha) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              vs Benchmark
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-l-4 border-l-primary/10 shadow-sm hover:shadow-md transition-shadow" data-testid="kpi-volatility">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Volatility</p>
            <div className="text-2xl font-serif font-bold mt-1 text-amber-600">
              {portfolio.volatility ? `${Number(portfolio.volatility).toFixed(1)}%` : 'N/A'}
            </div>
            <div className="text-xs mt-1 font-medium text-muted-foreground">
              Annualized
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-l-4 border-l-primary/10 shadow-sm hover:shadow-md transition-shadow" data-testid="kpi-drawdown">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Max Drawdown</p>
            <div className="text-2xl font-serif font-bold mt-1 text-red-600">
              {portfolio.maxDrawdown ? `${Number(portfolio.maxDrawdown).toFixed(1)}%` : 'N/A'}
            </div>
            <div className="text-xs mt-1 font-medium text-red-600">
              {Math.abs(Number(portfolio.maxDrawdown)) > 15 ? 'High Risk' : 'Moderate'}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Main Chart & Drift Analysis */}
        <div className="col-span-8 space-y-6">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="font-serif">Asset Allocation & MAST Drift</CardTitle>
              <CardDescription>Alert triggers if drift exceeds ±10% threshold.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-8">
              <div className="h-64 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={allocationData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {allocationData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                  <span className="text-3xl font-serif font-bold text-primary">55%</span>
                  <span className="text-xs text-muted-foreground font-medium uppercase">Equity</span>
                </div>
              </div>

              <div className="space-y-4 pt-2">
                <div className="grid grid-cols-4 text-xs font-medium text-muted-foreground border-b pb-2">
                  <span className="col-span-2">Asset Class</span>
                  <span>Current</span>
                  <span>MAST Target</span>
                </div>
                {allocationData.map((row, i) => {
                  const targets: Record<string, number> = {
                    'Equity': 60,
                    'Fixed Income': 30,
                    'Alternatives': 5,
                    'Cash': 5,
                  };
                  const target = targets[row.name] || 0;
                  const drift = row.value - target;
                  const status = Math.abs(drift) > 10 ? 'critical' : Math.abs(drift) > 5 ? 'warning' : 'good';
                  
                  return (
                    <div key={i} className="grid grid-cols-4 items-center text-sm" data-testid={`drift-${row.name.toLowerCase().replace(' ', '-')}`}>
                      <div className="col-span-2 flex items-center gap-2">
                        <div className={`size-2 rounded-full ${status === 'critical' ? 'bg-red-500' : status === 'warning' ? 'bg-amber-500' : 'bg-green-500'}`} />
                        {row.name}
                      </div>
                      <div className="text-foreground font-medium">{row.value.toFixed(1)}%</div>
                      <div className="text-muted-foreground">{target}%</div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-6">
             <Card className="bg-slate-50 border-slate-200">
               <CardHeader className="pb-3">
                 <CardTitle className="text-base font-serif flex items-center gap-2">
                   <ShieldAlert className="size-4 text-slate-600" />
                   Attribution & Root Causes
                 </CardTitle>
               </CardHeader>
               <CardContent className="space-y-3">
                 <div>
                   <div className="flex justify-between text-sm mb-1.5">
                     <span>Concentration Risk (HHI)</span>
                     <span className="font-medium text-amber-600">0.18 (Moderate)</span>
                   </div>
                   <Progress value={45} className="h-2 bg-slate-200" />
                   <p className="text-xs text-muted-foreground mt-1">Tech sector overweight is primary driver.</p>
                 </div>
                 <div>
                   <div className="flex justify-between text-sm mb-1.5">
                     <span>Cash Drag Impact</span>
                     <span className="font-medium text-red-600">-1.2% Return</span>
                   </div>
                   <Progress value={85} className="h-2 bg-slate-200 [&>div]:bg-red-500" />
                   <p className="text-xs text-muted-foreground mt-1">Cash held vs Benchmark return difference.</p>
                 </div>
               </CardContent>
             </Card>

             <Card className="bg-blue-50/50 border-blue-100">
               <CardHeader className="pb-3">
                 <CardTitle className="text-base font-serif flex items-center gap-2">
                   <TrendingUp className="size-4 text-blue-600" />
                   Opportunities
                 </CardTitle>
               </CardHeader>
               <CardContent>
                 <ul className="space-y-3">
                   <li className="flex gap-3 text-sm">
                     <div className="size-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                     <span className="text-slate-700">Tax-loss harvesting: <strong>International Equity</strong> (~$12k loss).</span>
                   </li>
                   <li className="flex gap-3 text-sm">
                     <div className="size-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                     <span className="text-slate-700">Yield enhancement: Move excess cash to <strong>MMF yielding 4.8%</strong>.</span>
                   </li>
                 </ul>
               </CardContent>
             </Card>
          </div>
        </div>

        {/* AI Insight Cards */}
        <div className="col-span-4 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="size-2 rounded-full bg-sidebar-primary animate-pulse" />
            <h3 className="font-medium text-sm uppercase tracking-wide text-sidebar-primary">Bionic Insights</h3>
          </div>

          {criticalInsights.length > 0 ? (
            criticalInsights.map((insight) => (
              <Card key={insight.id} className="border-l-4 border-l-red-500 shadow-md relative overflow-hidden group" data-testid={`insight-${insight.id}`}>
                <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                  <AlertCircle className="size-24 text-red-500" />
                </div>
                <CardHeader className="pb-2">
                  <Badge variant="destructive" className="w-fit mb-2">{insight.type}</Badge>
                  <CardTitle className="text-lg font-serif">{insight.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">{insight.description}</p>
                  {insight.impact && (
                    <div className="bg-red-50 p-3 rounded-md border border-red-100">
                      <p className="text-xs font-medium text-red-800 mb-1">Impact Analysis</p>
                      <div className="text-sm text-red-900">{insight.impact}</div>
                    </div>
                  )}
                  {insight.confidence && (
                    <div className="text-xs text-muted-foreground">
                      Confidence: {insight.confidence}%
                    </div>
                  )}
                </CardContent>
                {insight.actionable && (
                  <CardFooter>
                    <Button className="w-full bg-red-600 hover:bg-red-700 text-white" data-testid={`button-action-${insight.id}`}>
                      Take Action
                    </Button>
                  </CardFooter>
                )}
              </Card>
            ))
          ) : null}

          {warningInsights.slice(0, 2).map((insight) => (
            <Card key={insight.id} className="border-l-4 border-l-amber-500 shadow-md" data-testid={`insight-${insight.id}`}>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                    {insight.type}
                  </Badge>
                  {insight.confidence && (
                    <span className="text-xs font-mono text-muted-foreground">
                      Confidence: {insight.confidence}%
                    </span>
                  )}
                </div>
                <CardTitle className="text-lg font-serif mt-2">{insight.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">{insight.description}</p>
                {insight.impact && (
                  <div className="text-xs text-amber-800 bg-amber-50 p-2 rounded">
                    {insight.impact}
                  </div>
                )}
              </CardContent>
              {insight.actionable && (
                <CardFooter>
                  <Button variant="outline" className="w-full" data-testid={`button-action-${insight.id}`}>
                    Review Details
                  </Button>
                </CardFooter>
              )}
            </Card>
          ))}

          {insights.length === 0 && (
            <Card className="border-l-4 border-l-green-500 shadow-md">
              <CardContent className="p-6 text-center">
                <p className="text-sm text-muted-foreground">
                  No critical insights at this time. Portfolio is performing well.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
