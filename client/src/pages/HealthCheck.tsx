import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, ArrowRight, RefreshCw, ShieldAlert, TrendingUp } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const allocationData = [
  { name: 'Equity', value: 55, color: 'var(--chart-1)' },
  { name: 'Fixed Income', value: 25, color: 'var(--chart-2)' },
  { name: 'Alternatives', value: 10, color: 'var(--chart-3)' },
  { name: 'Cash', value: 10, color: 'var(--muted)' },
];

export default function HealthCheck() {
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
        {[
          { label: 'Total AUM', value: '$4.24M', sub: '+3.2% YTD', positive: true },
          { label: 'Sharpe Ratio', value: '1.2', sub: 'Top Decile', positive: true },
          { label: 'Alpha', value: '-0.4%', sub: 'vs Benchmark', positive: false },
          { label: 'Risk Score', value: '65', sub: 'Target: 60', color: 'text-amber-600' },
          { label: 'Max Drawdown', value: '-12.4%', sub: 'High Risk', color: 'text-red-600' },
        ].map((kpi, i) => (
          <Card key={i} className="border-l-4 border-l-primary/10 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{kpi.label}</p>
              <div className={`text-2xl font-serif font-bold mt-1 ${kpi.color || 'text-primary'}`}>{kpi.value}</div>
              <div className={`text-xs mt-1 font-medium ${kpi.positive ? 'text-green-600' : kpi.positive === false ? 'text-red-600' : 'text-muted-foreground'}`}>
                {kpi.sub}
              </div>
            </CardContent>
          </Card>
        ))}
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
                  <span>MAST Target</span>
                  <span>Drift</span>
                </div>
                {[
                  { name: 'Equity', target: 60, current: 55, drift: -5, status: 'warning' },
                  { name: 'Fixed Income', target: 30, current: 25, drift: -5, status: 'warning' },
                  { name: 'Alternatives', target: 5, current: 10, drift: +5, status: 'good' },
                  { name: 'Cash', target: 5, current: 20, drift: +15, status: 'critical' },
                ].map((row, i) => (
                  <div key={i} className="grid grid-cols-4 items-center text-sm">
                    <div className="col-span-2 flex items-center gap-2">
                      <div className={`size-2 rounded-full ${row.status === 'critical' ? 'bg-red-500' : row.status === 'warning' ? 'bg-amber-500' : 'bg-green-500'}`} />
                      {row.name}
                    </div>
                    <div className="text-muted-foreground">{row.target}%</div>
                    <div className={`font-medium ${row.status === 'critical' ? 'text-red-600' : row.status === 'warning' ? 'text-amber-600' : 'text-green-600'}`}>
                      {row.drift > 0 ? '+' : ''}{row.drift}%
                      {Math.abs(row.drift) > 10 && <span className="ml-2 text-[10px] bg-red-100 text-red-600 px-1 rounded">ALERT</span>}
                    </div>
                  </div>
                ))}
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

          <Card className="border-l-4 border-l-red-500 shadow-md relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
              <AlertCircle className="size-24 text-red-500" />
            </div>
            <CardHeader className="pb-2">
              <Badge variant="destructive" className="w-fit mb-2">Drift {'>'} 10%</Badge>
              <CardTitle className="text-lg font-serif">Excess Cash Drag</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Cash position is <strong className="text-foreground">15% above MAST target</strong>.
              </p>
              <div className="bg-red-50 p-3 rounded-md border border-red-100">
                <p className="text-xs font-medium text-red-800 mb-1">Impact Analysis</p>
                <div className="flex justify-between text-sm text-red-900">
                  <span>Return Drag</span>
                  <span className="font-bold">-1.2%</span>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full bg-red-600 hover:bg-red-700 text-white">Rebalance Cash</Button>
            </CardFooter>
          </Card>

          <Card className="border-l-4 border-l-amber-500 shadow-md">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">MAST Deviation</Badge>
                <span className="text-xs font-mono text-muted-foreground">Confidence: 94%</span>
              </div>
              <CardTitle className="text-lg font-serif mt-2">Risk Profile Drift</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Drifted to <span className="underline decoration-dotted">Conservative</span>. Client target is <span className="font-medium text-foreground">Growth</span>.
              </p>
            </CardContent>
            <CardFooter>
               <Button variant="outline" className="w-full">Schedule Review Call</Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
