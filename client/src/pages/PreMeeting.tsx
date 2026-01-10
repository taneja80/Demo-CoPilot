import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Download, Mail, Presentation, FileText, Sparkles, MessageSquare, Mic, PlayCircle, History, ArrowUpRight, ArrowDownRight, Clock, CheckSquare } from 'lucide-react';
import { Transaction } from '@shared/schema';
import { useToast } from '@/hooks/use-toast';
import { useMarket } from '@/contexts/MarketContext';
import { ClientTimeline } from '@/components/ClientTimeline';
import { TaskManager } from '@/components/TaskManager';
import { MeetingBriefingPacket } from '@/components/MeetingBriefingPacket';
import { PersonalizedEmailComposer } from '@/components/PersonalizedEmailComposer';
import { AIBriefPanel } from '@/components/AIBriefPanel';
import { Brain } from 'lucide-react';

export default function PreMeeting() {
  const [roleplayMode, setRoleplayMode] = useState(false);
  const [activeTab, setActiveTab] = useState("briefing");
  const { formatCurrency } = useMarket();
  const clientId = 1;

  const { data: transactions } = useQuery<Transaction[]>({
    queryKey: ['/api/transactions/client/1'],
  });

  const { toast } = useToast();

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary">Client Briefing</h1>
          <p className="text-muted-foreground mt-1">Briefing checklist & pitch generation for upcoming engagement</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={roleplayMode ? "secondary" : "outline"}
            onClick={() => {
              if (!roleplayMode) toast({ title: "Microphone Active", description: "Listening to your pitch practice..." });
              setRoleplayMode(!roleplayMode);
            }}
            className="gap-2 border-primary/20"
          >
            <Mic className="size-4" /> {roleplayMode ? 'Exit Roleplay' : 'Practice Pitch'}
          </Button>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => {
              toast({ title: "Opening Mail Client", description: "Drafting briefing email..." });
              window.location.href = "mailto:?subject=Client Briefing&body=Attached is the briefing document.";
            }}
          >
            <Mail className="size-4" /> Email Brief
          </Button>
          <Button
            className="gap-2 bg-primary"
            onClick={() => {
              toast({ title: "Downloading Deck", description: "Generating PDF presentation..." });
              // Simulate download
              setTimeout(() => {
                const link = document.createElement('a');
                link.download = 'Client_Presentation_Deck.pdf';
                link.href = 'data:application/pdf;base64,JVBERi0xLjcKCjEgMCBvYmogICUgZW50cnkgcG9pbnQKPDwKICAvVHlwZSAvQ2F0YWxvZwogIC9QYWdlcyAyIDAgUgo+PgplbmRvYmoKCjIgMCBvYmoKPDwKICAvVHlwZSAvUGFnZXwKICAvTWVkaWFCb3ggWyAwIDAgMjAwIDIwMCBdCiAgL0NvdW50IDEKICAvS2lkcyBbIDMgMCBSIF0KPj4KZW5kb2JqCgozIDAgb2JqCjw8CiAgL1R5cGUgL1BhZ2UKICAvUGFyZW50IDIgMCBSCj4+CmVuZG9iagoKeHJlZgowIDQKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDEwIDAwMDAwIG4gCjAwMDAwMDAwNjAgMDAwMDAgbiAKMDAwMDAwMDE1NyAwMDAwMCBuIAp0cmFpbGVyCjw8CiAgL1NpemUgNAogIC9Sb290IDEgMCBSCj4+CnN0YXJ0eHJlZgoxNzMKJSVFT0YK';
                link.click();
              }, 1000);
            }}
          >
            <Presentation className="size-4" /> Export Deck
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5 mb-6">
          <TabsTrigger value="briefing" className="gap-2">
            <Sparkles className="h-4 w-4" />
            Quick Briefing
          </TabsTrigger>
          <TabsTrigger value="ai-brief" className="gap-2">
            <Brain className="h-4 w-4" />
            AI Brief
          </TabsTrigger>
          <TabsTrigger value="packet" className="gap-2">
            <FileText className="h-4 w-4" />
            Briefing Packet
          </TabsTrigger>
          <TabsTrigger value="timeline" className="gap-2">
            <Clock className="h-4 w-4" />
            Timeline & Tasks
          </TabsTrigger>
          <TabsTrigger value="email" className="gap-2">
            <Mail className="h-4 w-4" />
            Email Composer
          </TabsTrigger>
        </TabsList>

        <TabsContent value="briefing">
          {roleplayMode ? (
            <div className="grid grid-cols-2 gap-8 h-[calc(100vh-16rem)] animate-in zoom-in-95 duration-300">
              <Card className="bg-sidebar text-sidebar-foreground border-none flex flex-col justify-center items-center text-center p-12 space-y-6">
                <div className="size-24 rounded-full bg-sidebar-primary/20 flex items-center justify-center animate-pulse">
                  <Mic className="size-10 text-sidebar-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-serif font-bold mb-2">Listening...</h2>
                  <p className="text-sidebar-foreground/60 max-w-md mx-auto">Read the script aloud. AI will critique your tone, pace, and coverage of key compliance points.</p>
                </div>
                <Button size="lg" className="bg-red-500 hover:bg-red-600 text-white rounded-full h-16 w-16 p-0">
                  <div className="size-6 bg-white rounded-sm" />
                </Button>
              </Card>
              <Card className="flex flex-col">
                <CardHeader>
                  <CardTitle>AI Feedback</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 bg-muted/30 rounded-lg m-6 mt-0 p-6 flex flex-col justify-center items-center text-muted-foreground border-2 border-dashed border-muted">
                  <span className="text-sm">Feedback will appear here after you finish recording.</span>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="grid grid-cols-12 gap-8">

          {/* Left: Auto-generated Briefing */}
          <div className="col-span-7 space-y-6">
            <Card className="bg-gradient-to-br from-white to-slate-50">
              <CardHeader>
                <CardTitle className="font-serif flex items-center gap-2">
                  <Sparkles className="size-5 text-sidebar-primary" />
                  Executive Summary
                </CardTitle>
                <CardDescription>Generated based on last 90 days of activity and market movements.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-white rounded-lg border border-slate-100 shadow-sm space-y-1">
                  <h3 className="font-medium text-sm text-primary">Portfolio Changes</h3>
                  <p className="text-sm text-muted-foreground">Since last review (Oct 12), portfolio value increased by <span className="text-green-600 font-medium">+$142k</span> driven by Tech sector rally. Cash weight has drifted high.</p>
                </div>

                <div className="p-4 bg-white rounded-lg border border-slate-100 shadow-sm space-y-1">
                  <h3 className="font-medium text-sm text-primary">Missed Opportunities</h3>
                  <p className="text-sm text-muted-foreground">Client did not participate in the Private Credit capital call sent last month. <span className="text-amber-600 cursor-pointer underline decoration-dotted">Review reasons?</span></p>
                </div>

                <div className="p-4 bg-white rounded-lg border border-slate-100 shadow-sm space-y-1">
                  <h3 className="font-medium text-sm text-primary">Life Signals</h3>
                  <p className="text-sm text-muted-foreground">Client's daughter turns 18 next month. <span className="font-medium text-sidebar-primary">Opportunity: Discuss custodial accounts or education trust.</span></p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3 border-b bg-muted/20">
                <CardTitle className="font-serif text-lg flex items-center gap-2">
                  <History className="size-4 text-muted-foreground" />
                  Recent Transactions
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {transactions && transactions.length > 0 ? (
                  <div className="divide-y">
                    {transactions.map((tx) => (
                      <div key={tx.id} className="flex items-center justify-between p-4 hover:bg-muted/10 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-full ${tx.type === 'buy' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {tx.type === 'buy' ? <ArrowDownRight className="size-4" /> : <ArrowUpRight className="size-4" />}
                          </div>
                          <div>
                            <p className="font-medium text-sm text-primary">{tx.fundName}</p>
                            <p className="text-xs text-muted-foreground">{new Date(tx.date).toLocaleDateString()} • {tx.type.toUpperCase()}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className={`block font-bold text-sm ${tx.type === 'buy' ? 'text-green-600' : 'text-red-600'}`}>
                            {tx.type === 'buy' ? '+' : '-'}{formatCurrency(parseFloat(tx.amount))}
                          </span>
                          <Badge variant="outline" className="text-[10px] h-5">{tx.status}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-muted-foreground text-sm">
                    No recent transactions found.
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="font-serif text-lg">Suggested Talking Points</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {[
                    "Review cash drag performance impact (approx. 1.2% opportunity cost).",
                    "Discuss 'Legacy' horizon and interest in intergenerational wealth transfer.",
                    "Reconfirm risk tolerance given recent market volatility."
                  ].map((point, i) => (
                    <div key={i} className="flex items-start gap-2 p-2 hover:bg-muted/50 rounded transition-colors cursor-pointer">
                      <Checkbox id={`pt-${i}`} className="mt-1" />
                      <label htmlFor={`pt-${i}`} className="text-sm leading-snug cursor-pointer select-none">{point}</label>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right: Pitch Composer */}
          <div className="col-span-5 flex flex-col h-[calc(100vh-12rem)]">
            <Card className="flex-1 flex flex-col border-2 border-primary/5 shadow-lg">
              <CardHeader className="bg-muted/30 border-b">
                <div className="flex justify-between items-center">
                  <CardTitle className="font-serif text-base">Pitch Script (3-Part Structure)</CardTitle>
                  <Badge variant="secondary" className="bg-white text-xs font-normal">Generated by GPT-4</Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto p-0">
                <div className="divide-y">
                  {[
                    { title: '1. Opening', content: '"Eleanor, looking at the last quarter, we’ve seen great growth in Tech, but it has left us overexposed there and sitting on too much cash."' },
                    { title: '2. Rationale (The "Why")', content: '"To protect your gains and generate consistent income, I recommend reallocating that excess cash into our MAST Stable Income model. This reduces concentration risk."' },
                    { title: '3. Closing', content: '"If you agree with this defensive positioning, I can execute the trade today. Shall we proceed?"' },
                  ].map((slide, i) => (
                    <div key={i} className="p-4 hover:bg-muted/20 group">
                      <div className="flex justify-between mb-2">
                        <span className="font-bold text-xs uppercase tracking-wide text-primary">{slide.title}</span>
                        <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100"><PlayCircle className="size-3" /></Button>
                      </div>
                      <p className="text-sm text-foreground/80 italic font-serif leading-relaxed">{slide.content}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
              <div className="p-4 border-t bg-muted/10">
                <div className="bg-amber-50 border border-amber-100 p-2 rounded text-[10px] text-amber-800 flex gap-2 items-center">
                  <div className="size-1.5 rounded-full bg-amber-500 animate-pulse" />
                  Compliance Guardrail: "PDIC Disclaimer included. Past performance is not indicative of future returns."
                </div>
              </div>
            </Card>
            </div>
          </div>
        )}
        </TabsContent>

        <TabsContent value="ai-brief">
          <AIBriefPanel clientId={clientId} />
        </TabsContent>

        <TabsContent value="packet">
          <MeetingBriefingPacket 
            clientId={clientId}
            onPrint={() => window.print()}
            onExportPDF={() => toast({ title: "Exporting PDF", description: "Generating briefing packet..." })}
          />
        </TabsContent>

        <TabsContent value="timeline">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ClientTimeline clientId={clientId} />
            <TaskManager clientId={clientId} />
          </div>
        </TabsContent>

        <TabsContent value="email">
          <PersonalizedEmailComposer 
            clientId={clientId}
            onSend={(email) => {
              toast({ 
                title: "Email Ready", 
                description: `Draft prepared for ${email.to}` 
              });
            }}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
