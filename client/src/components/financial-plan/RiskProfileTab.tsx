
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearch } from "wouter";
import { api } from "@/lib/api";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Shield, AlertTriangle, TrendingUp, Users, Wallet } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { RiskProfile } from "@shared/schema";
import { FinancialEngine } from "@shared/financial-engine";

export default function RiskProfileTab() {
    const search = useSearch();
    const searchParams = new URLSearchParams(search);
    const clientIdParam = searchParams.get('clientId');
    const clientId = clientIdParam ? parseInt(clientIdParam) : 1;
    const queryClient = useQueryClient();
    const { toast } = useToast();

    const { data: profile } = useQuery({
        queryKey: ['risk-profile', clientId],
        queryFn: () => api.getRiskProfileByClientId(clientId),
        enabled: !!clientId
    });

    const [formData, setFormData] = useState({
        riskScore: 50,
        financialKnowledge: "medium",
        familyDependencyRatio: 0,
        isBusinessOwner: false,
        monthlyDebtService: "",
        netIncome: "",
        emergencyFundMonths: 3
    });

    // Load existing data
    useEffect(() => {
        if (profile) {
            setFormData({
                riskScore: profile.riskScore,
                financialKnowledge: profile.financialKnowledge,
                familyDependencyRatio: profile.familyDependencyRatio || 0,
                isBusinessOwner: profile.isBusinessOwner || false,
                monthlyDebtService: profile.monthlyDebtService || "",
                netIncome: profile.netIncome || "",
                emergencyFundMonths: profile.emergencyFundMonths || 3
            });
        }
    }, [profile]);

    const mutation = useMutation({
        mutationFn: async (data: any) => {
            if (!clientId) throw new Error("No client selected");

            // Calculate Risk Category (Simplified logic for demo)
            // Real logic handled by FinancialEngine.adjustRiskScore
            const baseScore = data.riskScore;
            const adjusted = FinancialEngine.adjustRiskScore(baseScore, data);

            let riskCategory = "Moderate";
            if (adjusted.score < 30) riskCategory = "Conservative";
            else if (adjusted.score > 70) riskCategory = "Aggressive";

            return api.createRiskProfile({
                clientId,
                ...data,
                // Ensure numbers are parsed
                familyDependencyRatio: Number(data.familyDependencyRatio),
                monthlyDebtService: data.monthlyDebtService.toString(), // Schema expects string decimal
                netIncome: data.netIncome.toString(),
                riskScore: adjusted.score,
                riskCategory
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['risk-profile', clientId] });
            toast({ title: "Profile Updated", description: "Your risk profile has been recalculated." });
        }
    });

    const handleSubmit = () => {
        mutation.mutate(formData);
    };

    if (!clientId) return <div>Loading...</div>;

    // Calculate simulated results for display
    const simulatedAdjustment = FinancialEngine.adjustRiskScore(formData.riskScore, {
        clientId: 0, id: 0, createdAt: new Date(), ...formData,
        riskScore: formData.riskScore,
        riskCategory: 'Moderate', // Dummy
        monthlyDebtService: formData.monthlyDebtService || "0",
        netIncome: formData.netIncome || "0"
    } as any);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Shield className="h-5 w-5 text-primary" />
                            Sukatan ng Panganib (Risk Profile)
                        </CardTitle>
                        <CardDescription>
                            Understanding your financial situation in the Philippine context.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Filipino Nuances Section */}
                        <div className="space-y-4 border-b pb-6">
                            <h3 className="font-medium flex items-center gap-2 text-emerald-700">
                                <Users className="h-4 w-4" /> Family & Livelihood
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label>Family Members Supported (Sustento)</Label>
                                    <Input
                                        type="number"
                                        value={formData.familyDependencyRatio}
                                        onChange={(e) => setFormData({ ...formData, familyDependencyRatio: parseInt(e.target.value) || 0 })}
                                    />
                                    <p className="text-xs text-muted-foreground">Number of extended family relying on you.</p>
                                </div>

                                <div className="flex items-center space-x-2 pt-8">
                                    <Checkbox
                                        id="bizOwner"
                                        checked={formData.isBusinessOwner}
                                        onCheckedChange={(c) => setFormData({ ...formData, isBusinessOwner: c as boolean })}
                                    />
                                    <Label htmlFor="bizOwner">I am a Business Owner / Self-Employed</Label>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4 border-b pb-6">
                            <h3 className="font-medium flex items-center gap-2 text-rose-700">
                                <Wallet className="h-4 w-4" /> Debt & Cash Flow
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label>Monthly Net Income</Label>
                                    <Input
                                        type="number"
                                        value={formData.netIncome}
                                        onChange={(e) => setFormData({ ...formData, netIncome: e.target.value })}
                                        placeholder="0.00"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Monthly Debt Payments (Utang)</Label>
                                    <Input
                                        type="number"
                                        value={formData.monthlyDebtService}
                                        onChange={(e) => setFormData({ ...formData, monthlyDebtService: e.target.value })}
                                        placeholder="0.00"
                                    />
                                    <p className="text-xs text-muted-foreground">Credit cards, loans, etc.</p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h3 className="font-medium">Self-Assessment</h3>
                            <div className="space-y-3">
                                <Label>How would you describe your investment knowledge?</Label>
                                <RadioGroup
                                    value={formData.financialKnowledge}
                                    onValueChange={(v) => setFormData({ ...formData, financialKnowledge: v })}
                                    className="flex gap-4"
                                >
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="low" id="k-low" />
                                        <Label htmlFor="k-low">Beginner</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="medium" id="k-med" />
                                        <Label htmlFor="k-med">Average</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="high" id="k-high" />
                                        <Label htmlFor="k-high">Advanced</Label>
                                    </div>
                                </RadioGroup>
                            </div>

                            <div className="space-y-2">
                                <Label>Base Risk Tolerance (0 - 100)</Label>
                                <div className="flex items-center gap-4">
                                    <input
                                        type="range"
                                        min="0" max="100"
                                        value={formData.riskScore}
                                        onChange={(e) => setFormData({ ...formData, riskScore: parseInt(e.target.value) })}
                                        className="w-full"
                                    />
                                    <span className="font-bold w-12">{formData.riskScore}</span>
                                </div>
                                <p className="text-xs text-muted-foreground">Move slider: 0 = Avoid loss at all costs, 100 = Maximize growth regardless of swings.</p>
                            </div>
                        </div>

                        <Button onClick={handleSubmit} disabled={mutation.isPending} className="w-full">
                            {mutation.isPending ? "Analyzing..." : "Update Risk Profile"}
                        </Button>
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-6">
                <Card className={`border-t-4 ${simulatedAdjustment.score > 50 ? 'border-t-emerald-500' : 'border-t-amber-500'}`}>
                    <CardHeader>
                        <CardTitle>Your Risk Score</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center space-y-4">
                        <div className="relative h-32 w-32 mx-auto flex items-center justify-center border-4 rounded-full border-muted">
                            <div className="text-3xl font-bold">{simulatedAdjustment.score}</div>
                        </div>
                        <div>
                            <div className="text-lg font-medium text-muted-foreground">
                                {simulatedAdjustment.score < 30 ? "Conservative" : simulatedAdjustment.score > 70 ? "Aggressive" : "Moderate"}
                            </div>
                            <p className="text-sm mt-2 italic">"{simulatedAdjustment.reason}"</p>
                        </div>
                    </CardContent>
                </Card>

                {/* Warnings based on Logic */}
                {Number(formData.monthlyDebtService) > 0 && Number(formData.netIncome) > 0 &&
                    (Number(formData.monthlyDebtService) / Number(formData.netIncome) > 0.3) && (
                        <Alert variant="destructive">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle>Debt Priority Warning</AlertTitle>
                            <AlertDescription>
                                Your debt service ratio is high ({Math.round((Number(formData.monthlyDebtService) / Number(formData.netIncome)) * 100)}%).
                                It is recommended to <strong>pay off high-interest debt</strong> before making significant investments.
                            </AlertDescription>
                        </Alert>
                    )}
            </div>
        </div>
    );
}
