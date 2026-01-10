import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  CheckSquare, 
  Phone, 
  FileText, 
  Mail, 
  Clock, 
  AlertCircle,
  ChevronRight,
  Plus,
  Calendar
} from "lucide-react";
import { format, parseISO, isAfter, isBefore, addDays } from "date-fns";
import type { Task } from "@shared/schema";

interface TaskManagerProps {
  clientId?: number;
  showAll?: boolean;
  maxItems?: number;
  compact?: boolean;
  onAddTask?: () => void;
}

const taskTypeConfig: Record<string, { icon: React.ComponentType<any>; label: string }> = {
  call: { icon: Phone, label: "Call" },
  follow_up: { icon: Clock, label: "Follow-up" },
  document_request: { icon: FileText, label: "Document" },
  proposal: { icon: FileText, label: "Proposal" },
  review: { icon: CheckSquare, label: "Review" },
  email: { icon: Mail, label: "Email" },
};

const priorityConfig: Record<string, { color: string; label: string }> = {
  high: { color: "text-red-500", label: "High" },
  medium: { color: "text-amber-500", label: "Medium" },
  low: { color: "text-green-500", label: "Low" },
};

const statusConfig: Record<string, { variant: "default" | "secondary" | "outline" | "destructive"; label: string }> = {
  pending: { variant: "secondary", label: "Pending" },
  in_progress: { variant: "default", label: "In Progress" },
  completed: { variant: "outline", label: "Completed" },
  cancelled: { variant: "destructive", label: "Cancelled" },
};

export function TaskManager({ clientId, showAll = false, maxItems, compact = false, onAddTask }: TaskManagerProps) {
  const queryClient = useQueryClient();

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: clientId ? ["tasks", clientId] : ["pendingTasks"],
    queryFn: () => clientId ? api.getTasksByClientId(clientId) : api.getPendingTasks(),
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ id, updates }: { id: number; updates: Partial<Task> }) => 
      api.updateTask(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientId ? ["tasks", clientId] : ["pendingTasks"] });
    },
  });

  const activeTasks = showAll ? tasks : tasks.filter(t => t.status !== "completed" && t.status !== "cancelled");
  
  const sortedTasks = [...activeTasks].sort((a, b) => {
    const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
    const priorityDiff = (priorityOrder[a.priority || "medium"] ?? 1) - (priorityOrder[b.priority || "medium"] ?? 1);
    if (priorityDiff !== 0) return priorityDiff;
    
    if (a.dueDate && b.dueDate) {
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    }
    return 0;
  });

  const displayedTasks = maxItems ? sortedTasks.slice(0, maxItems) : sortedTasks;

  const toggleTaskComplete = (task: Task) => {
    const newStatus = task.status === "completed" ? "pending" : "completed";
    updateTaskMutation.mutate({ 
      id: task.id, 
      updates: { 
        status: newStatus,
        completedAt: newStatus === "completed" ? new Date().toISOString() : null
      } 
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  if (activeTasks.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <CheckSquare className="h-5 w-5" />
            Tasks & Follow-ups
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <CheckSquare className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No pending tasks</p>
            {onAddTask && (
              <Button variant="outline" className="mt-4" onClick={onAddTask}>
                <Plus className="h-4 w-4 mr-2" />
                Add Task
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
            <CheckSquare className="h-5 w-5" />
            Tasks & Follow-ups
            <Badge variant="secondary" className="ml-2">
              {activeTasks.length}
            </Badge>
          </CardTitle>
          {onAddTask && (
            <Button variant="outline" size="sm" onClick={onAddTask}>
              <Plus className="h-4 w-4 mr-2" />
              Add Task
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className={compact ? "h-[300px]" : "h-[500px]"}>
          <div className="space-y-3">
            {displayedTasks.map((task) => (
              <TaskItem 
                key={task.id} 
                task={task} 
                compact={compact}
                onToggleComplete={() => toggleTaskComplete(task)}
                isUpdating={updateTaskMutation.isPending}
              />
            ))}
          </div>

          {maxItems && sortedTasks.length > maxItems && (
            <div className="mt-4 text-center">
              <Button variant="ghost" size="sm">
                View all {sortedTasks.length} tasks
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

interface TaskItemProps {
  task: Task;
  compact: boolean;
  onToggleComplete: () => void;
  isUpdating: boolean;
}

function TaskItem({ task, compact, onToggleComplete, isUpdating }: TaskItemProps) {
  const config = taskTypeConfig[task.taskType || "follow_up"] || taskTypeConfig.follow_up;
  const priorityCfg = priorityConfig[task.priority || "medium"] || priorityConfig.medium;
  const statusCfg = statusConfig[task.status || "pending"] || statusConfig.pending;
  const Icon = config.icon;

  const isOverdue = task.dueDate && task.status !== "completed" && isBefore(parseISO(task.dueDate), new Date());
  const isDueSoon = task.dueDate && task.status !== "completed" && !isOverdue && 
    isBefore(parseISO(task.dueDate), addDays(new Date(), 3));

  return (
    <div className={`flex items-start gap-3 p-3 border rounded-lg transition-colors ${
      isOverdue ? 'border-red-200 bg-red-50/50' : 
      isDueSoon ? 'border-amber-200 bg-amber-50/50' : 
      'hover:bg-muted/50'
    }`}>
      <div className="pt-0.5">
        <Checkbox 
          checked={task.status === "completed"}
          onCheckedChange={onToggleComplete}
          disabled={isUpdating}
          className="data-[state=checked]:bg-green-500"
        />
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <Icon className="h-4 w-4 text-muted-foreground" />
          <h4 className={`font-medium text-sm ${task.status === "completed" ? 'line-through text-muted-foreground' : ''}`}>
            {task.title}
          </h4>
          {isOverdue && (
            <Badge variant="destructive" className="text-xs">
              <AlertCircle className="h-3 w-3 mr-1" />
              Overdue
            </Badge>
          )}
          {isDueSoon && !isOverdue && (
            <Badge variant="secondary" className="text-xs bg-amber-100 text-amber-800">
              Due Soon
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
          {task.dueDate && (
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {format(parseISO(task.dueDate), "MMM d, yyyy")}
            </span>
          )}
          <span className={priorityCfg.color}>
            {priorityCfg.label} Priority
          </span>
          {task.assignedTo && (
            <>
              <span>•</span>
              <span>{task.assignedTo}</span>
            </>
          )}
        </div>

        {!compact && task.description && (
          <p className={`text-sm text-muted-foreground mt-2 ${task.status === "completed" ? 'line-through' : ''}`}>
            {task.description}
          </p>
        )}
      </div>

      <Badge variant={statusCfg.variant} className="text-xs shrink-0">
        {statusCfg.label}
      </Badge>
    </div>
  );
}
