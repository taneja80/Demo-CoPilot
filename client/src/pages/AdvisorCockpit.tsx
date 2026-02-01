import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button, buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
    Phone, Mail, Calendar, Zap, TrendingUp, AlertOctagon, Ban,
    MousePointerClick, Rocket, PieChart, Wallet, CheckCircle2,
    ArrowRight, AlertTriangle, Coins, Sun, CloudSun, Coffee,
    Search, Users
} from 'lucide-react';
import { api } from '@/lib/api';
import { useLocation, Link } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useMarket } from '@/contexts/MarketContext';

// -----------------------------------------------------------------------------
// Shared Logic (Ideally this would be in a shared utils file, but inlining for "Minimum Change")
// -----------------------------------------------------------------------------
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

export default function AdvisorCockpit() {
    const [, setLocation] = useLocation();
    const { toast } = useToast();
    const { formatCompactCurrency } = useMarket();
    const [searchTerm, setSearchTerm] = useState('');

    // -- Data Fetching (Reusing NBA Logic) --
    const { data: actions, isLoading } = useQuery({
        queryKey: ['actions'],
        queryFn: api.getActions,
    });

    const { data: clients } = useQuery({
        queryKey: ['clients'],
        queryFn: api.getClients,
    });

    const filteredClients = clients?.filter(client =>
        (client.name || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    // -- Mock ML Data Injection (Consistent with NBA.tsx) --
    // Ensure clients is defined before access to prevent crash
    const client1 = clients?.find(c => c.id === 1);
    const client2 = clients?.find(c => c.id === 2);

    const mockMLActions = [
        {
            id: 999,
            clientId: 1,
            trigger: 'churn_risk',
            action: 'Silent Attrition Risk',
            reason: 'Client login frequency dropped 60%. Withdrawals increased.',
            urgency: 'critical',
            urgencyScore: 99,
            uplift: 'Prevent $50k Outflow',
            client: client1,
            icon: AlertTriangle,
            category: 'critical',
            script: {
                opening: "I noticed we haven't connected in a while...",
                rationale: "Your activity suggests you might have concerns...",
                close: "Can we schedule a call this week?"
            }
        },
        {
            id: 998,
            clientId: 2,
            trigger: 'tax_harvest',
            action: 'Tax Harvesting Opportunity',
            reason: 'Unrealized losses in Fixed Income can offset Equity gains.',
            urgency: 'medium',
            urgencyScore: 60,
            uplift: 'Save $3,200 Tax',
            client: client2,
            icon: Coins,
            category: 'opportunity',
            script: {
                opening: "I've identified a tax optimization opportunity...",
                rationale: "Selling underperforming bonds can offset capital gains...",
                close: "Shall I prepare a proposal?"
            }
        }
    ];

    // Combine and Sort
    const processedActions = [...(actions?.map(action => ({
        ...action,
        client: clients?.find(c => c.id === action.clientId),
        icon: iconMap[action.trigger || ''] || TrendingUp,
        category: action.urgency === 'critical' || action.urgency === 'high' ? 'critical' : 'opportunity'
    })) || []), ...mockMLActions]
        .sort((a, b) => b.urgencyScore - a.urgencyScore)
        .slice(0, 3); // ONLY SHOW TOP 3 IN COCKPIT

    const handleQuickAction = (action: any) => {
        if (action.trigger === 'drift' || action.trigger === 'investment_topup') {
            setLocation('/plan?tab=goals');
        }
    };

    const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

    return (
        <div className="space-y-8 animate-in fade-in duration-500 min-h-screen pb-10">

            {/* --- Section 1: Header --- */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-primary flex items-center gap-2">
                        Advisor Cockpit
                    </h1>
                    <p className="text-muted-foreground mt-1">Good Morning, Alex. Here is your briefing for {today}.</p>
                </div>
                <div className="bg-slate-100 p-2 rounded-lg flex items-center gap-4 text-sm font-medium text-slate-600">
                    <div className="flex items-center gap-2">
                        <Sun className="h-4 w-4 text-orange-500" />
                        <span>Manila: 28°C</span>
                    </div>
                    <div className="h-4 w-px bg-slate-300" />
                    <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-green-600" />
                        <span>PSEi: +1.2%</span>
                    </div>
                </div>
            </div>

            {/* --- Section 2: Morning Briefing Cards --- */}
            <div className="grid grid-cols-12 gap-6">

                {/* Market / News Card */}
                <Card className="col-span-12 md:col-span-8 bg-gradient-to-br from-indigo-50 to-white border-indigo-100 shadow-sm">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg flex items-center gap-2 text-indigo-900">
                            <CloudSun className="h-5 w-5 text-indigo-500" /> Market Pulse
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex gap-4 items-start">
                            <div className="bg-white p-3 rounded-md shadow-sm border border-indigo-50 flex-1">
                                <p className="text-xs font-bold text-indigo-400 uppercase mb-1">Headlines</p>
                                <p className="text-sm font-medium text-slate-800">
                                    "Tech Rally continues in Asia as semiconductor demand surges. Local banks see minor correction."
                                </p>
                            </div>
                            <div className="bg-white p-3 rounded-md shadow-sm border border-indigo-50 flex-1">
                                <p className="text-xs font-bold text-indigo-400 uppercase mb-1">House View</p>
                                <p className="text-sm font-medium text-slate-800">
                                    "Maintain Overweight on Technology. Trim exposure to speculative real estate."
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Schedule Card */}
                <Card className="col-span-12 md:col-span-4 shadow-sm border-l-4 border-l-orange-400">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Calendar className="h-5 w-5 text-orange-500" /> Today's Agenda
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex gap-3 items-start pb-3 border-b border-dashed">
                                <div className="text-center min-w-[3rem]">
                                    <span className="block text-xs font-bold text-muted-foreground">10:00</span>
                                    <span className="block text-xs text-muted-foreground">AM</span>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold">Maria Santos</p>
                                    <p className="text-xs text-muted-foreground">Portfolio Review (Zoom)</p>
                                </div>
                            </div>
                            <div className="flex gap-3 items-start">
                                <div className="text-center min-w-[3rem]">
                                    <span className="block text-xs font-bold text-muted-foreground">02:00</span>
                                    <span className="block text-xs text-muted-foreground">PM</span>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold">Jose Rizal</p>
                                    <p className="text-xs text-muted-foreground">Retirement Planning (In-Person)</p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="pt-0">
                        <Button variant="ghost" size="sm" className="w-full text-xs text-muted-foreground">View Full Calendar</Button>
                    </CardFooter>
                </Card>
            </div>

            {/* --- Section 3: Priority Actions (The "Feed") --- */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-serif font-bold flex items-center gap-2">
                        <Zap className="h-5 w-5 text-yellow-500 fill-current" /> Priority Actions
                    </h2>
                    <Button variant="link" onClick={() => setLocation('/nba')}>View All Opportunities &rarr;</Button>
                </div>

                {/* Action Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {processedActions.length > 0 ? processedActions.map((action) => (
                        <Card key={action.id} className={`flex flex-col border-t-4 transition-all hover:shadow-md ${action.urgency === 'critical' ? 'border-t-red-500' : 'border-t-blue-500'}`}>
                            <CardHeader className="pb-3">
                                <div className="flex justify-between items-start mb-2">
                                    <Badge variant={action.urgency === 'critical' ? 'destructive' : 'secondary'} className="text-[10px]">
                                        {action.urgency === 'critical' ? 'Critical' : 'Opportunity'}
                                    </Badge>
                                    <span className="text-xs font-bold text-emerald-600">{action.uplift}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Avatar className="h-10 w-10 border">
                                        <AvatarFallback className="bg-slate-100 text-slate-700">{action.client?.initials}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <CardTitle className="text-base">{action.client?.name}</CardTitle>
                                        <CardDescription className="text-xs">{action.action}</CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="flex-1">
                                <div className="bg-slate-50 p-3 rounded text-xs text-slate-600 mb-4">
                                    <span className="font-semibold block mb-1">Why now?</span>
                                    {action.reason}
                                </div>
                                <div className="space-y-2">
                                    {(action.script as any)?.opening && (
                                        <p className="text-xs italic text-muted-foreground border-l-2 border-slate-200 pl-2">
                                            "{(action.script as any).opening.substring(0, 80)}..."
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                            <CardFooter className="grid grid-cols-2 gap-3 pt-0">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="w-full text-xs gap-1"
                                    onClick={() => {
                                        toast({ title: "Initiating Call", description: `Calling ${action.client?.name}...` });
                                        window.location.href = `tel:+639171234567`;
                                    }}
                                >
                                    <Phone className="h-3 w-3" /> Call
                                </Button>
                                {action.trigger === 'drift' || action.trigger === 'investment_topup' ? (
                                    <Button size="sm" className="w-full text-xs gap-1" onClick={() => handleQuickAction(action)}>
                                        Prepare <ArrowRight className="h-3 w-3" />
                                    </Button>
                                ) : (
                                    <Button size="sm" variant="default" className="w-full text-xs gap-1" onClick={() => {
                                        toast({ title: "Email Drafted", description: `Opening composer for ${action.client?.name}` });
                                        window.location.href = `mailto:client@example.com`;
                                    }}>
                                        <Mail className="h-3 w-3" /> Email
                                    </Button>
                                )}
                            </CardFooter>
                        </Card>
                    )) : (
                        <div className="col-span-3 h-40 flex items-center justify-center bg-slate-50 border border-dashed rounded-lg text-muted-foreground">
                            <div className="text-center">
                                <CheckCircle2 className="h-8 w-8 text-green-500 mx-auto mb-2" />
                                <p>All caught up! Check back later.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            {/* --- Section 4: Client Directory (Tier 3) --- */}
            <div className="pt-8 border-t border-slate-200 mt-10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                        <h2 className="text-xl font-serif font-bold text-primary flex items-center gap-2">
                            <Users className="h-6 w-6 text-primary" /> Client Directory
                        </h2>
                        <p className="text-muted-foreground text-sm mt-1">Quick access to your {clients?.length || 0} client relationships.</p>
                    </div>
                    <div className="relative w-full md:w-96">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Find a client..."
                            className="pl-8 bg-white"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {filteredClients && filteredClients.length > 0 ? (
                        filteredClients.map((client) => (
                            <Card key={client.id} className="hover:shadow-md transition-shadow border-slate-200 group/card">
                                <CardHeader className="pb-2">
                                    <div className="flex justify-between items-start">
                                        <Link href={`/health?clientId=${client.id}`} className="flex items-center gap-3 cursor-pointer flex-1">
                                            <Avatar className="h-10 w-10 border-2 border-white shadow-sm transition-transform group-hover/card:scale-105">
                                                <AvatarFallback className="bg-primary/10 text-primary">{client.initials}</AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <CardTitle className="text-base group-hover/card:text-primary transition-colors">{client.name}</CardTitle>
                                                <CardDescription className="text-xs">
                                                    Last: {client.lastInteraction || 'Never'}
                                                </CardDescription>
                                            </div>
                                        </Link>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-3 pb-3">
                                    <Link href={`/health?clientId=${client.id}`}>
                                        <div className="grid grid-cols-2 gap-2 py-2 border-y border-slate-50 cursor-pointer hover:bg-slate-50/50 transition-colors rounded-sm px-1 -mx-1">
                                            <div>
                                                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">AUM</p>
                                                <p className="text-sm font-bold text-slate-800">{formatCompactCurrency(Number(client.aum))}</p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Risk</p>
                                                <div className="flex items-center gap-1 mt-0.5">
                                                    <span className={`text-xs font-bold ${Number(client.riskScore) > 3 ? 'text-orange-600' : 'text-slate-600'}`}>
                                                        {client.riskScore}/5
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                </CardContent>
                                <CardFooter className="bg-slate-50/50 pt-2 pb-2 border-t">
                                    <Link
                                        href={`/health?clientId=${client.id}`}
                                        className={cn(buttonVariants({ variant: "ghost" }), "w-full justify-between group text-xs h-7 px-0 hover:bg-transparent hover:text-primary")}
                                    >
                                        Open Dashboard
                                        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                                    </Link>
                                </CardFooter>
                            </Card>
                        ))
                    ) : (
                        <div className="col-span-full h-20 flex items-center justify-center border border-dashed rounded-lg bg-slate-50/50 text-muted-foreground text-sm">
                            No clients found matching "{searchTerm}"
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
