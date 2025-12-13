import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ArrowRight, Check, Info, AlertTriangle, Sparkles, CheckCircle2 } from 'lucide-react';

export default function PortfolioBuilder() {
  const [risk, setRisk] = useState([65]);
  const [amount, setAmount] = useState(1000000);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary">Portfolio Builder</h1>
          <p className="text-muted-foreground mt-1">Co-create suitable portfolios aligned to house view.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">Save Draft</Button>
          <Button className="bg-sidebar-primary hover:bg-sidebar-primary/90 text-white">Generate Proposal</Button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6 h-[calc(100vh-12rem)]">
        
        {/* Left: Inputs */}
        <Card className="col-span-3 h-full flex flex-col">
          <CardHeader>
            <CardTitle className="font-serif">Constraints</CardTitle>
            <CardDescription>Define boundaries</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8 flex-1">
            <div className="space-y-4">
              <div className="flex justify-between">
                <Label>Risk Tolerance</Label>
                <span className="text-sm font-medium bg-muted px-2 py-0.5 rounded">{risk[0]}/100</span>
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
              <Label>Investment Amount</Label>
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

            <div className="space-y-2">
              <Label>Time Horizon</Label>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm" className="justify-start font-normal">{'<'} 3 Years</Button>
                <Button variant="outline" size="sm" className="justify-start font-normal">3-7 Years</Button>
                <Button variant="outline" size="sm" className="justify-start font-normal">7-15 Years</Button>
                <Button variant="default" size="sm" className="justify-start font-normal bg-primary text-primary-foreground">15+ Years</Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Objective</Label>
              <div className="space-y-2">
                {['Capital Preservation', 'Income Generation', 'Balanced Growth', 'Aggressive Growth', 'ESG / Impact'].map((obj) => (
                  <div key={obj} className="flex items-center space-x-2">
                    <div className={`size-4 rounded-full border border-primary flex items-center justify-center ${obj.includes('Balanced') ? 'bg-primary' : ''}`}>
                      {obj.includes('Balanced') && <div className="size-2 rounded-full bg-white" />}
                    </div>
                    <span className="text-sm">{obj}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Center: Model Selection */}
        <div className="col-span-5 space-y-4">
          <Tabs defaultValue="house" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="house">House Models</TabsTrigger>
              <TabsTrigger value="custom">Custom Build</TabsTrigger>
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
                        <h3 className="font-serif font-bold text-lg text-primary">Global Growth (Tier 3)</h3>
                        <p className="text-sm text-muted-foreground">Equity-focused with alts exposure</p>
                      </div>
                      <Badge variant="outline" className="bg-white">Risk: 65</Badge>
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
                        <div className="text-xs text-muted-foreground">Fees</div>
                        <div className="font-bold text-slate-700">0.65%</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Other Models */}
              {[
                { name: 'Balanced Income', risk: 45, desc: 'Yield focus with capital protection' },
                { name: 'ESG Leaders', risk: 70, desc: 'Sustainable growth focus' },
                { name: 'Conservative Core', risk: 30, desc: 'Capital preservation priority' }
              ].map((model) => (
                <Card key={model.name} className="cursor-pointer hover:border-primary/50 transition-colors">
                  <CardContent className="p-4 flex justify-between items-center">
                    <div>
                      <h3 className="font-serif font-medium text-foreground">{model.name}</h3>
                      <p className="text-xs text-muted-foreground">{model.desc}</p>
                    </div>
                    <Badge variant="secondary">Risk: {model.risk}</Badge>
                  </CardContent>
                </Card>
              ))}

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
                <Info className="size-3" /> Rationale
              </h4>
              <p className="text-sm text-blue-900 leading-relaxed">
                Matches client's "Legacy" horizon. Overweight <span className="font-medium">Private Credit</span> to capture illiquidity premium, while maintaining <span className="font-medium">Global Equity</span> core for inflation protection.
              </p>
            </div>

            {/* Allocation List */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-muted-foreground">Proposed Holdings</h4>
              
              {[
                { name: 'Vanguard Total World Stock', w: '45%', type: 'Equity' },
                { name: 'BlackRock Strat. Income', w: '20%', type: 'Fixed Income' },
                { name: 'Blackstone Private Cred', w: '15%', type: 'Alts' },
                { name: 'State Street Gold Trust', w: '5%', type: 'Commodities' },
                { name: 'Govt Money Market', w: '15%', type: 'Cash' },
              ].map((item, i) => (
                <div key={i} className="flex justify-between items-center text-sm p-2 bg-white rounded border border-slate-100 shadow-sm">
                  <div className="flex flex-col">
                    <span className="font-medium">{item.name}</span>
                    <span className="text-[10px] text-muted-foreground uppercase">{item.type}</span>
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
