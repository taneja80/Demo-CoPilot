import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, RefreshCw, Shield, FileText, AlertTriangle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface AIBriefPanelProps {
  clientId: number;
}

export function AIBriefPanel({ clientId }: AIBriefPanelProps) {
  const [showScriptGenerator, setShowScriptGenerator] = useState(false);
  const [scriptTopic, setScriptTopic] = useState("portfolio review");
  const [scriptTone, setScriptTone] = useState<"formal" | "casual" | "empathetic">("casual");
  const queryClient = useQueryClient();

  const { data: briefData, isLoading: briefLoading, refetch: refetchBrief } = useQuery({
    queryKey: [`/api/clients/${clientId}/ai-brief`],
    queryFn: () => api.getAIBrief(clientId),
    staleTime: 5 * 60 * 1000,
  });

  const { data: behavioralData, isLoading: behavioralLoading } = useQuery({
    queryKey: [`/api/clients/${clientId}/behavioral-score`],
    queryFn: () => api.getBehavioralScore(clientId),
    staleTime: 5 * 60 * 1000,
  });

  const scriptMutation = useMutation({
    mutationFn: () => api.generateScript(clientId, scriptTopic, scriptTone),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/clients/${clientId}/compliance-logs`] });
    },
  });

  const getScoreColor = (score: number) => {
    if (score >= 80) return "bg-red-500";
    if (score >= 60) return "bg-orange-500";
    if (score >= 40) return "bg-yellow-500";
    return "bg-green-500";
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-500" />
            AI Pre-Meeting Brief
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetchBrief()}
            disabled={briefLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-1 ${briefLoading ? "animate-spin" : ""}`} />
            Regenerate
          </Button>
        </CardHeader>
        <CardContent>
          {briefLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ) : briefData?.brief ? (
            <div className="prose prose-sm max-w-none whitespace-pre-wrap text-sm text-muted-foreground">
              {briefData.brief}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">
              Click "Regenerate" to create an AI-powered pre-meeting brief.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            Behavioral Engagement Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          {behavioralLoading ? (
            <Skeleton className="h-20 w-full" />
          ) : behavioralData ? (
            <div className="space-y-3">
              <div className="flex items-center gap-4">
                <div className={`w-16 h-16 rounded-full ${getScoreColor(behavioralData.score)} flex items-center justify-center text-white font-bold text-xl`}>
                  {behavioralData.score}
                </div>
                <div>
                  <p className="font-medium">{behavioralData.recommendation}</p>
                  <p className="text-sm text-muted-foreground">Priority Score</p>
                </div>
              </div>
              {behavioralData.signals.length > 0 && (
                <div className="space-y-1">
                  <p className="text-sm font-medium">Behavioral Signals:</p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {behavioralData.signals.map((signal, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-orange-500">•</span>
                        {signal}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">Unable to calculate engagement score.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-500" />
            Dynamic Script Generator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!showScriptGenerator ? (
            <Button onClick={() => setShowScriptGenerator(true)} variant="outline" className="w-full">
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Custom Script
            </Button>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Topic</label>
                  <Textarea
                    placeholder="e.g., portfolio rebalancing, goal review, new fund recommendation"
                    value={scriptTopic}
                    onChange={(e) => setScriptTopic(e.target.value)}
                    className="h-20"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Tone</label>
                  <Select value={scriptTone} onValueChange={(v) => setScriptTone(v as "formal" | "casual" | "empathetic")}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="casual">Casual & Friendly</SelectItem>
                      <SelectItem value="formal">Formal & Professional</SelectItem>
                      <SelectItem value="empathetic">Empathetic & Supportive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button
                onClick={() => scriptMutation.mutate()}
                disabled={scriptMutation.isPending}
                className="w-full"
              >
                {scriptMutation.isPending ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate Script
                  </>
                )}
              </Button>
              {scriptMutation.data && (
                <div className="space-y-4">
                  <div className="bg-muted p-4 rounded-lg">
                    <h4 className="font-medium mb-2">Generated Script</h4>
                    <div className="prose prose-sm max-w-none whitespace-pre-wrap text-sm">
                      {scriptMutation.data.script}
                    </div>
                  </div>
                  {scriptMutation.data.disclosures.length > 0 && (
                    <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
                      <h4 className="font-medium mb-2 flex items-center gap-2 text-amber-800">
                        <Shield className="h-4 w-4" />
                        Required Disclosures
                      </h4>
                      <ul className="text-sm text-amber-700 space-y-1">
                        {scriptMutation.data.disclosures.map((disclosure, idx) => (
                          <li key={idx}>• {disclosure}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <Shield className="h-5 w-5 text-green-500" />
            Compliance Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              AI interactions logged
            </Badge>
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              Disclosures tracked
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            All AI-generated content is automatically logged for compliance and audit purposes.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
