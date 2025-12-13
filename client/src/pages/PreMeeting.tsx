import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Download, Mail, Presentation, FileText, Sparkles, MessageSquare } from 'lucide-react';

export default function PreMeeting() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary">Pre-Meeting Prep</h1>
          <p className="text-muted-foreground mt-1">AI-generated briefing and pitch materials.</p>
        </div>
        <div className="flex gap-2">
           <Button variant="outline" className="gap-2"><Mail className="size-4"/> Email Brief</Button>
           <Button className="gap-2 bg-primary"><Presentation className="size-4"/> Export Deck</Button>
        </div>
      </div>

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
                <CardTitle className="font-serif text-base">Pitch Deck Composer</CardTitle>
                <Badge variant="secondary" className="bg-white text-xs font-normal">5 Slides</Badge>
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-0">
               <div className="divide-y">
                 {[
                   { title: '1. Current Situation', content: 'Portfolio Snapshot, Performance vs Benchmark, Drift Analysis' },
                   { title: '2. Key Insight', content: 'Excess Cash is eroding real returns. Inflation protection needed.' },
                   { title: '3. Recommendation', content: 'Reallocate $200k Cash → Private Credit Fund VIII.' },
                   { title: '4. Rationale', content: 'Consistent yield (9-11%), low correlation to public markets.' },
                   { title: '5. Next Steps', content: 'Sign subscription doc, schedule follow-up in 6 months.' }
                 ].map((slide, i) => (
                   <div key={i} className="p-4 hover:bg-muted/20 group">
                     <div className="flex justify-between mb-1">
                       <span className="font-medium text-sm text-primary">{slide.title}</span>
                       <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100"><MessageSquare className="size-3" /></Button>
                     </div>
                     <p className="text-xs text-muted-foreground">{slide.content}</p>
                   </div>
                 ))}
               </div>
            </CardContent>
            <div className="p-4 border-t bg-muted/10">
               <div className="flex items-center justify-between mb-3">
                 <span className="text-xs font-medium text-muted-foreground uppercase">Tone</span>
                 <div className="flex bg-white rounded-md border p-0.5">
                   <button className="px-2 py-0.5 text-xs font-medium rounded bg-muted">Formal</button>
                   <button className="px-2 py-0.5 text-xs text-muted-foreground hover:text-foreground">Casual</button>
                 </div>
               </div>
               <div className="bg-amber-50 border border-amber-100 p-2 rounded text-[10px] text-amber-800 flex gap-2 items-center">
                 <div className="size-1.5 rounded-full bg-amber-500 animate-pulse" />
                 Compliance block auto-inserted: "Capital at risk. Past performance..."
               </div>
            </div>
          </Card>
        </div>

      </div>
    </div>
  );
}
