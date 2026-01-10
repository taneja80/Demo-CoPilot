import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Calendar, 
  Phone, 
  Mail, 
  FileText, 
  TrendingUp, 
  CheckCircle, 
  Clock, 
  Users,
  ChevronRight,
  Plus
} from "lucide-react";
import { format, formatDistanceToNow, parseISO } from "date-fns";
import type { ClientEvent } from "@shared/schema";

interface ClientTimelineProps {
  clientId: number;
  maxItems?: number;
  compact?: boolean;
  onAddEvent?: () => void;
}

const eventTypeConfig: Record<string, { icon: React.ComponentType<any>; color: string; label: string }> = {
  meeting: { icon: Users, color: "bg-blue-500", label: "Meeting" },
  call: { icon: Phone, color: "bg-green-500", label: "Call" },
  email: { icon: Mail, color: "bg-purple-500", label: "Email" },
  portfolio_change: { icon: TrendingUp, color: "bg-orange-500", label: "Portfolio" },
  document: { icon: FileText, color: "bg-gray-500", label: "Document" },
  action_taken: { icon: CheckCircle, color: "bg-emerald-500", label: "Action" },
};

const statusConfig: Record<string, { variant: "default" | "secondary" | "outline"; label: string }> = {
  completed: { variant: "default", label: "Completed" },
  scheduled: { variant: "secondary", label: "Scheduled" },
  cancelled: { variant: "outline", label: "Cancelled" },
};

export function ClientTimeline({ clientId, maxItems, compact = false, onAddEvent }: ClientTimelineProps) {
  const { data: events = [], isLoading } = useQuery({
    queryKey: ["clientEvents", clientId],
    queryFn: () => api.getClientEventsByClientId(clientId),
  });

  const sortedEvents = [...events].sort((a, b) => {
    const dateA = a.completedDate || a.scheduledDate || a.createdAt;
    const dateB = b.completedDate || b.scheduledDate || b.createdAt;
    return new Date(dateB!).getTime() - new Date(dateA!).getTime();
  });

  const displayedEvents = maxItems ? sortedEvents.slice(0, maxItems) : sortedEvents;

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  if (events.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Client Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Calendar className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No interactions recorded yet</p>
            {onAddEvent && (
              <Button variant="outline" className="mt-4" onClick={onAddEvent}>
                <Plus className="h-4 w-4 mr-2" />
                Log First Interaction
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Client Timeline
          </CardTitle>
          {onAddEvent && (
            <Button variant="outline" size="sm" onClick={onAddEvent}>
              <Plus className="h-4 w-4 mr-2" />
              Log Event
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className={compact ? "h-[400px]" : "h-[600px]"}>
          <div className="relative">
            <div className="absolute left-[17px] top-0 bottom-0 w-0.5 bg-border" />
            
            <div className="space-y-4">
              {displayedEvents.map((event, index) => (
                <TimelineItem 
                  key={event.id} 
                  event={event} 
                  isFirst={index === 0}
                  compact={compact}
                />
              ))}
            </div>

            {maxItems && sortedEvents.length > maxItems && (
              <div className="mt-4 text-center">
                <Button variant="ghost" size="sm">
                  View all {sortedEvents.length} events
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function TimelineItem({ event, isFirst, compact }: { event: ClientEvent; isFirst: boolean; compact: boolean }) {
  const config = eventTypeConfig[event.eventType] || eventTypeConfig.meeting;
  const statusCfg = statusConfig[event.status || "completed"] || statusConfig.completed;
  const Icon = config.icon;
  
  const eventDate = event.completedDate || event.scheduledDate;
  const formattedDate = eventDate ? format(parseISO(eventDate), "MMM d, yyyy") : "No date";
  const relativeTime = eventDate ? formatDistanceToNow(parseISO(eventDate), { addSuffix: true }) : "";

  return (
    <div className="relative pl-10">
      <div className={`absolute left-0 w-9 h-9 rounded-full flex items-center justify-center ${config.color} text-white shadow-sm`}>
        <Icon className="h-4 w-4" />
      </div>
      
      <div className={`bg-card border rounded-lg p-4 hover:shadow-sm transition-shadow ${isFirst ? 'border-primary/30' : ''}`}>
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-medium text-sm truncate">{event.title}</h4>
              <Badge variant={statusCfg.variant} className="text-xs">
                {statusCfg.label}
              </Badge>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
              <span>{formattedDate}</span>
              <span>•</span>
              <span>{relativeTime}</span>
              {event.createdBy && (
                <>
                  <span>•</span>
                  <span>{event.createdBy}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {!compact && event.description && (
          <p className="text-sm text-muted-foreground mb-2">
            {event.description}
          </p>
        )}

        {!compact && event.outcome && (
          <div className="bg-muted/50 rounded p-2 mt-2">
            <p className="text-xs font-medium text-muted-foreground mb-1">Outcome</p>
            <p className="text-sm">{event.outcome}</p>
          </div>
        )}

        {!compact && event.metadata && typeof event.metadata === 'object' ? (
          <MetadataBadges metadata={event.metadata as Record<string, unknown>} />
        ) : null}
      </div>
    </div>
  );
}

function MetadataBadges({ metadata }: { metadata: Record<string, unknown> }) {
  const location = metadata.location as string | undefined;
  const duration = metadata.duration as string | undefined;
  const attendees = metadata.attendees as string[] | undefined;
  
  if (!location && !duration && !attendees) return null;
  
  return (
    <div className="flex flex-wrap gap-2 mt-2">
      {location && (
        <Badge variant="outline" className="text-xs">
          {location}
        </Badge>
      )}
      {duration && (
        <Badge variant="outline" className="text-xs">
          {duration}
        </Badge>
      )}
      {attendees && Array.isArray(attendees) && (
        <Badge variant="outline" className="text-xs">
          {attendees.length} attendees
        </Badge>
      )}
    </div>
  );
}
