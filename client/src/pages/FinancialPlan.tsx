import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Plus, Target, TrendingUp, Shield, ArrowRight, UserPlus, RotateCcw, ArrowLeft, Mail } from "lucide-react";
import GoalsTab from "@/components/financial-plan/GoalsTab";
import RetirementLab from "@/components/financial-plan/RetirementLab";
import PeraManager from "@/components/financial-plan/PeraManager";
import RiskProfileTab from "@/components/financial-plan/RiskProfileTab";
import { ProspectForm, type ProspectData } from "@/components/ProspectForm";
import { FinancialEngine } from "@shared/financial-engine";
import { useToast } from "@/hooks/use-toast";
import { useMarket } from "@/contexts/MarketContext";

import { usePresentation } from "@/context/PresentationContext";

export default function FinancialPlan() {
    const [isProspectMode, setIsProspectMode] = useState(false);
    const [prospectData, setProspectData] = useState<ProspectData | null>(null);
    const { toast } = useToast();
    const { isPresentationMode } = usePresentation();
    const { formatCurrency } = useMarket();

    const handleProspectSubmit = (data: ProspectData) => {
        setProspectData(data);
    };

    const handleReset = () => {
        setProspectData(null);
    };

    const handleEmailSummary = () => {
        const subject = "Financial Plan Summary";
        const body = "Dear Client,\n\nHere is a summary of the financial plan we discussed today...\n\n[Attached Summary]\n\nBest,\nYour Advisor";
        window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        toast({ title: "Email Draft Opened", description: "Functionality simulated." });
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-primary">
                        {isProspectMode ? "New Prospect Plan" : "Financial Plan"}
                    </h1>
                    <p className="text-muted-foreground mt-2">
                        {isProspectMode
                            ? "Generate an initial financial plan for a new prospect."
                            : "Track goals, estimate retirement gaps, and manage tax-advantaged accounts."}
                    </p>
                </div>

                {!isPresentationMode && (
                    <div className="bg-muted p-1 rounded-lg flex items-center">
                        {!isProspectMode && (
                            <Button variant="outline" size="sm" onClick={handleEmailSummary} className="gap-2">
                                <Mail className="size-4" /> Email Summary
                            </Button>
                        )}
                        <Button
                            variant={!isProspectMode ? 'default' : 'ghost'}
                            size="sm"
                            onClick={() => setIsProspectMode(false)}
                            className="gap-2"
                        >
                            <RotateCcw className="size-4" /> Existing Client
                        </Button>
                        <Button
                            variant={isProspectMode ? 'default' : 'ghost'}
                            size="sm"
                            onClick={() => setIsProspectMode(true)}
                            className="gap-2"
                        >
                            <UserPlus className="size-4" /> New Prospect
                        </Button>
                    </div>
                )}
            </div>

            {isProspectMode ? (
                <div className="min-h-[600px]">
                    {!prospectData ? (
                        <div className="max-w-3xl mx-auto py-8 animate-in slide-in-from-bottom-4">
                            <ProspectForm mode="detailed" onSubmit={handleProspectSubmit} />
                        </div>
                    ) : (
                        <div className="space-y-8 animate-in slide-in-from-right-4">
                            <Button variant="outline" onClick={handleReset} className="gap-2">
                                <ArrowLeft className="size-4" /> Edit Details
                            </Button>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <Card className="bg-primary/5 border-primary/20">
                                    <CardHeader>
                                        <CardTitle className="font-serif text-2xl text-primary">Prospect Profile</CardTitle>
                                        <CardDescription>Summary of captured details</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <div className="text-muted-foreground">Name</div>
                                                <div className="font-medium text-lg">{prospectData.name}</div>
                                            </div>
                                            <div>
                                                <div className="text-muted-foreground">Age</div>
                                                <div className="font-medium text-lg">{prospectData.age}</div>
                                            </div>
                                            <div>
                                                <div className="text-muted-foreground">Risk Score</div>
                                                <div className="font-medium text-lg flex items-center gap-2">
                                                    {prospectData.riskScore}
                                                    <Badge variant="outline">{prospectData.riskScore > 60 ? 'Aggressive' : 'Conservative'}</Badge>
                                                </div>
                                            </div>
                                            <div>
                                                <div className="text-muted-foreground">Paramount Goal</div>
                                                <div className="font-medium text-lg capitalize">{prospectData.paramountGoal}</div>
                                            </div>
                                            <div>
                                                <div className="text-muted-foreground">Initial Investment</div>
                                                <div className="font-medium text-lg">{formatCurrency(prospectData.investmentAmount || 0)}</div>
                                            </div>
                                            <div>
                                                <div className="text-muted-foreground">Monthly Contribution</div>
                                                <div className="font-medium text-lg">{formatCurrency(prospectData.monthlyContribution || 0)}</div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <TrendingUp className="size-5 text-green-600" />
                                            Initial Gap Analysis
                                        </CardTitle>
                                        <CardDescription>Estimated projection based on inputs</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-6">
                                        <div className="p-4 bg-slate-50 rounded-lg border text-center">
                                            <div className="text-sm text-muted-foreground mb-1">Projected Value at Age 65</div>
                                            <div className="text-3xl font-bold text-primary">
                                                $2,450,000
                                                <span className="text-sm font-normal text-muted-foreground ml-2">(Est.)</span>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="flex justify-between text-sm">
                                                <span>Goal Target (Est.)</span>
                                                <span className="font-bold">$3,000,000</span>
                                            </div>
                                            <Progress value={82} className="h-2" />
                                            <div className="flex justify-between text-xs text-muted-foreground">
                                                <span>82% Funded</span>
                                                <span className="text-red-500 font-medium">Gap: -$550,000</span>
                                            </div>
                                        </div>
                                        <div className="bg-yellow-50 p-3 rounded text-sm text-yellow-800 border border-yellow-100 flex gap-2">
                                            <Target className="size-4 shrink-0 mt-0.5" />
                                            <p>To close this gap, consider increasing monthly contributions by $500 or adjusting risk exposure.</p>
                                        </div>
                                    </CardContent>
                                    <CardFooter>
                                        <Button
                                            className="w-full gap-2"
                                            onClick={() => {
                                                setIsProspectMode(false);
                                                toast({
                                                    title: "Plan Created",
                                                    description: `Full financial plan initialized for ${prospectData.name}.`,
                                                });
                                            }}
                                        >
                                            Create Full Client Plan <ArrowRight className="size-4" />
                                        </Button>
                                    </CardFooter>
                                </Card>
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                <Tabs defaultValue="goals" className="w-full">
                    <TabsList className="grid w-full grid-cols-4 mb-8">
                        <TabsTrigger value="goals">Goal Tracking</TabsTrigger>
                        <TabsTrigger value="retirement">Retirement Lab</TabsTrigger>
                        <TabsTrigger value="pera">PERA Manager</TabsTrigger>
                        <TabsTrigger value="risk">Risk Profile</TabsTrigger>
                    </TabsList>

                    <TabsContent value="goals" className="space-y-6">
                        <GoalsTab />
                    </TabsContent>

                    <TabsContent value="retirement" className="space-y-6">
                        <RetirementLab />
                    </TabsContent>

                    <TabsContent value="pera" className="space-y-6">
                        <PeraManager />
                    </TabsContent>

                    <TabsContent value="risk" className="space-y-6">
                        <RiskProfileTab />
                    </TabsContent>
                </Tabs>
            )}
        </div>
    );
}
