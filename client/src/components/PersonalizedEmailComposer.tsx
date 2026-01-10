import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useMarket } from "@/contexts/MarketContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Mail, 
  Copy, 
  Send, 
  FileText,
  RefreshCw,
  Check
} from "lucide-react";
import { format } from "date-fns";
import type { Client, Portfolio, Goal } from "@shared/schema";

interface PersonalizedEmailComposerProps {
  clientId: number;
  defaultTemplate?: string;
  onSend?: (email: EmailDraft) => void;
}

interface EmailDraft {
  to: string;
  subject: string;
  body: string;
  templateType: string;
}

type TemplateType = "meeting_followup" | "portfolio_update" | "goal_progress" | "action_reminder" | "quarterly_review";

const templateConfig: Record<TemplateType, { label: string; description: string }> = {
  meeting_followup: { label: "Meeting Follow-up", description: "Thank you email after a client meeting" },
  portfolio_update: { label: "Portfolio Update", description: "Summary of portfolio performance and changes" },
  goal_progress: { label: "Goal Progress", description: "Update on financial goal tracking" },
  action_reminder: { label: "Action Reminder", description: "Reminder about pending recommendations" },
  quarterly_review: { label: "Quarterly Review", description: "Quarterly performance summary" },
};

export function PersonalizedEmailComposer({ clientId, defaultTemplate = "meeting_followup", onSend }: PersonalizedEmailComposerProps) {
  const { formatCurrency, formatCompactCurrency } = useMarket();
  const [templateType, setTemplateType] = useState<TemplateType>(defaultTemplate as TemplateType);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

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

  const { data: actions = [] } = useQuery({
    queryKey: ["actions", clientId],
    queryFn: () => api.getActionsByClientId(clientId),
  });

  const generateEmail = () => {
    if (!client) return;
    
    setIsGenerating(true);
    
    const template = generateTemplate(
      templateType, 
      client, 
      portfolio, 
      goals, 
      actions,
      formatCurrency,
      formatCompactCurrency
    );
    
    setSubject(template.subject);
    setBody(template.body);
    
    setTimeout(() => setIsGenerating(false), 500);
  };

  const copyToClipboard = async () => {
    const fullEmail = `Subject: ${subject}\n\n${body}`;
    await navigator.clipboard.writeText(fullEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSend = () => {
    if (onSend && client) {
      const firstName = client.name?.split(" ")[0] || "client";
      const lastName = client.name?.split(" ")[1] || "user";
      onSend({
        to: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`,
        subject,
        body,
        templateType,
      });
    }
  };

  const firstName = client?.name?.split(" ")[0] || "Client";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Mail className="h-5 w-5" />
          Personalized Email Composer
        </CardTitle>
        <CardDescription>
          Generate personalized emails for {client?.name || "client"}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Email Template</Label>
            <Select value={templateType} onValueChange={(v) => setTemplateType(v as TemplateType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(templateConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key}>
                    <div className="flex flex-col items-start">
                      <span>{config.label}</span>
                      <span className="text-xs text-muted-foreground">{config.description}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button 
            onClick={generateEmail} 
            disabled={!client || isGenerating}
            className="w-full"
          >
            {isGenerating ? (
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <FileText className="h-4 w-4 mr-2" />
            )}
            Generate Email
          </Button>
        </div>

        {(subject || body) && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="to">To</Label>
              <Input 
                id="to" 
                value={`${firstName.toLowerCase()}.${client?.name?.split(" ")[1]?.toLowerCase() || "client"}@example.com`}
                disabled
                className="bg-muted"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input 
                id="subject" 
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Email subject"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="body">Message</Label>
              <Textarea 
                id="body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Email body"
                className="min-h-[300px] font-mono text-sm"
              />
            </div>

            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={copyToClipboard}
                className="flex-1"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 mr-2 text-green-500" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy to Clipboard
                  </>
                )}
              </Button>
              {onSend && (
                <Button onClick={handleSend} className="flex-1">
                  <Send className="h-4 w-4 mr-2" />
                  Send Email
                </Button>
              )}
            </div>
          </div>
        )}

        <div className="border-t pt-4">
          <h4 className="text-sm font-medium mb-3">Quick Personalization Tags</h4>
          <div className="flex flex-wrap gap-2">
            {[
              { tag: "[CLIENT_NAME]", value: client?.name },
              { tag: "[FIRST_NAME]", value: firstName },
              { tag: "[PORTFOLIO_VALUE]", value: portfolio ? formatCompactCurrency(parseFloat(portfolio.totalValue || "0")) : "N/A" },
              { tag: "[YTD_RETURN]", value: portfolio ? `${parseFloat(portfolio.ytdReturn || "0").toFixed(2)}%` : "N/A" },
              { tag: "[DATE]", value: format(new Date(), "MMMM d, yyyy") },
            ].map((item) => (
              <Badge 
                key={item.tag} 
                variant="outline" 
                className="cursor-pointer hover:bg-muted"
                onClick={() => setBody(body + ` ${item.value}`)}
              >
                {item.tag}: {item.value}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function generateTemplate(
  type: TemplateType,
  client: Client,
  portfolio: Portfolio | undefined,
  goals: Goal[],
  actions: any[],
  formatCurrency: (val: number) => string,
  formatCompactCurrency: (val: number) => string
): { subject: string; body: string } {
  const firstName = client.name?.split(" ")[0] || "Client";
  const portfolioValue = portfolio ? formatCompactCurrency(parseFloat(portfolio.totalValue || "0")) : "your portfolio";
  const ytdReturn = portfolio ? parseFloat(portfolio.ytdReturn || "0") : 0;
  const pendingActions = actions.filter(a => a.status !== "completed").length;
  const topGoal = goals[0];

  const templates: Record<TemplateType, { subject: string; body: string }> = {
    meeting_followup: {
      subject: `Thank You for Our Meeting - ${client.name}`,
      body: `Dear ${firstName},

Thank you for taking the time to meet with me today. I truly appreciate the opportunity to discuss your financial goals and portfolio strategy.

Key Points from Our Discussion:
${topGoal ? `- Your ${topGoal.name} goal and progress towards the ${formatCompactCurrency(parseFloat(topGoal.targetAmount || "0"))} target` : "- Your current financial objectives"}
- Current portfolio value: ${portfolioValue}
- Year-to-date performance: ${ytdReturn >= 0 ? '+' : ''}${ytdReturn.toFixed(2)}%
${pendingActions > 0 ? `- ${pendingActions} recommendation(s) pending your review` : ""}

Next Steps:
- I will send over the documents we discussed
- Please review the recommendations at your convenience
- Our next review is scheduled for [DATE]

Please don't hesitate to reach out if you have any questions or concerns in the meantime.

Best regards,
[YOUR NAME]
Financial Advisor`
    },

    portfolio_update: {
      subject: `Portfolio Update - ${format(new Date(), "MMMM yyyy")}`,
      body: `Dear ${firstName},

I wanted to provide you with an update on your investment portfolio.

Portfolio Summary:
- Current Value: ${portfolioValue}
- Year-to-Date Return: ${ytdReturn >= 0 ? '+' : ''}${ytdReturn.toFixed(2)}%
- Risk Level: Moderate

${ytdReturn >= 5 ? "Your portfolio has shown strong performance this year, benefiting from favorable market conditions." : 
  ytdReturn >= 0 ? "Your portfolio has maintained steady growth in line with our investment strategy." :
  "While markets have been challenging, we remain focused on your long-term objectives."}

${pendingActions > 0 ? `\nI have ${pendingActions} recommendation(s) that I'd like to discuss with you to optimize your portfolio further.` : ""}

Please let me know if you'd like to schedule a call to discuss your portfolio in more detail.

Best regards,
[YOUR NAME]
Financial Advisor`
    },

    goal_progress: {
      subject: `Your Financial Goal Progress Update`,
      body: `Dear ${firstName},

I wanted to update you on the progress towards your financial goals.

${goals.length > 0 ? goals.slice(0, 3).map(goal => {
  const progress = goal.currentAmount && goal.targetAmount 
    ? (parseFloat(goal.currentAmount) / parseFloat(goal.targetAmount)) * 100 
    : 0;
  return `${goal.name}:
- Target: ${formatCompactCurrency(parseFloat(goal.targetAmount || "0"))}
- Current: ${formatCompactCurrency(parseFloat(goal.currentAmount || "0"))}
- Progress: ${progress.toFixed(0)}%
- Target Date: ${goal.targetDate || "Not set"}`;
}).join("\n\n") : "No goals currently configured. I'd love to help you set up your financial goals."}

${goals.some(g => {
  const progress = g.currentAmount && g.targetAmount 
    ? (parseFloat(g.currentAmount) / parseFloat(g.targetAmount)) * 100 
    : 0;
  return progress < 50;
}) ? "\nSome goals may benefit from a strategy review. Let's schedule a call to discuss optimization opportunities." : 
"\nYou're making excellent progress towards your goals!"}

Best regards,
[YOUR NAME]
Financial Advisor`
    },

    action_reminder: {
      subject: `Pending Recommendations Requiring Your Attention`,
      body: `Dear ${firstName},

I hope this message finds you well. I wanted to follow up on ${pendingActions} recommendation(s) that are awaiting your review.

${actions.filter(a => a.status !== "completed").slice(0, 3).map((action, i) => 
  `${i + 1}. ${action.title}
   Type: ${action.type}
   ${action.estimatedImpact ? `Estimated Impact: ${formatCompactCurrency(parseFloat(action.estimatedImpact))}` : ""}`
).join("\n\n")}

These recommendations were designed to help optimize your portfolio and move you closer to your financial goals. I'd be happy to schedule a brief call to walk through any questions you might have.

Please let me know when would be a convenient time to connect.

Best regards,
[YOUR NAME]
Financial Advisor`
    },

    quarterly_review: {
      subject: `Q${Math.ceil((new Date().getMonth() + 1) / 3)} ${new Date().getFullYear()} Portfolio Review`,
      body: `Dear ${firstName},

As we conclude another quarter, I wanted to provide you with a comprehensive review of your portfolio performance and outlook.

Quarterly Highlights:
- Portfolio Value: ${portfolioValue}
- Year-to-Date Return: ${ytdReturn >= 0 ? '+' : ''}${ytdReturn.toFixed(2)}%
- Goals on Track: ${goals.filter(g => {
  const progress = g.currentAmount && g.targetAmount 
    ? (parseFloat(g.currentAmount) / parseFloat(g.targetAmount)) * 100 
    : 0;
  return progress >= 50;
}).length} of ${goals.length}

Market Commentary:
[Add brief market commentary here]

Looking Ahead:
- Continue monitoring market conditions
- ${pendingActions > 0 ? `Review ${pendingActions} pending recommendation(s)` : "Portfolio remains well-positioned"}
- Schedule our next quarterly review

I recommend we schedule a call to discuss your portfolio in detail and any adjustments that may be appropriate.

Best regards,
[YOUR NAME]
Financial Advisor`
    }
  };

  return templates[type];
}
