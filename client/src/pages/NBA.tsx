import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Phone, Mail, Calendar, ArrowUpRight, Zap } from 'lucide-react';

const nbaData = [
  {
    client: "Eleanor Sterling",
    aum: "$4.2M",
    action: "Rebalance Cash",
    reason: "Cash drag > 5%. Market rally expected.",
    uplift: "+1.2%",
    urgency: "High",
    initials: "ES"
  },
  {
    client: "Marcus Chen",
    aum: "$12.5M",
    action: "Tax Loss Harvest",
    reason: "Realize losses in Int'l Equity before year-end.",
    uplift: "+$45k Tax",
    urgency: "Medium",
    initials: "MC"
  },
  {
    client: "Sarah Jenkins",
    aum: "$2.1M",
    action: "Bond Maturity",
    reason: "Treasury ladder maturing next week. Reinvest.",
    uplift: "Maintenance",
    urgency: "High",
    initials: "SJ"
  },
  {
    client: "Dr. Aris Thorne",
    aum: "$8.8M",
    action: "New Product Fit",
    reason: "High affinity for Green Energy Fund launching.",
    uplift: "Relationship",
    urgency: "Low",
    initials: "AT"
  }
];

export default function NBA() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-serif font-bold text-primary">Next Best Actions</h1>
        <p className="text-muted-foreground mt-1">Prioritized work queue to maximize client value.</p>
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
                   {item.urgency === 'High' && (
                     <span className="absolute -top-1 -right-1 flex h-4 w-4">
                       <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                       <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 border-2 border-white"></span>
                     </span>
                   )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between mb-1">
                    <h3 className="font-bold text-primary truncate">{item.client}</h3>
                    <span className="text-sm text-muted-foreground font-mono">{item.aum}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={item.urgency === 'High' ? 'destructive' : 'secondary'} className="text-[10px] h-5 px-1.5">
                      {item.action}
                    </Badge>
                    <p className="text-sm text-muted-foreground truncate">{item.reason}</p>
                  </div>
                </div>

                <div className="text-right flex-shrink-0 pl-4 border-l">
                  <div className="text-xs text-muted-foreground uppercase">Exp. Uplift</div>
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
                <Zap className="size-4 fill-current" /> AI Action Plan
              </div>
              <CardTitle className="font-serif text-xl">Rebalance Cash Position</CardTitle>
              <CardDescription>for Eleanor Sterling</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Suggested Script</h4>
                <div className="p-3 bg-white rounded-md border border-slate-200 text-sm text-slate-700 italic relative">
                  <span className="absolute -left-1 -top-1 text-2xl text-slate-300">"</span>
                  Hi Eleanor, I was reviewing the portfolio and noticed our cash position has drifted higher than we planned. Given the recent market signals, I recommend we put that to work...
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-medium">Best Channel & Time</h4>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" className="justify-start gap-2 bg-white hover:bg-slate-50">
                    <Phone className="size-4 text-green-600" /> Phone
                  </Button>
                  <Button variant="outline" className="justify-start gap-2 bg-white hover:bg-slate-50 opacity-50">
                    <Mail className="size-4" /> Email
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">AI Prediction: Highest connection probability today between <span className="font-medium text-foreground">2:00 PM - 4:00 PM</span>.</p>
              </div>

              <div className="pt-4 border-t">
                 <Button className="w-full gap-2 bg-sidebar-primary hover:bg-sidebar-primary/90 text-white shadow-md">
                   <Calendar className="size-4" /> Schedule Outreach
                 </Button>
              </div>

            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
