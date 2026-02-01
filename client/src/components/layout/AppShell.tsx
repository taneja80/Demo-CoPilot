import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useLocation } from 'wouter';
import {
  Activity, // Added
  LayoutDashboard,
  PieChart,
  Calendar,
  ListTodo,
  Search,
  Users, // Added
  Bell,
  TrendingUp,
  AlertCircle,
  Clock,
  PiggyBank,
  BookOpen,
  Sparkles,
  Mail,
  Phone,
  Shuffle,
  MessageSquare,
  ArrowRight,
  Target,
  Settings,
  ShieldAlert,
  FileText,
  Mic
} from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandInput, CommandEmpty, CommandGroup, CommandItem, CommandList } from '@/components/ui/command';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { Check, ChevronsUpDown, PanelRight, Presentation, X } from 'lucide-react';
import { api } from '@/lib/api';
import { DoraChat } from '../DoraChat';
import { PresentationProvider, usePresentation } from '@/context/PresentationContext';
import { useMarket } from '@/contexts/MarketContext';
import { MarketSelector } from '../MarketSelector';

// Helper to format currency
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
    notation: "compact",
    compactDisplay: "short"
  }).format(value);
};

interface AppShellProps {
  children: React.ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  return (
    <PresentationProvider>
      <AppShellContent>{children}</AppShellContent>
    </PresentationProvider>
  );
}

import { MeetingNotes } from '../MeetingNotes';

