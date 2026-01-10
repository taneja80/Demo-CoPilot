import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useMarket } from "@/contexts/MarketContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  FileText, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Users, 
  Calendar,
  Phone,
  Mail,
  AlertCircle,
  CheckCircle,
  Download,
  Printer,
  Clock,
  Briefcase
} from "lucide-react";
import { format, parseISO, formatDistanceToNow } from "date-fns";
import type { Client, Portfolio, Goal, ClientEvent, Task, Action } from "@shared/schema";

interface MeetingBriefingPacketProps {
  clientId: number;
  onExportPDF?: () => void;
  onPrint?: () => void;
}

export function MeetingBriefingPacket({ clientId, onExportPDF, onPrint }: MeetingBriefingPacketProps) {
  const { formatCurrency, formatCompactCurrency } = useMarket();

  const { data: client } = useQuery({
    queryKey: ["client", clientId],
    queryFn: () => api.getClient(clientId),
  });

  const { data: portfolio } = useQuery({
    queryKey: ["portfolio", clientId],
    queryFn: () => api.getPortfolioByClientId(clientId),
  });

  const { data: goals = [] } = useQuery({
    queryKey: ["goals", clientId],
    queryFn: () => api.getGoalsByClientId(clientId),
  });

  const { data: events = [] } = useQuery({
    queryKey: ["clientEvents", clientId],
    queryFn: () => api.getClientEventsByClientId(clientId),
  });

  const { data: tasks = [] } = useQuery({
    queryKey: ["tasks", clientId],
    queryFn: () => api.getTasksByClientId(clientId),
  });

  const { data: actions = [] } = useQuery({
    queryKey: ["actions", clientId],
    queryFn: () => api.getActionsByClientId(clientId),
  });

  const { data: insights = [] } = useQuery({
    queryKey: ["insights", clientId],
    queryFn: () => api.getInsightsByClientId(clientId),
  });

  const isLoading = !client || !portfolio;

  const recentEvents = [...events]
    .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
    .slice(0, 3);

  const pendingTasks = tasks.filter(t => t.status !== "completed" && t.status !== "cancelled");
  const openActions = actions.filter(a => a.status !== "completed");

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  const portfolioValue = parseFloat(portfolio?.totalValue || "0");
  const ytdReturn = parseFloat(portfolio?.ytdReturn || "0");

  return (
    <Card className="print:shadow-none">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-xl flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Meeting Briefing Packet
            </CardTitle>
            <CardDescription className="mt-1">
              Pre-meeting preparation for {client.name}
            </CardDescription>
          </div>
          <div className="flex gap-2 print:hidden">
            {onPrint && (
              <Button variant="outline" size="sm" onClick={onPrint}>
                <Printer className="h-4 w-4 mr-2" />
                Print
              </Button>
            )}
            {onExportPDF && (
              <Button variant="outline" size="sm" onClick={onExportPDF}>
                <Download className="h-4 w-4 mr-2" />
                Export PDF
              </Button>
            )}
          </div>
        </div>
        <div className="text-xs text-muted-foreground mt-2">
          Generated on {format(new Date(), "MMMM d, yyyy 'at' h:mm a")}
        </div>
      </CardHeader>

      <CardContent>
        <ScrollArea className="h-[700px] pr-4">
          <div className="space-y-6">
            <ClientOverviewSection 
              client={client} 
              portfolio={portfolio}
              formatCurrency={formatCurrency}
              formatCompactCurrency={formatCompactCurrency}
              ytdReturn={ytdReturn}
            />

            <Separator />

            <PortfolioSummarySection
              portfolio={portfolio}
              formatCurrency={formatCurrency}
              formatCompactCurrency={formatCompactCurrency}
              ytdReturn={ytdReturn}
            />

            <Separator />

            <GoalProgressSection goals={goals} formatCompactCurrency={formatCompactCurrency} />

            <Separator />

            <KeyInsightsSection insights={insights} />

            <Separator />

            <OpenActionsSection actions={openActions} formatCompactCurrency={formatCompactCurrency} />

            <Separator />

            <RecentInteractionsSection events={recentEvents} />

            <Separator />

            <PendingTasksSection tasks={pendingTasks} />

            <Separator />

            <TalkingPointsSection 
              client={client}
              portfolio={portfolio}
              goals={goals}
              actions={openActions}
              insights={insights}
            />
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function ClientOverviewSection({ 
  client, 
  portfolio,
  formatCurrency,
  formatCompactCurrency,
  ytdReturn
}: { 
  client: Client; 
  portfolio: Portfolio | undefined;
  formatCurrency: (val: number) => string;
  formatCompactCurrency: (val: number) => string;
  ytdReturn: number;
}) {
  return (
    <div>
      <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
        <Users className="h-4 w-4" />
        Client Overview
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-muted/50 rounded-lg p-3">
          <p className="text-xs text-muted-foreground">Client Name</p>
          <p className="font-medium">{client.name}</p>
        </div>
        <div className="bg-muted/50 rounded-lg p-3">
          <p className="text-xs text-muted-foreground">Risk Profile</p>
          <p className="font-medium">{client.riskProfile || "N/A"}</p>
        </div>
        <div className="bg-muted/50 rounded-lg p-3">
          <p className="text-xs text-muted-foreground">Total AUM</p>
          <p className="font-medium">{formatCompactCurrency(parseFloat(portfolio?.totalValue || "0"))}</p>
        </div>
        <div className="bg-muted/50 rounded-lg p-3">
          <p className="text-xs text-muted-foreground">YTD Return</p>
          <p className={`font-medium flex items-center gap-1 ${ytdReturn >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {ytdReturn >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {ytdReturn >= 0 ? '+' : ''}{ytdReturn.toFixed(2)}%
          </p>
        </div>
      </div>
      {client.lastInteraction && (
        <p className="text-xs text-muted-foreground mt-3">
          <Clock className="h-3 w-3 inline mr-1" />
          Last interaction: {formatDistanceToNow(new Date(client.lastInteraction), { addSuffix: true })}
        </p>
      )}
    </div>
  );
}

function PortfolioSummarySection({ 
  portfolio, 
  formatCurrency,
  formatCompactCurrency,
  ytdReturn 
}: { 
  portfolio: Portfolio | undefined; 
  formatCurrency: (val: number) => string;
  formatCompactCurrency: (val: number) => string;
  ytdReturn: number;
}) {
  if (!portfolio) return null;

  return (
    <div>
      <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
        <Briefcase className="h-4 w-4" />
        Portfolio Summary
      </h3>
      <div className="grid grid-cols-3 gap-4">
        <div className="text-center p-3 border rounded-lg">
          <p className="text-2xl font-bold">{formatCompactCurrency(parseFloat(portfolio.totalValue || "0"))}</p>
          <p className="text-xs text-muted-foreground">Total Value</p>
        </div>
        <div className="text-center p-3 border rounded-lg">
          <p className={`text-2xl font-bold ${ytdReturn >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {ytdReturn >= 0 ? '+' : ''}{ytdReturn.toFixed(2)}%
          </p>
          <p className="text-xs text-muted-foreground">YTD Performance</p>
        </div>
        <div className="text-center p-3 border rounded-lg">
          <p className="text-2xl font-bold">Moderate</p>
          <p className="text-xs text-muted-foreground">Risk Level</p>
        </div>
      </div>
    </div>
  );
}

function GoalProgressSection({ goals, formatCompactCurrency }: { goals: Goal[]; formatCompactCurrency: (val: number) => string }) {
  if (goals.length === 0) {
    return (
      <div>
        <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
          <Target className="h-4 w-4" />
          Financial Goals
        </h3>
        <p className="text-sm text-muted-foreground">No goals configured</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
        <Target className="h-4 w-4" />
        Financial Goals ({goals.length})
      </h3>
      <div className="space-y-3">
        {goals.slice(0, 4).map((goal) => {
          const progress = goal.currentAmount && goal.targetAmount 
            ? (parseFloat(goal.currentAmount) / parseFloat(goal.targetAmount)) * 100 
            : 0;
          const isOnTrack = progress >= 50;
          
          return (
            <div key={goal.id} className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{goal.name}</span>
                  <Badge variant={isOnTrack ? "default" : "secondary"} className="text-xs">
                    {progress.toFixed(0)}%
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Target: {formatCompactCurrency(parseFloat(goal.targetAmount || "0"))} by {goal.targetDate}
                </p>
              </div>
              <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className={`h-full ${isOnTrack ? 'bg-green-500' : 'bg-amber-500'}`}
                  style={{ width: `${Math.min(progress, 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function KeyInsightsSection({ insights }: { insights: any[] }) {
  const highPriorityInsights = insights.filter(i => i.priority === "high" || i.severity === "high").slice(0, 3);

  if (highPriorityInsights.length === 0) {
    return (
      <div>
        <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
          <AlertCircle className="h-4 w-4" />
          Key Insights
        </h3>
        <p className="text-sm text-muted-foreground">No high-priority insights</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
        <AlertCircle className="h-4 w-4" />
        Key Insights
      </h3>
      <div className="space-y-2">
        {highPriorityInsights.map((insight) => (
          <div key={insight.id} className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium">{insight.title}</p>
              <p className="text-xs text-muted-foreground mt-1">{insight.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function OpenActionsSection({ actions, formatCompactCurrency }: { actions: Action[]; formatCompactCurrency: (val: number) => string }) {
  if (actions.length === 0) {
    return (
      <div>
        <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
          <CheckCircle className="h-4 w-4" />
          Open Recommendations
        </h3>
        <p className="text-sm text-muted-foreground">No pending recommendations</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
        <CheckCircle className="h-4 w-4" />
        Open Recommendations ({actions.length})
      </h3>
      <div className="space-y-2">
        {actions.slice(0, 3).map((action) => (
          <div key={action.id} className="flex items-center justify-between p-3 border rounded-lg">
            <div>
              <p className="text-sm font-medium">{action.action}</p>
              <p className="text-xs text-muted-foreground">{action.urgency} priority</p>
            </div>
            {action.impact && (
              <Badge variant="outline" className="text-xs">
                {action.impact}
              </Badge>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function RecentInteractionsSection({ events }: { events: ClientEvent[] }) {
  if (events.length === 0) {
    return (
      <div>
        <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          Recent Interactions
        </h3>
        <p className="text-sm text-muted-foreground">No recent interactions</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
        <Calendar className="h-4 w-4" />
        Recent Interactions
      </h3>
      <div className="space-y-2">
        {events.map((event) => (
          <div key={event.id} className="flex items-start gap-3 p-3 border rounded-lg">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              {event.eventType === "call" ? <Phone className="h-4 w-4" /> : 
               event.eventType === "email" ? <Mail className="h-4 w-4" /> :
               <Calendar className="h-4 w-4" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{event.title}</p>
              {event.outcome && (
                <p className="text-xs text-muted-foreground mt-1">{event.outcome}</p>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                {event.completedDate ? format(parseISO(event.completedDate), "MMM d, yyyy") : "Scheduled"}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PendingTasksSection({ tasks }: { tasks: Task[] }) {
  if (tasks.length === 0) {
    return (
      <div>
        <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
          <CheckCircle className="h-4 w-4" />
          Pending Follow-ups
        </h3>
        <p className="text-sm text-muted-foreground">No pending tasks</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
        <CheckCircle className="h-4 w-4" />
        Pending Follow-ups ({tasks.length})
      </h3>
      <div className="space-y-2">
        {tasks.slice(0, 4).map((task) => (
          <div key={task.id} className="flex items-center justify-between p-2 bg-muted/50 rounded-lg">
            <span className="text-sm">{task.title}</span>
            {task.dueDate && (
              <span className="text-xs text-muted-foreground">
                Due: {format(parseISO(task.dueDate), "MMM d")}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function TalkingPointsSection({ 
  client, 
  portfolio, 
  goals, 
  actions, 
  insights 
}: { 
  client: Client;
  portfolio: Portfolio | undefined;
  goals: Goal[];
  actions: Action[];
  insights: any[];
}) {
  const talkingPoints: string[] = [];

  const ytdReturn = parseFloat(portfolio?.ytdReturn || "0");
  if (ytdReturn > 5) {
    talkingPoints.push(`Highlight strong portfolio performance of +${ytdReturn.toFixed(1)}% YTD`);
  } else if (ytdReturn < 0) {
    talkingPoints.push(`Address portfolio underperformance (${ytdReturn.toFixed(1)}% YTD) and discuss market conditions`);
  }

  if (actions.length > 0) {
    talkingPoints.push(`Review ${actions.length} pending recommendation(s) requiring decision`);
  }

  const underperformingGoals = goals.filter(g => {
    const progress = g.currentAmount && g.targetAmount 
      ? (parseFloat(g.currentAmount) / parseFloat(g.targetAmount)) * 100 
      : 0;
    return progress < 50;
  });
  
  if (underperformingGoals.length > 0) {
    talkingPoints.push(`Discuss strategy for ${underperformingGoals.length} goal(s) that may need attention`);
  }

  const highPriorityInsights = insights.filter(i => i.priority === "high" || i.severity === "high");
  if (highPriorityInsights.length > 0) {
    talkingPoints.push(`Address ${highPriorityInsights.length} high-priority insight(s)`);
  }

  talkingPoints.push("Review and confirm current risk tolerance and investment objectives");
  talkingPoints.push("Discuss any life changes that may affect financial planning");

  return (
    <div>
      <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
        <FileText className="h-4 w-4" />
        Suggested Talking Points
      </h3>
      <ul className="space-y-2">
        {talkingPoints.map((point, index) => (
          <li key={index} className="flex items-start gap-2 text-sm">
            <span className="text-primary font-bold">{index + 1}.</span>
            <span>{point}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
