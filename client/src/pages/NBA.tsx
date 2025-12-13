import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Phone, Mail, Calendar, Zap, TrendingUp, AlertOctagon, Ban, MousePointerClick } from 'lucide-react';

const nbaData = [
  {
    client: "Eleanor Sterling",
    aum: "$4.2M",
    action: "Churn Risk Alert",
    reason: "Large withdrawal (>10% AUM) detected yesterday.",
    uplift: "Save AUM",
    score: 92,
    urgency: "Critical",
    initials: "ES",
    icon: AlertOctagon
  },
  {
    client: "Marcus Chen",
    aum: "$12.5M",
    action: "Upsell Opportunity",
    reason: "High page view count on 'Private Credit' fact sheet.",
    uplift: "+$500k New Money",
    score: 78,
    urgency: "High",
    initials: "MC",
    icon: MousePointerClick
  },
  {
    client: "Sarah Jenkins",
    aum: "$2.1M",
    action: "Deposit Stopped",
    reason: "Recurring monthly deposit failed/stopped.",
    uplift: "Retain Flow",
    score: 65,
    urgency: "Medium",
    initials: "SJ",
    icon: Ban
  },
  {
    client: "Dr. Aris Thorne",
    aum: "$8.8M",
    action: "Portfolio Drift",
    reason: "Equity weight drifted >10% from MAST target.",
    uplift: "Rebalance",
    score: 45,
    urgency: "Low",
    initials: "AT",
    icon: TrendingUp
  }
];

export default function NBA() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-serif font-bold text-primary">Next Best Actions</h1>
        <p className="text-muted-foreground mt-1">Prioritized by Urgency Score = (Churn Prob × Value at Risk) + (Upsell Prob × Revenue)</p>
      </div>

      <div className="grid grid-cols-12 gap-8">
        
        {/* List */}
        <div className="col-span-8 space-y-3">
          {nbaData.map((item, i) => (
            <Card key={i} className={`cursor-pointer transition-all hover:shadow-md hover:border-sidebar-primary/50 group ${i === 0 ? 'ring-2 ring-sidebar-primary ring-offset-2' : ''}`}>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="flex-shrink-0 relative">
                   <Avatar className="size-12 border">
                     <AvatarFallback className="bg-slate-100 text-slate-700 font-serif">{item.initials}</AvatarFallback>
                   </Avatar>
                   {item.urgency === 'Critical' && (
                     <span className="absolute -top-1 -right-1 flex h-4 w-4">
                       <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                       <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 border-2 border-white"></span>
                     </span>
                   )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between mb-1">
                    <h3 className="font-bold text-primary truncate">{item.client}</h3>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-sidebar-primary bg-sidebar-primary/10 px-1.5 py-0.5 rounded">Score: {item.score}</span>
                      <span className="text-sm text-muted-foreground font-mono">{item.aum}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={item.urgency === 'Critical' ? 'destructive' : item.urgency === 'High' ? 'default' : 'secondary'} className="text-[10px] h-5 px-1.5 gap-1">
                      <item.icon className="size-3" />
                      {item.action}
                    </Badge>
                    <p className="text-sm text-muted-foreground truncate">{item.reason}</p>
                  </div>
                </div>

                <div className="text-right flex-shrink-0 pl-4 border-l">
                  <div className="text-xs text-muted-foreground uppercase">Opportunity</div>
                  <div className="font-bold text-green-600">{item.uplift}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Detail Panel for Selected Item */}
        <div className="col-span-4">
          <Card className="h-full border-t-4 border-t-sidebar-primary bg-slate-50/50">
            <CardHeader>
              <div className="flex items-center gap-2 text-sidebar-primary text-sm font-bold uppercase tracking-wide mb-2">
                <Zap className="size-4 fill-current" /> Bionic Insight
              </div>
              <CardTitle className="font-serif text-xl">Churn Risk Alert</CardTitle>
              <CardDescription>for Eleanor Sterling</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Suggested Script (Opening/Rationale/Close)</h4>
                <div className="p-4 bg-white rounded-md border border-slate-200 text-sm text-slate-700 relative space-y-3">
                  <p><span className="font-bold text-primary block text-xs uppercase mb-1">Opening</span>"Hi Eleanor, I noticed a significant withdrawal yesterday and wanted to check if everything is okay with your liquidity needs?"</p>
                  <p><span className="font-bold text-primary block text-xs uppercase mb-1">Rationale</span>"If this is for a planned expense, we might have more tax-efficient ways to fund it than selling these specific holdings."</p>
                  <p><span className="font-bold text-primary block text-xs uppercase mb-1">Close</span>"Can we spare 5 minutes to review your cash flow strategy?"</p>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-medium">Best Channel & Time</h4>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" className="justify-start gap-2 bg-white hover:bg-slate-50 border-green-200 text-green-700">
                    <Phone className="size-4" /> Call Now
                  </Button>
                  <Button variant="outline" className="justify-start gap-2 bg-white hover:bg-slate-50 opacity-50">
                    <Mail className="size-4" /> Email
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">AI Prediction: High probability of answer. Client is active on mobile app currently.</p>
              </div>

              <div className="pt-4 border-t">
                 <Button className="w-full gap-2 bg-sidebar-primary hover:bg-sidebar-primary/90 text-white shadow-md">
                   <Calendar className="size-4" /> Schedule Review
                 </Button>
              </div>

            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
