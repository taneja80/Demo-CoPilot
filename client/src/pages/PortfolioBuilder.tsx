import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ArrowRight, Check, Info, AlertTriangle, Sparkles, CheckCircle2, RotateCcw, PlusCircle } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

export default function PortfolioBuilder() {
  const [risk, setRisk] = useState([65]);
  const [amount, setAmount] = useState(1000000);
  const [mode, setMode] = useState('rebalance');

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary">MAST Portfolio Builder</h1>
          <p className="text-muted-foreground mt-1">Build portfolios aligned with Manulife's House View.</p>
        </div>
        <div className="flex gap-3">
          <div className="bg-muted p-1 rounded-lg flex items-center">
            <Button 
              variant={mode === 'new' ? 'default' : 'ghost'} 
              size="sm" 
              onClick={() => setMode('new')}
              className="gap-2"
            >
              <PlusCircle className="size-4" /> New Money
            </Button>
            <Button 
              variant={mode === 'rebalance' ? 'default' : 'ghost'} 
              size="sm" 
              onClick={() => setMode('rebalance')}
              className="gap-2"
            >
              <RotateCcw className="size-4" /> Rebalance
            </Button>
          </div>
          <Button className="bg-sidebar-primary hover:bg-sidebar-primary/90 text-white">Generate Proposal</Button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6 h-[calc(100vh-12rem)]">
        
        {/* Left: Inputs */}
        <Card className="col-span-3 h-full flex flex-col">
          <CardHeader>
            <CardTitle className="font-serif">Constraints</CardTitle>
            <CardDescription>Risk x Horizon Grid Inputs</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8 flex-1">
            <div className="space-y-4">
              <div className="flex justify-between">
                <Label>Risk Tolerance (1-5)</Label>
                <span className="text-sm font-medium bg-muted px-2 py-0.5 rounded">Level {Math.ceil(risk[0]/20)}</span>
              </div>
              <Slider 
                value={risk} 
                onValueChange={setRisk} 
                max={100} 
                step={1} 
                className="[&>.absolute]:bg-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Conservative</span>
                <span>Aggressive</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Time Horizon</Label>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm" className="justify-start font-normal">Short</Button>
                <Button variant="outline" size="sm" className="justify-start font-normal">Medium</Button>
                <Button variant="default" size="sm" className="justify-start font-normal bg-primary text-primary-foreground">Long (15+)</Button>
              </div>
            </div>

            {mode === 'new' && (
              <div className="space-y-2 animate-in fade-in">
                <Label>New Investment Amount</Label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-muted-foreground">$</span>
                  <input 
                    type="number" 
                    className="w-full h-10 pl-7 pr-3 rounded-md border border-input bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Center: Model Selection */}
        <div className="col-span-5 space-y-4">
          <Tabs defaultValue="house" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="house">MAST Models</TabsTrigger>
              <TabsTrigger value="custom">Flex-Edit Mode</TabsTrigger>
            </TabsList>
            <TabsContent value="house" className="mt-4 space-y-4">
              
              {/* Recommended Model */}
              <div className="relative">
                <div className="absolute -top-3 left-4 bg-sidebar-primary text-white text-xs px-2 py-0.5 rounded shadow-sm z-10 flex items-center gap-1">
                   <Sparkles className="size-3" /> AI Recommended
                </div>
                <Card className="border-2 border-sidebar-primary/50 bg-sidebar-primary/5 cursor-pointer hover:bg-sidebar-primary/10 transition-colors">
                  <CardContent className="p-4 pt-6">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-serif font-bold text-lg text-primary">MAST Model 5: Stable Income</h3>
                        <p className="text-sm text-muted-foreground">Equity-focused with alts exposure</p>
                      </div>
                      <Badge variant="outline" className="bg-white">Risk: Level 3</Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-4">
                      <div className="text-center p-2 bg-white/50 rounded">
                        <div className="text-xs text-muted-foreground">Exp. Return</div>
                        <div className="font-bold text-green-700">7.8%</div>
                      </div>
                      <div className="text-center p-2 bg-white/50 rounded">
                        <div className="text-xs text-muted-foreground">Yield</div>
                        <div className="font-bold text-primary">2.1%</div>
                      </div>
                      <div className="text-center p-2 bg-white/50 rounded">
                        <div className="text-xs text-muted-foreground">Sharpe</div>
                        <div className="font-bold text-slate-700">1.2</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Other Models */}
              {[
                { name: 'MAST Model 3: Balanced', risk: 'Level 2', desc: 'Yield focus with capital protection' },
                { name: 'MAST Model 7: Growth', risk: 'Level 4', desc: 'Sustainable growth focus' },
              ].map((model) => (
                <Card key={model.name} className="cursor-pointer hover:border-primary/50 transition-colors">
                  <CardContent className="p-4 flex justify-between items-center">
                    <div>
                      <h3 className="font-serif font-medium text-foreground">{model.name}</h3>
                      <p className="text-xs text-muted-foreground">{model.desc}</p>
                    </div>
                    <Badge variant="secondary">{model.risk}</Badge>
                  </CardContent>
                </Card>
              ))}

            </TabsContent>
            
            <TabsContent value="custom">
              <Card>
                <CardContent className="p-4 space-y-4">
                  <div className="bg-amber-50 p-3 rounded text-xs text-amber-800 flex gap-2">
                    <AlertTriangle className="size-4 shrink-0" />
                    Flex-Edit Mode: You can adjust weights ±15% from the model. Total must equal 100%.
                  </div>
                  {/* Mock Sliders for custom edit */}
                  <div className="space-y-3">
                     <div className="space-y-1">
                       <div className="flex justify-between text-sm">
                         <span>Equity</span>
                         <span>55%</span>
                       </div>
                       <Slider defaultValue={[55]} max={70} min={40} />
                     </div>
                     <div className="space-y-1">
                       <div className="flex justify-between text-sm">
                         <span>Fixed Income</span>
                         <span>30%</span>
                       </div>
                       <Slider defaultValue={[30]} max={45} min={15} />
                     </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right: AI Proposal Preview */}
        <Card className="col-span-4 bg-slate-50 border-slate-200 h-full flex flex-col">
          <CardHeader className="bg-white border-b border-slate-100">
            <CardTitle className="font-serif text-base">Allocation Preview</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-4 space-y-6">
            
            {/* Rationale */}
            <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
              <h4 className="text-xs font-bold text-blue-800 uppercase mb-1 flex items-center gap-1">
                <Info className="size-3" /> GenAI Rationale
              </h4>
              <p className="text-sm text-blue-900 leading-relaxed">
                Matches client's "Legacy" horizon. Overweight <span className="font-medium">Private Credit</span> to capture illiquidity premium, while maintaining <span className="font-medium">Global Equity</span> core for inflation protection.
              </p>
            </div>

            {/* Allocation List */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-muted-foreground">
                {mode === 'rebalance' ? 'Proposed Trades' : 'Buy Orders'}
              </h4>
              
              {[
                { name: 'Vanguard Total World Stock', w: '45%', type: 'Buy' },
                { name: 'BlackRock Strat. Income', w: '20%', type: 'Buy' },
                { name: 'Govt Money Market', w: '15%', type: 'Sell' },
              ].map((item, i) => (
                <div key={i} className="flex justify-between items-center text-sm p-2 bg-white rounded border border-slate-100 shadow-sm">
                  <div className="flex flex-col">
                    <span className="font-medium">{item.name}</span>
                    <span className={`text-[10px] uppercase font-bold ${item.type === 'Sell' ? 'text-red-600' : 'text-green-600'}`}>{item.type}</span>
                  </div>
                  <span className="font-bold text-primary">{item.w}</span>
                </div>
              ))}
            </div>

            {/* Suitability Flag */}
            <div className="flex items-center gap-2 p-2 rounded bg-green-50 border border-green-100 text-green-800 text-xs">
              <CheckCircle2 className="size-4" />
              <span>Suitability Check Passed</span>
            </div>

          </CardContent>
        </Card>

      </div>
    </div>
  );
}
