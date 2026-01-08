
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
        riskScore: 3, // Default to Balanced (3) on 1-5 scale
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
            if (adjusted.score < 2) riskCategory = "Conservative";
            else if (adjusted.score > 4) riskCategory = "Aggressive";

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
                            Risk Profile Assessment
                        </CardTitle>
                        <CardDescription>
                            Assess your financial situation and investment comfort level.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Financial Situation Section */}
                        <div className="space-y-4 border-b pb-6">
                            <h3 className="font-medium flex items-center gap-2 text-primary">
                                <Users className="h-4 w-4" /> Dependents & Livelihood
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label>Number of Dependents</Label>
                                    <Input
                                        type="number"
                                        value={formData.familyDependencyRatio}
                                        onChange={(e) => setFormData({ ...formData, familyDependencyRatio: parseInt(e.target.value) || 0 })}
                                    />
                                    <p className="text-xs text-muted-foreground">Family members financially relying on you.</p>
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
                            <h3 className="font-medium flex items-center gap-2 text-primary">
                                <Wallet className="h-4 w-4" /> Income & Debt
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
                                    <Label>Monthly Debt Payments</Label>
                                    <Input
                                        type="number"
                                        value={formData.monthlyDebtService}
                                        onChange={(e) => setFormData({ ...formData, monthlyDebtService: e.target.value })}
                                        placeholder="0.00"
                                    />
                                    <p className="text-xs text-muted-foreground">Total monthly loan repayments.</p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h3 className="font-medium">Risk Tolerance Scale (1-5)</h3>

                            <div className="space-y-3">
                                <Label>Self-Assessed Risk Level</Label>
                                <RadioGroup
                                    value={String(formData.riskScore)}
                                    onValueChange={(v) => setFormData({ ...formData, riskScore: parseInt(v) })}
                                    className="flex flex-wrap gap-4"
                                >
                                    {[
                                        { val: "1", label: "Conservative", desc: "Preservation" },
                                        { val: "2", label: "Mod. Conservative", desc: "Income" },
                                        { val: "3", label: "Balanced", desc: "Growth & Income" },
                                        { val: "4", label: "Growth", desc: "Total Return" },
                                        { val: "5", label: "Aggressive", desc: "Max Growth" }
                                    ].map((option) => (
                                        <div key={option.val} className="flex items-center space-x-2 border p-3 rounded-lg hover:bg-slate-50 transition-colors w-full sm:w-auto">
                                            <RadioGroupItem value={option.val} id={`r-${option.val}`} />
                                            <div className="cursor-pointer">
                                                <Label htmlFor={`r-${option.val}`} className="font-semibold cursor-pointer">{option.val} - {option.label}</Label>
                                                <p className="text-xs text-muted-foreground">{option.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </RadioGroup>
                            </div>
                        </div>

                        <Button onClick={handleSubmit} disabled={mutation.isPending} className="w-full">
                            {mutation.isPending ? "Updating Profile..." : "Save Risk Profile"}
                        </Button>
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-6">
                <Card className={`border-t-4 ${formData.riskScore >= 4 ? 'border-t-emerald-500' : 'border-t-blue-500'}`}>
                    <CardHeader>
                        <CardTitle>Current Risk Level</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center space-y-4">
                        <div className="relative h-32 w-32 mx-auto flex items-center justify-center border-4 rounded-full border-muted bg-slate-50">
                            <div className="text-4xl font-bold text-primary">{formData.riskScore}</div>
                        </div>
                        <div>
                            <div className="text-lg font-medium text-muted-foreground">
                                {formData.riskScore <= 1.5 ? "Conservative" :
                                    formData.riskScore <= 2.5 ? "Moderately Conservative" :
                                        formData.riskScore <= 3.5 ? "Balanced" :
                                            formData.riskScore <= 4.5 ? "Growth" : "Aggressive"}
                            </div>
                            <Progress value={formData.riskScore * 20} className="h-2 mt-4" />
                        </div>
                    </CardContent>
                </Card>

                {/* Warnings based on Logic */}
                {Number(formData.monthlyDebtService) > 0 && Number(formData.netIncome) > 0 &&
                    (Number(formData.monthlyDebtService) / Number(formData.netIncome) > 0.35) && (
                        <Alert variant="destructive">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle>High Debt Ratio</AlertTitle>
                            <AlertDescription>
                                Your debt service ratio is {Math.round((Number(formData.monthlyDebtService) / Number(formData.netIncome)) * 100)}% (Recommended: &lt;35%).
                                Consider reducing debt before aggressive investing.
                            </AlertDescription>
                        </Alert>
                    )}
            </div>
        </div>
    );
}
