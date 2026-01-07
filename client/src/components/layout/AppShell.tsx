import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useLocation } from 'wouter';
import {
  LayoutDashboard,
  PieChart,
  Calendar,
  ListTodo,
  Search,
  Bell,
  TrendingUp,
  AlertCircle,
  Clock,
  PiggyBank
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { api } from '@/lib/api';
import { DoraChat } from '../DoraChat';

interface AppShellProps {
  children: React.ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const mode = searchParams.get('mode');
  const clientIdParam = searchParams.get('clientId');

  const navigation = [
    { name: 'Financial Plan', icon: PiggyBank, href: '/plan' },
    { name: 'Portfolio Builder', icon: PieChart, href: '/builder' },
    { name: 'Health Check', icon: LayoutDashboard, href: '/' },
    { name: 'Client Briefing', icon: Calendar, href: '/meeting' },
    { name: 'Next Best Action', icon: ListTodo, href: '/nba' },
  ];

  const { data: clients } = useQuery({
    queryKey: ['clients'],
    queryFn: api.getClients,
  });

  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [isDoraOpen, setIsDoraOpen] = useState(false);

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

  const clientContext = activeClient ? {
    name: activeClient.name,
    age: activeClient.age,
    aum: `$${(Number(activeClient.aum) / 1000000).toFixed(1)}M`,
    riskProfile: activeClient.riskProfile,
    horizon: activeClient.timeHorizon,
    holdings: holdings?.map(h => ({ name: h.name, pct: Number(h.percentage) })) || [],
    lastInteraction: activeClient.lastInteraction || 'No recent interaction',
    openActions: activeClient.openActions || 0,
    initials: activeClient.initials || 'CX'
  } : null;

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      {/* Left Rail */}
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
              <Link key={item.name} href={`${item.href}${window.location.search}`}>
                <div
                  className={`
                    flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium cursor-pointer transition-colors
                    ${isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground shadow-sm'
                      : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                    }
                  `}
                >
                  <item.icon className={`size-4 ${isActive ? 'text-sidebar-primary' : ''}`} />
                  {item.name}
                </div>
              </Link>
            );
          })}

          <div className="pt-4 mt-4 border-t border-sidebar-border/50">
            <div
              onClick={() => setIsDoraOpen(true)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium cursor-pointer transition-colors text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground group"
            >
              <div className="size-4 rounded bg-purple-100/20 text-purple-400 group-hover:text-purple-300 flex items-center justify-center">
                <Search className="size-3" />
              </div>
              DORA Research
            </div>
          </div>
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

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6 sticky top-0 z-10">
          <div className="w-96 relative flex items-center gap-4">
            {/* Global Client Switcher */}
            <div className="w-64">
              <Select value={selectedClientId || ''} onValueChange={handleClientChange}>
                <SelectTrigger className="bg-muted/30 border-none focus-visible:ring-1 focus-visible:ring-sidebar-primary h-9">
                  <SelectValue placeholder="Select Active Client" />
                </SelectTrigger>
                <SelectContent>
                  {clients?.map((c) => (
                    <SelectItem key={c.id} value={c.id.toString()}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-4">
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

      {/* Persistent Right Panel (Client Context) */}
      {/* Conditionally render: Hide if no client OR if in 'New Client' mode */}
      {clientContext && mode !== 'new' && (
        <aside className="w-80 flex-shrink-0 border-l border-border bg-card flex flex-col overflow-y-auto animate-in slide-in-from-right-10 duration-300">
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
            <div className="text-sm text-muted-foreground mt-1">ID: #8829-XJ • {clientContext.age} years old</div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Total AUM</div>
                <div className="text-xl font-bold text-primary">{clientContext.aum}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Risk Score</div>
                <div className="text-xl font-bold text-primary">65<span className="text-sm text-muted-foreground font-normal">/100</span></div>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                <TrendingUp className="size-4 text-primary" />
                Profile & Strategy
              </h3>
              <div className="space-y-3">
                <div className="p-3 bg-muted/30 rounded-lg text-sm border border-border/50">
                  <span className="text-muted-foreground block text-xs mb-0.5">Risk Profile</span>
                  <span className="font-medium">{clientContext.riskProfile}</span>
                </div>
                <div className="p-3 bg-muted/30 rounded-lg text-sm border border-border/50">
                  <span className="text-muted-foreground block text-xs mb-0.5">Time Horizon</span>
                  <span className="font-medium">{clientContext.horizon}</span>
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                <PieChart className="size-4 text-primary" />
                Top Holdings
              </h3>
              <div className="space-y-2">
                {clientContext.holdings.map((h, i) => (
                  <div key={i} className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground truncate w-40" title={h.name}>{h.name}</span>
                    <span className="font-medium">{h.pct}%</span>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                <AlertCircle className="size-4 text-primary" />
                Open Actions
              </h3>
              <div className="space-y-2">
                <div className="p-3 border border-amber-100 bg-amber-50/50 rounded-lg">
                  <div className="text-xs font-bold text-amber-700 mb-1 flex items-center gap-1.5">
                    <Clock className="size-3" /> Due Soon
                  </div>
                  <p className="text-sm text-amber-900 leading-snug">Annual suitability review pending sign-off.</p>
                </div>
              </div>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
