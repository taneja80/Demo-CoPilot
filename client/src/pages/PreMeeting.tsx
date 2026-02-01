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
import { Download, Mail, Presentation, FileText, Sparkles, MessageSquare, Mic, PlayCircle, History, ArrowUpRight, ArrowDownRight, Clock, CheckSquare, Calendar } from 'lucide-react';
import { Transaction } from '@shared/schema';
import { useToast } from '@/hooks/use-toast';
import { useMarket } from '@/contexts/MarketContext';
import { ClientTimeline } from '@/components/ClientTimeline';
import { TaskManager } from '@/components/TaskManager';
import { MeetingBriefingPacket } from '@/components/MeetingBriefingPacket';
import { PersonalizedEmailComposer } from '@/components/PersonalizedEmailComposer';
import { AIBriefPanel } from '@/components/AIBriefPanel';
import { Brain } from 'lucide-react';

import { useLocation } from "wouter";

export default function PreMeeting() {
  const [roleplayMode, setRoleplayMode] = useState(false);
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const clientId = Number(searchParams.get("clientId")) || 1; // Default to 1 if missing
  const [activeTab, setActiveTab] = useState("briefing");
  const { formatCurrency } = useMarket();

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
            className="gap-2 bg-green-600 hover:bg-green-700 text-white shadow-md animate-pulse"
            onClick={() => {
              // In a real app, this would toggle a full screen mode or redirect to a dedicated meeting view
              toast({ title: "Meeting Mode Activated", description: "Recording started. Transcription active." });
              setActiveTab("live-notes");
            }}
          >
            <Mic className="size-4" /> Start Meeting
          </Button>
          <Button
            variant={roleplayMode ? "secondary" : "outline"}
            onClick={() => {
              if (!roleplayMode) toast({ title: "Microphone Active", description: "Listening to your pitch practice..." });
              setRoleplayMode(!roleplayMode);
            }}
            className="gap-2 border-primary/20"
          >
            {roleplayMode ? 'Exit Roleplay' : 'Practice Pitch'}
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
          <TabsTrigger value="live-notes" className="gap-2 text-green-700 data-[state=active]:bg-green-50 data-[state=active]:text-green-800">
            <Mic className="h-4 w-4 animate-pulse" />
            Live Notes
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

        <TabsContent value="live-notes">
          <div className="grid grid-cols-12 gap-6 h-[calc(100vh-16rem)]">
            <div className="col-span-8 flex flex-col">
              <Card className="flex-1 flex flex-col shadow-lg border-2 border-green-100">
                <CardHeader className="bg-green-50/50 pb-3 border-b border-green-100">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg flex items-center gap-2 text-green-800">
                      <Mic className="size-5 text-green-600 animate-pulse" /> Live Transcription & Notes
                    </CardTitle>
                    <Badge variant="outline" className="bg-white text-green-700 border-green-200">Recording Active 00:03:12</Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 p-0 relative">
                  <Textarea
                    className="w-full h-full resize-none border-0 focus-visible:ring-0 p-6 text-lg leading-relaxed font-serif bg-transparent"
                    placeholder="Start typing notes... AI will auto-detect follow-up actions..."
                    defaultValue="Client expressed concern about recent volatility in the Tech sector. We discussed rebalancing into the MAST Income Fund. \n\nACTION: Send updated proposal by Friday.\nACTION: Schedule follow-up meeting for next week."
                  />
                  <div className="absolute bottom-4 right-4 flex gap-2">
                    <Button size="sm" variant="secondary" className="text-xs shadow-sm border">
                      <Sparkles className="size-3 mr-1" /> Enhance Notes
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
            <div className="col-span-4 space-y-4">
              <Card className="bg-slate-50 border-slate-200">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Detected Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-start gap-2 p-2 bg-white rounded border border-slate-100 shadow-sm">
                    <CheckSquare className="size-4 text-primary mt-1" />
                    <div>
                      <p className="text-sm font-medium">Send Proposal</p>
                      <p className="text-xs text-muted-foreground">Due: Friday</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 p-2 bg-white rounded border border-slate-100 shadow-sm">
                    <Calendar className="size-4 text-primary mt-1" />
                    <div>
                      <p className="text-sm font-medium">Schedule Follow-up</p>
                      <p className="text-xs text-muted-foreground">Topic: Rebalancing</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Talking Points</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="text-sm space-y-2 list-disc pl-4 text-slate-700">
                    <li>Review Cash Drag</li>
                    <li>Discuss Tech Sector Overweight</li>
                    <li><strong>Goal:</strong> Secure commitment for $50k transfer</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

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