function AppShellContent({ children }: AppShellProps) {
  const { isPresentationMode, togglePresentationMode } = usePresentation();
  const { formatCompactCurrency } = useMarket();
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const mode = searchParams.get('mode');
  const clientIdParam = searchParams.get('clientId');

  const navigation = [
    { label: 'Cockpit', icon: LayoutDashboard, href: '/' },
    // { label: 'Clients', icon: Users, href: '/clients', active: true }, // Merged into Cockpit
    { label: 'Opportunities', icon: Sparkles, href: '/nba' },
    { label: 'Financial Plan', icon: Target, href: '/plan' },
    { label: 'Portfolio Builder', icon: PieChart, href: '/builder' },
    { label: 'Health Check', icon: Activity, href: '/health' },
    { label: 'Client Briefing', icon: BookOpen, href: '/meeting' },
  ];

  const { data: clients } = useQuery({
    queryKey: ['clients'],
    queryFn: api.getClients,
  });

  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [isDoraOpen, setIsDoraOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("dora");
  const [open, setOpen] = useState(false);

  // Initialize selection from URL param or default to first client
  useEffect(() => {
    if (clients && clients.length > 0) {
      if (clientIdParam) {
        setSelectedClientId(clientIdParam);
      } else if (!selectedClientId) {
        // Default to first client if none selected
        const defaultId = clients[0].id.toString();
        setSelectedClientId(defaultId);
        // Silent update or push? Let's just set internal state for now.
        // Actually best to sync URL if missing.
      }
    }
  }, [clients, clientIdParam]);

  const handleClientChange = (value: string) => {
    setSelectedClientId(value);

    // Preserve existing params except clientId
    const newParams = new URLSearchParams(window.location.search);
    newParams.set('clientId', value);
    // If we're changing client, we probably want to exit "new" mode if active? 
    // Or maybe not. Let's assume switching client INTENDS to view that client.
    if (mode === 'new') {
      newParams.delete('mode'); // Exit new client mode
    }

    setLocation(`${location}?${newParams.toString()}`);
  };

  const activeClient = clients?.find(c => c.id.toString() === selectedClientId);

  const { data: portfolio } = useQuery({
    queryKey: ['portfolio', activeClient?.id],
    queryFn: () => api.getPortfolioByClientId(activeClient!.id),
    enabled: !!activeClient,
  });

  const { data: holdings } = useQuery({
    queryKey: ['holdings', portfolio?.id],
    queryFn: () => api.getHoldingsByPortfolioId(portfolio!.id),
    enabled: !!portfolio,
  });

  const { data: actions } = useQuery({
    queryKey: ['actions', activeClient?.id],
    queryFn: () => api.getActionsByClientId(activeClient!.id),
    enabled: !!activeClient,
  });

  const { data: goals } = useQuery({
    queryKey: ['goals', activeClient?.id],
    queryFn: () => api.getGoalsByClientId(activeClient!.id),
    enabled: !!activeClient,
  });

  // Find priority goal (Retirement) for Plan Pulse
  const retirementGoal = goals?.find(g => g.type === 'retirement' || g.name.toLowerCase().includes('retirement')) || goals?.[0];

  const { data: goalAnalysis } = useQuery({
    queryKey: ['goalAnalysis', retirementGoal?.id],
    queryFn: () => api.getGoalAnalysis(retirementGoal!.id),
    enabled: !!retirementGoal,
  });

  const { data: behavioralData } = useQuery({
    queryKey: ['behavioral', activeClient?.id],
    queryFn: () => api.getBehavioralScore(activeClient!.id),
    enabled: !!activeClient
  });

  const clientContext = activeClient ? {
    name: activeClient.name,
    age: activeClient.age,
    aum: formatCompactCurrency(Number(activeClient.aum)),
    riskProfile: activeClient.riskProfile,
    horizon: activeClient.timeHorizon,
    holdings: holdings?.map(h => ({ name: h.name, pct: Number(h.percentage) })) || [],
    lastInteraction: activeClient.lastInteraction || 'No recent interaction',
    openActions: actions?.filter(a => a.status === 'pending').length || 0,
    initials: activeClient.initials || 'CX',
    riskScore: activeClient.riskScore,
  } : null;

  // Determine sidebar content based on route
  const getSidebarConfig = (pathname: string) => {
    if (!clientContext) return { id: 'loading', label: 'Loading...', icon: Sparkles, content: null };

    if (pathname === '/plan') {
      return {
        id: 'plan_pulse',
        label: 'Goal Analysis',
        icon: Target,
        content: (
          <div className="space-y-6">
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                <Target className="size-3 text-blue-500" />
                Retirement Gap
              </h3>
              <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-3 space-y-3">
                {goalAnalysis ? (
                  <>
                    <div className="flex justify-between items-baseline">
                      <span className="text-sm font-medium text-slate-600">Projected Corpus</span>
                      <span className={`text - lg font - bold ${goalAnalysis.analysis.isOnTrack ? 'text-green-700' : 'text-slate-900'} `}>
                        {formatCurrency(goalAnalysis.analysis.projectedValueAtTerm)}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-sm font-medium text-slate-600">Target</span>
                      <span className="text-lg font-bold text-slate-900">
                        {formatCurrency(Number(goalAnalysis.goal.targetAmount))}
                      </span>
                    </div>
                    {!goalAnalysis.analysis.isOnTrack && (
                      <div className="pt-2 border-t border-blue-200">
                        <div className="flex gap-2 items-start text-xs text-blue-800">
                          <AlertCircle className="size-3 mt-0.5 shrink-0" />
                          Client is behind by {formatCurrency(goalAnalysis.analysis.gap)}. Suggest adding {formatCurrency(goalAnalysis.analysis.requiredMonthlyContribution)}/mo.
                        </div>
                      </div>
                    )}
                    {goalAnalysis.analysis.isOnTrack && (
                      <div className="pt-2 border-t border-blue-200">
                        <div className="flex gap-2 items-start text-xs text-green-800">
                          <Check className="size-3 mt-0.5 shrink-0" />
                          Client is on track to meet this goal.
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-sm text-slate-500 italic text-center py-2">
                    Select a goal to analyze impact.
                  </div>
                )}
              </div>
            </div>
            <Separator />
            <div>
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Plan Actions</h3>
              <div className="grid grid-cols-1 gap-2">
                <Button variant="outline" className="w-full justify-start gap-2 h-auto py-3">
                  <TrendingUp className="size-4 text-green-600" />
                  <div className="flex flex-col items-start">
                    <span className="text-sm font-medium">Boost Contribution</span>
                    <span className="text-xs text-muted-foreground">Draft email proposal</span>
                  </div>
                </Button>
                <Button variant="outline" className="w-full justify-start gap-2 h-auto py-3">
                  <Settings className="size-4 text-slate-600" />
                  <div className="flex flex-col items-start">
                    <span className="text-sm font-medium">Adjust Assumptions</span>
                    <span className="text-xs text-muted-foreground"> Inflation, Returns</span>
                  </div>
                </Button>
              </div>
            </div>
          </div>
        )
      };
    }
    if (pathname === '/builder' || pathname.includes('builder')) {
      return {
        id: 'builder_pulse',
        label: 'Allocation Check',
        icon: PieChart,
        content: (
          <div className="space-y-6">
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                <ShieldAlert className="size-3 text-orange-500" />
                Risk Alignment
              </h3>
              {/* Mock Analysis */}
              {/* Dynamic Risk Analysis */}
              <div className="bg-orange-50/50 border border-orange-100 rounded-lg p-3 space-y-3">
                <div className="flex justify-between items-center text-sm border-b border-orange-200 pb-2">
                  <span className="text-slate-600">Client Tolerance</span>
                  <Badge variant="outline" className="bg-white">{clientContext.riskScore}/5</Badge>
                </div>
                {/* Proxy Portfolio Risk: If no explicit score, map Volatility (0.15 = 15%) ~ Risk 4 */}
                {(() => {
                  const volatility = Number(portfolio?.volatility || 0.10);
                  const startRisk = Math.min(5, Math.ceil(volatility * 25)); // Mock calc
                  const riskDiff = startRisk - clientContext.riskScore;
                  const isAligned = Math.abs(riskDiff) <= 0.5;

                  return (
                    <>
                      <div className="flex justify-between items-center text-sm pb-1">
                        <span className="text-slate-600">Current Portfolio</span>
                        <Badge className={`bg-orange-100 text-orange-800 border-orange-200 hover:bg-orange-200 ${!isAligned ? 'animate-pulse' : ''}`}>
                          {startRisk}/5
                        </Badge>
                      </div>
                      <p className="text-xs text-orange-800 leading-snug">
                        {isAligned
                          ? "Portfolio risk is aligned with client profile."
                          : `Portfolio is ${riskDiff > 0 ? 'more aggressive' : 'more conservative'} than target. Consider ${riskDiff > 0 ? 'de-risking' : 'increasing equity'}.`
                        }
                      </p>
                    </>
                  );
                })()}
              </div>
            </div>
            <Separator />
            <div>
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Optimization</h3>
              <Button
                className="w-full bg-gradient-to-r from-sidebar-primary to-purple-600 text-white shadow-md mb-2"
                onClick={() => window.dispatchEvent(new CustomEvent('trigger-optimization'))}
              >
                <Sparkles className="size-4 mr-2" /> Auto-Optimize for Risk {clientContext.riskScore}
              </Button>
              <p className="text-[10px] text-center text-muted-foreground">Uses Mean-Variance Analysis</p>
            </div>
          </div>
        )
      };
    }
    if (pathname === '/meeting') {
      return {
        id: 'meeting_pulse',
        label: 'Agenda Prep',
        icon: Calendar,
        content: (
          <div className="space-y-6">
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                <MessageSquare className="size-3 text-indigo-500" />
                Key Discussion Points
              </h3>
              <div className="bg-indigo-50/50 border border-indigo-100 rounded-lg p-3 space-y-2">
                {(actions && actions.length > 0) ? actions.slice(0, 3).map((action, idx) => (
                  <div key={action.id} className="flex gap-2 items-start text-sm">
                    <div className="min-w-4 font-bold text-indigo-400">{idx + 1}.</div>
                    <p className="text-slate-700">{action.action}</p>
                  </div>
                )) : (
                  <div className="flex gap-2 items-start text-sm">
                    <span className="text-slate-500 italic">No urgent agenda items found.</span>
                  </div>
                )}
                {/* Fallback Static Items if no Actions */}
                {(!actions || actions.length === 0) && (
                  <>
                    <div className="flex gap-2 items-start text-sm">
                      <div className="min-w-4 font-bold text-indigo-400">1.</div>
                      <p className="text-slate-700">Review portfolio performance ({portfolio?.ytdReturn || 0}% YTD).</p>
                    </div>
                    <div className="flex gap-2 items-start text-sm">
                      <div className="min-w-4 font-bold text-indigo-400">2.</div>
                      <p className="text-slate-700">Discuss general financial health and updates.</p>
                    </div>
                  </>
                )}
              </div>
            </div>
            <Separator />
            <div>
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Meeting Tools</h3>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" className="h-16 flex flex-col gap-1 items-center justify-center">
                  <FileText className="size-4 text-slate-500" />
                  <span className="text-xs">Open Brief</span>
                </Button>
                <Button variant="outline" className="h-16 flex flex-col gap-1 items-center justify-center">
                  <Mic className="size-4 text-red-500" />
                  <span className="text-xs">Record</span>
                </Button>
              </div>
            </div>
          </div>
        )
      };
    }
    // Default / Dashboard
    return {
      id: 'pulse',
      label: 'Client Pulse',
      icon: TrendingUp,
      content: (
        <>
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="size-3 text-purple-500" />
              AI Briefing
            </h3>
            <div className="bg-purple-50/50 border border-purple-100 rounded-lg p-3 space-y-3">
              <div className="flex gap-2 items-start text-sm">
                <div className="min-w-1 w-1 h-1 rounded-full bg-purple-500 mt-2"></div>
                <p className="text-slate-700 leading-snug">
                  <span className="font-semibold text-purple-900">Retention Risk:</span> {behavioralData?.score ? (behavioralData.score > 70 ? 'High' : behavioralData.score > 40 ? 'Medium' : 'Low') : 'Calculating...'}
                </p>
              </div>
              <div className="flex gap-2 items-start text-sm">
                <div className="min-w-1 w-1 h-1 rounded-full bg-purple-500 mt-2"></div>
                <p className="text-slate-700 leading-snug">
                  <span className="font-semibold text-purple-900">Market Update:</span> {clientContext.holdings?.[0]?.name ? `${clientContext.holdings[0].name} is your top mover.` : 'Markets are volatile.'}
                </p>
              </div>
              {clientContext.openActions > 0 && (
                <div className="flex gap-2 items-start text-sm">
                  <div className="min-w-1 w-1 h-1 rounded-full bg-purple-500 mt-2"></div>
                  <p className="text-slate-700 leading-snug">
                    <span className="font-semibold text-purple-900">Action Required:</span> {clientContext.openActions} pending item(s) require attention.
                  </p>
                </div>
              )}
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" className="h-20 flex flex-col items-center justify-center gap-2 hover:bg-slate-50 hover:border-sidebar-primary/50 transition-all border-dashed" onClick={() => window.location.href = `mailto:client @example.com`}>
                <Mail className="size-5 text-slate-500" />
                <span className="text-xs font-medium">Draft Email</span>
              </Button>
              <Link href={`/builder?mode=rebalance&clientId=${selectedClientId}`}>
                <Button variant="outline" className="h-20 w-full flex flex-col items-center justify-center gap-2 hover:bg-slate-50 hover:border-sidebar-primary/50 transition-all border-dashed">
                  <Shuffle className="size-5 text-slate-500" />
                  <span className="text-xs font-medium">Rebalance</span>
                </Button>
              </Link>
              <Link href={`/meeting`}>
                <Button variant="outline" className="h-20 w-full flex flex-col items-center justify-center gap-2 hover:bg-slate-50 hover:border-sidebar-primary/50 transition-all border-dashed">
                  <Calendar className="size-5 text-slate-500" />
                  <span className="text-xs font-medium">Schedule</span>
                </Button>
              </Link>
              <Button variant="outline" className="h-20 flex flex-col items-center justify-center gap-2 hover:bg-slate-50 hover:border-sidebar-primary/50 transition-all border-dashed">
                <Phone className="size-5 text-slate-500" />
                <span className="text-xs font-medium">Log Call</span>
              </Button>
            </div >
          </div >

          <Separator />

          <div>
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
              <AlertCircle className="size-3" />
              Pending Recommendations
            </h3>
            <div className="space-y-2">
              <div className="p-3 border border-amber-200 bg-amber-50 rounded-lg group hover:shadow-sm transition-all">
                <div className="flex justify-between items-start mb-1">
                  <div className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                    <Clock className="size-3" /> Due Soon
                  </div>
                  <Badge className="bg-white text-slate-700 border-slate-200 hover:bg-slate-50 text-[10px] h-5">Compliance</Badge>
                </div>
                <p className="text-sm text-slate-800 font-medium mb-2">Annual suitability review pending sign-off.</p>
                <Button size="sm" variant="secondary" className="w-full text-xs h-7 bg-white border border-amber-200 text-amber-800 hover:bg-amber-100 flex justify-between group-hover:bg-amber-600 group-hover:text-white transition-colors">
                  Review Now <ArrowRight className="size-3" />
                </Button>
              </div>
            </div>
          </div>
        </>
      )
    };
  };

  // Only calculate config if we have a client context
  const sidebarConfig = clientContext ? getSidebarConfig(location) : null;
  const showPrimaryTab = location !== '/nba';

  // Update active tab when location changes to ensure context is shown first
  useEffect(() => {
    if (sidebarConfig && showPrimaryTab) {
      setActiveTab(sidebarConfig.id);
    } else {
      setActiveTab("dora");
    }
  }, [location, sidebarConfig?.id, showPrimaryTab]);

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden relative">
      {/* Floating Exit Button for Presentation Mode */}
      {isPresentationMode && (
        <Button
          onClick={togglePresentationMode}
          className="fixed bottom-6 right-6 z-50 rounded-full h-14 px-6 shadow-2xl bg-red-600 hover:bg-red-700 text-white animate-in zoom-in slide-in-from-bottom-10 duration-500 font-bold text-lg gap-2"
        >
          <X className="size-6" /> Exit Presentation
        </Button>
      )}

      {/* Left Rail */}
      {!isPresentationMode && (
        <aside className="w-64 flex-shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground flex flex-col">
          <div className="h-16 flex items-center px-6 border-b border-sidebar-border/50">
            <div className="flex items-center gap-2">
              <div className="size-8 rounded bg-gradient-to-br from-sidebar-primary to-orange-400 flex items-center justify-center text-white font-bold font-serif">
                A
              </div>
              <span className="font-serif font-semibold text-lg tracking-tight">Adviser Co-Pilot</span>
            </div>
          </div>

          <nav className="flex-1 p-4 space-y-1">
            <div className="mb-4 px-2 text-xs font-medium text-sidebar-foreground/50 uppercase tracking-wider">
              Workflows
            </div>
            {navigation.map((item) => {
              const isActive = location === item.href;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`
                    flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors
                    ${location === item.href
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'}
                  `}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}


          </nav>

          <DoraChat isOpen={isDoraOpen} onClose={() => setIsDoraOpen(false)} />

          <div className="p-4 border-t border-sidebar-border/50">
            <div className="flex items-center gap-3">
              <Avatar className="size-9 border border-sidebar-border">
                <AvatarImage src="https://github.com/shadcn.png" />
                <AvatarFallback>JD</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="text-sm font-medium">Juan dela Cruz</span>
                <span className="text-xs text-sidebar-foreground/60">Senior Partner</span>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6 sticky top-0 z-10">
          <div className="w-96 relative flex items-center gap-4">
            {/* Global Client Switcher */}
            <div className="w-64">
              <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between bg-muted/30 border-none focus-visible:ring-1 focus-visible:ring-sidebar-primary h-9 font-normal"
                  >
                    {selectedClientId
                      ? clients?.find((client) => client.id.toString() === selectedClientId)?.name
                      : "Select Active Client..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-64 p-0">
                  <Command>
                    <CommandInput placeholder="Search client..." />
                    <CommandList>
                      <CommandEmpty>No client found.</CommandEmpty>
                      <CommandGroup>
                        {clients?.map((client) => (
                          <CommandItem
                            key={client.id}
                            value={client.name}
                            onSelect={() => {
                              handleClientChange(client.id.toString());
                              setOpen(false);
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                selectedClientId === client.id.toString() ? "opacity-100" : "opacity-0"
                              )}
                            />
                            {client.name}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Mobile Sidebar Toggle */}
            <Button
              variant={isPresentationMode ? "secondary" : "ghost"}
              size="sm"
              onClick={togglePresentationMode}
              className={cn("gap-2 hidden md:flex", isPresentationMode ? "bg-primary text-primary-foreground hover:bg-primary/90" : "text-muted-foreground")}
              title="Toggle Presentation Mode"
            >
              <Presentation className="size-4" />
              {!isPresentationMode && <span className="hidden lg:inline">Present</span>}
            </Button>

            {clientContext && mode !== 'new' && sidebarConfig && (
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden text-muted-foreground">
                    <PanelRight className="size-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-80 p-0 overflow-y-auto">
                  <div className="h-full flex flex-col bg-card">
                    {/* Reusing the logic from the static sidebar below */}
                    <div className="p-4 border-b border-border bg-muted/20">
                      <div className="flex items-center gap-3">
                        <div className="size-10 rounded-full bg-sidebar-primary/10 flex items-center justify-center text-sidebar-primary font-bold">
                          {clientContext.initials}
                        </div>
                        <div>
                          <h3 className="font-bold text-sm leading-none">{clientContext.name}</h3>
                          <div className="text-xs text-muted-foreground mt-1 flex gap-2">
                            <span>{clientContext.age} yrs</span>
                            <span>•</span>
                            <span>{clientContext.riskProfile}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-background flex-1 overflow-y-auto">
                      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <TabsList className="w-full justify-start rounded-none border-b bg-transparent p-0">
                          <TabsTrigger
                            value={sidebarConfig.id}
                            className="relative rounded-none border-b-2 border-transparent px-4 pb-3 pt-3 font-semibold text-muted-foreground shadow-none transition-none data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none"
                          >
                            {sidebarConfig.label}
                          </TabsTrigger>
                          <TabsTrigger
                            value="dora"
                            className="relative rounded-none border-b-2 border-transparent px-4 pb-3 pt-3 font-semibold text-muted-foreground shadow-none transition-none data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none"
                          >
                            Dora AI
                          </TabsTrigger>
                        </TabsList>

                        <TabsContent value={sidebarConfig.id} className="p-4 m-0 animate-in slide-in-from-right-2 duration-300">
                          {sidebarConfig.content}
                        </TabsContent>

                        <TabsContent value="dora" className="p-0 m-0 h-[calc(100vh-140px)]">
                          {/* Mobile Dora View can be simplified */}
                          <div className="p-4 text-center text-muted-foreground text-sm flex flex-col items-center justify-center h-full gap-2">
                            <Sparkles className="size-8 text-primary/30" />
                            <p>Switch to main view to chat with Dora.</p>
                          </div>
                        </TabsContent>
                      </Tabs>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            )}

            <MarketSelector />

            <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-primary">
              <Bell className="size-5" />
              <span className="absolute top-2 right-2 size-2 bg-destructive rounded-full border-2 border-card" />
            </Button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-muted/10">
          {children}
        </main>
      </div>

      {/* Persistent Right Panel (Client Context) - Hidden on Mobile */}
      {/* Conditionally render: Hide if in 'New Client' mode */}
      {!isPresentationMode && clientContext && mode !== 'new' && sidebarConfig && location !== '/' && (
        <aside className="hidden md:flex w-80 flex-shrink-0 border-l border-border bg-card flex-col overflow-y-auto animate-in slide-in-from-right-10 duration-300">
          <div className="p-6 border-b border-border">
            <div className="flex items-start justify-between mb-4">
              <Avatar className="size-16 border-2 border-border shadow-sm">
                <AvatarFallback className="bg-primary text-primary-foreground text-xl font-serif">{clientContext.initials}</AvatarFallback>
              </Avatar>
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                Active
              </Badge>
            </div>
            <h2 className="text-xl font-serif font-bold text-primary">{clientContext.name}</h2>
            <div className="text-sm text-muted-foreground mt-1">ID: #{clientContext.initials}-{clientContext.age} • {clientContext.age} years old</div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Total AUM</div>
                <div className="text-xl font-bold text-primary">{clientContext.aum}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Risk Score</div>
                <div className="text-xl font-bold text-primary">{clientContext.riskScore}<span className="text-sm text-muted-foreground font-normal">/5</span></div>
              </div>
            </div>
          </div>

          <div className="flex-1 flex flex-col min-h-0">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
              <div className="px-6 py-2 border-b bg-muted/20">
                <TabsList className="w-full justify-start h-10 bg-transparent p-0 gap-2">
                  {showPrimaryTab && (
                    <TabsTrigger
                      value={sidebarConfig.id}
                      className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-4 gap-2"
                    >
                      {/* {React.createElement(sidebarConfig.icon, { className: "size-3" })} */}
                      {sidebarConfig.label}
                    </TabsTrigger>
                  )}
                  <TabsTrigger
                    value="dora"
                    className="data-[state=active]:bg-purple-600 data-[state=active]:text-white rounded-md px-4 gap-2 ml-auto transition-all hover:bg-purple-100 data-[state=active]:hover:bg-purple-700"
                  >
                    <Sparkles className="size-3" />
                    Ask DORA
                  </TabsTrigger>
                </TabsList>
              </div>

              {showPrimaryTab && (
                <TabsContent value={sidebarConfig.id} className="flex-1 overflow-y-auto p-6 space-y-6 mt-0 animate-in fade-in slide-in-from-right-4 duration-300">
                  {sidebarConfig.content}
                </TabsContent>
              )}

              <TabsContent value="dora" className="flex-1 flex flex-col mt-0 h-full">
                <DoraChat embedded />
              </TabsContent>
            </Tabs>
          </div>
        </aside>
      )}

      {/* Floating Meeting Notes */}
      <MeetingNotes />
    </div>
  );
}
