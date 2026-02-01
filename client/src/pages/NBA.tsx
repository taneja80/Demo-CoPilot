import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Phone, Mail, Calendar, Zap, TrendingUp, AlertOctagon, Ban, MousePointerClick, Rocket, PieChart, Wallet, CheckCircle2, ArrowRight, AlertTriangle, Coins } from 'lucide-react';
import { api } from '@/lib/api';
import { Action } from '@shared/schema';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';

const iconMap: Record<string, any> = {
  withdrawal: AlertOctagon,
  engagement: MousePointerClick,
  deposit_stop: Ban,
  drift: PieChart,
  fund_launch: Rocket,
  investment_topup: Wallet,
  churn_risk: AlertTriangle,
  tax_harvest: Coins,
};

export default function NBA() {
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const filterParam = searchParams.get('filter');
  const [filter, setFilter] = useState<'all' | 'critical' | 'opportunity'>((filterParam as any) || 'all');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const { toast } = useToast();

  const { data: actions, isLoading } = useQuery({
    queryKey: ['actions'],
    queryFn: api.getActions,
  });

  const { data: clients } = useQuery({
    queryKey: ['clients'],
    queryFn: api.getClients,
  });
  // MOCK INJECTION: Inject high-value ML triggers to demonstrate specific user request
  console.log("Mocking ML Actions for demo...");
  const mockMLActions = [
    {
      id: 999,
      clientId: 1,
      trigger: 'churn_risk',
      action: 'Silent Attrition Risk',
      reason: 'Client login frequency dropped 60%. Withdrawals increased. High risk of churn.',
      urgency: 'critical',
      urgencyScore: 99,
      uplift: 'Prevent $50k Outflow',
      client: clients?.find(c => c.id === 1),
      icon: AlertTriangle,
      category: 'critical',
      script: {
        opening: "I noticed we haven't connected in a while, and I wanted to check in personally.",
        rationale: "Your account activity suggests you might have some concerns. I'd love to understand how we can better serve you.",
        close: "Can we schedule a call this week to discuss your needs?"
      }
    },
    {
      id: 998,
      clientId: 2,
      trigger: 'tax_harvest',
      action: 'Tax Harvesting Opportunity',
      reason: 'Client has significant unrealized losses in Fixed Income that can offset Equity gains.',
      urgency: 'medium',
      urgencyScore: 60,
      uplift: 'Save $3,200 Tax',
      client: clients?.find(c => c.id === 2),
      icon: Coins,
      category: 'opportunity',
      script: {
        opening: "I've identified a tax optimization opportunity in your portfolio.",
        rationale: "By strategically selling some underperforming bonds and reinvesting, we can offset your capital gains and save approximately $3,200 in taxes.",
        close: "Would you like me to prepare a detailed proposal for this tax-loss harvesting strategy?"
      }
    }
  ];

  // Cast to any to avoid strict schema validation for these mock prototype items
  const processedActions = [...(actions?.map(action => ({
    ...action,
    client: clients?.find(c => c.id === action.clientId),
    icon: iconMap[action.trigger || ''] || TrendingUp,
    category: action.urgency === 'critical' || action.urgency === 'high' ? 'critical' : 'opportunity'
  })) || []), ...mockMLActions].sort((a, b) => b.urgencyScore - a.urgencyScore) as any[];

  const filteredActions = processedActions.filter(a =>
    filter === 'all' ? true : a.category === filter
  );

  const selectedAction = selectedId
    ? processedActions.find(a => a.id === selectedId)
    : filteredActions[0];

  const handleQuickAction = (action: any) => {
    if (action.trigger === 'drift') {
      setLocation('/plan?tab=goals');
    } else if (action.trigger === 'investment_topup') {
      setLocation('/plan?tab=goals');
    }
  };

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading specific insights...</div>;

  if (processedActions.length === 0) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center text-center space-y-4">
        <div className="h-24 w-24 bg-green-50 rounded-full flex items-center justify-center">
          <CheckCircle2 className="h-12 w-12 text-green-500" />
        </div>
        <h2 className="text-2xl font-bold">All Caught Up!</h2>
        <p className="text-muted-foreground max-w-md">
          Great job! You've addressed all pending client alerts. Review your dashboard for any new signals.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 h-[calc(100vh-80px)] flex flex-col">
      {/* Header */}
      <div className="flex-none flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary">Next Best Action</h1>
          <p className="text-muted-foreground mt-1">AI-driven recommendations prioritized by impact.</p>
        </div>
        <div className="flex justify-between items-center mb-6">
          <Tabs
            defaultValue={filter}
            className="w-[400px]"
            onValueChange={(val) => {
              setFilter(val as any);
              const newParams = new URLSearchParams(window.location.search);
              newParams.set('filter', val);
              setLocation(`/nba?${newParams.toString()}`);
            }}
          >
            <TabsList>
              <TabsTrigger value="all">All Actions</TabsTrigger>
              <TabsTrigger value="critical" className="data-[state=active]:bg-red-100 data-[state=active]:text-red-900">Critical</TabsTrigger>
              <TabsTrigger value="opportunity" className="data-[state=active]:bg-blue-100 data-[state=active]:text-blue-900">Opportunities</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-h-0 grid grid-cols-12 gap-8">

        {/* List Column */}
        <div className="col-span-12 md:col-span-5 flex flex-col min-h-0">
          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-3 pb-8">
              {filteredActions.map((item) => (
                <Card
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  className={`cursor-pointer transition-all border-l-4 hover:shadow-md ${selectedAction?.id === item.id
                    ? 'border-l-primary ring-1 ring-primary/20 bg-accent/50'
                    : item.urgency === 'critical' ? 'border-l-red-500' : 'border-l-transparent'
                    }`}
                >
                  <CardContent className="p-4 flex items-start gap-3">
                    <Avatar className="h-10 w-10 border mt-1">
                      <AvatarFallback className="text-xs bg-muted">{item.client?.initials}</AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="font-semibold truncate">{item.client?.name}</h3>
                        <Badge variant={item.urgency === 'critical' ? 'destructive' : 'secondary'} className="text-[10px] h-5">
                          {item.urgencyScore}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-2 mb-1">
                        <item.icon className={`h-3 w-3 ${item.urgency === 'critical' ? 'text-red-500' : 'text-primary'}`} />
                        <span className="text-xs font-medium text-foreground/80">{item.action}</span>
                      </div>

                      <p className="text-xs text-muted-foreground line-clamp-2">{item.reason}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Detail Column */}
        <div className="hidden md:block col-span-7 h-full">
          {selectedAction ? (
            <Card className="h-full flex flex-col border-t-4 border-t-primary bg-slate-50/50 overflow-hidden">
              <CardHeader className="flex-none bg-white border-b pb-6">
                <div className="flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-wider mb-3">
                  <Zap className="h-3 w-3 fill-current" /> AI Analysis
                </div>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-2xl font-serif mb-1">{selectedAction.action}</CardTitle>
                    <CardDescription className="text-base">for {selectedAction.client?.name}</CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-medium text-muted-foreground uppercase">Expected Impact</div>
                    <div className="text-xl font-bold text-emerald-600">{selectedAction.uplift}</div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="flex-1 overflow-y-auto p-6 space-y-8">
                {/* Context */}
                <div className="bg-white p-4 rounded-lg border shadow-sm">
                  <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    Why this action now?
                  </h4>
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    {selectedAction.reason}. This alert was triggered by {selectedAction.trigger === 'drift' ? 'portfolio monitoring algorithms detecting asset allocation drift.' : 'predictive models identifying a high-value opportunity.'}
                  </p>
                </div>

                {/* Script */}
                <div>
                  <h4 className="text-sm font-semibold mb-3">Conversation Guide</h4>
                  <div className="space-y-4">
                    <div className="relative pl-4 border-l-2 border-primary/30">
                      <span className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">Opening</span>
                      <p className="text-sm italic">"{(selectedAction.script as any)?.opening}"</p>
                    </div>
                    <div className="relative pl-4 border-l-2 border-primary/30">
                      <span className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">Rationale</span>
                      <p className="text-sm italic">"{(selectedAction.script as any)?.rationale}"</p>
                    </div>
                    <div className="relative pl-4 border-l-2 border-primary/30">
                      <span className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">Closing</span>
                      <p className="text-sm italic">"{(selectedAction.script as any)?.close}"</p>
                    </div>
                  </div>
                </div>
              </CardContent>

              <CardFooter className="flex-none bg-white border-t p-4 grid grid-cols-2 gap-4">
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 gap-2"
                    onClick={() => {
                      toast({ title: "Initiating Call", description: `Calling ${selectedAction.client?.name}...` });
                      window.location.href = `tel:+639171234567`;
                    }}
                  >
                    <Phone className="h-4 w-4" /> Call
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 gap-2"
                    onClick={() => {
                      toast({ title: "Opening Mail Client", description: `Drafting email to ${selectedAction.client?.name}...` });
                      window.location.href = `mailto:client@example.com?subject=Portfolio Review&body=${encodeURIComponent("Dear " + selectedAction.client?.name + ",\n\n" + (selectedAction.script as any)?.opening)}`;
                    }}
                  >
                    <Mail className="h-4 w-4" /> Email
                  </Button>
                </div>

                {(selectedAction.trigger === 'drift' || selectedAction.trigger === 'investment_topup') ? (
                  <Button size="sm" className="w-full gap-2" onClick={() => handleQuickAction(selectedAction)}>
                    Prepare Proposal <ArrowRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    className="w-full gap-2"
                    onClick={() => {
                      toast({ title: "Meeting Request Sent", description: "Calendar invite sent to client for next Tuesday.", duration: 3000 });
                    }}
                  >
                    <Calendar className="h-4 w-4" /> Schedule Review
                  </Button>
                )}
              </CardFooter>
            </Card>
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground border rounded-lg border-dashed">
              Select an action to view details
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
