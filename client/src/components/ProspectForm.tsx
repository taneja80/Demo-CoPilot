import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserPlus, ArrowRight, Target, ClipboardList } from "lucide-react";
import { RiskQuestionnaire } from "./RiskQuestionnaire";

export interface ProspectData {
    name: string;
    age: number;
    riskScore: number;
    paramountGoal: string;
    investmentAmount?: number;
    monthlyContribution?: number;
}

interface ProspectFormProps {
    onSubmit: (data: ProspectData) => void;
    initialData?: Partial<ProspectData>;
    mode?: 'simple' | 'detailed'; // simple for Builder, detailed for Plan
}

export function ProspectForm({ onSubmit, initialData, mode = 'simple' }: ProspectFormProps) {
    const [formData, setFormData] = useState<ProspectData>({
        name: initialData?.name || '',
        age: initialData?.age || 35,
        riskScore: initialData?.riskScore || 50,
        paramountGoal: initialData?.paramountGoal || 'retirement',
        investmentAmount: initialData?.investmentAmount || 100000,
        monthlyContribution: initialData?.monthlyContribution || 1000,
    });

    const handleChange = (field: keyof ProspectData, value: string | number) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const [showRPQ, setShowRPQ] = useState(false);
    const [riskProfileLabel, setRiskProfileLabel] = useState<string>("Moderate");

    const handleRPQComplete = (riskLevel: number, label: string) => {
        // Map 1-5 Scale to Internal 0-100 Score
        let score = 50;
        switch (riskLevel) {
            case 1: score = 20; break; // Conservative
            case 2: score = 40; break; // Mod Conservative
            case 3: score = 60; break; // Balanced
            case 4: score = 80; break; // Growth
            case 5: score = 100; break; // Aggressive
        }

        setFormData(prev => ({ ...prev, riskScore: score }));
        setRiskProfileLabel(label);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <Card className="w-full max-w-2xl mx-auto border-dashed border-2 shadow-sm bg-muted/10">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 font-serif text-2xl text-primary">
                    <UserPlus className="size-6 text-primary" />
                    New Prospect Profile
                </CardTitle>
                <CardDescription>
                    Enter the prospect's details to generate a personalized {mode === 'simple' ? 'portfolio recommendation' : 'financial plan'}.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">

                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input
                                id="name"
                                placeholder="e.g. Maria Santos"
                                value={formData.name}
                                onChange={(e) => handleChange('name', e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="age">Age</Label>
                            <Input
                                id="age"
                                type="number"
                                min={18}
                                max={100}
                                value={formData.age}
                                onChange={(e) => handleChange('age', parseInt(e.target.value))}
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <Label>Risk Assessment</Label>
                            <div className="flex items-center gap-2">
                                <span className={`text-xs font-bold px-2 py-1 rounded border ${formData.riskScore >= 80 ? 'bg-red-50 text-red-700 border-red-200' :
                                    formData.riskScore <= 40 ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                        'bg-yellow-50 text-yellow-700 border-yellow-200'
                                    }`}>
                                    Level {formData.riskScore / 20} ({riskProfileLabel})
                                </span>
                            </div>
                        </div>

                        <div className="bg-muted/30 p-4 rounded-lg space-y-4 border border-dashed border-slate-300">
                            <div className="flex items-center justify-between">
                                <div className="text-sm text-muted-foreground leading-snug max-w-[60%]">
                                    Complete the questionnaire to determine precise risk capacity.
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={(e) => { e.preventDefault(); setShowRPQ(true); }}
                                    className="gap-2 bg-white text-primary hover:text-primary hover:bg-blue-50 whitespace-nowrap"
                                >
                                    <ClipboardList className="size-4" /> Launch Profiler
                                </Button>
                            </div>

                            {/* Read-only slider visualization */}
                            <div className="opacity-60 pointer-events-none relative pt-2">
                                <Slider
                                    value={[formData.riskScore]}
                                    max={100}
                                    step={1}
                                    className="[&>.absolute]:bg-primary"
                                />
                                <div className="flex justify-between text-[10px] text-muted-foreground px-1 mt-1 uppercase tracking-wider font-medium">
                                    <span>Conservative</span>
                                    <span>Balanced</span>
                                    <span>Aggressive</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Primary Financial Goal</Label>
                        <Select
                            value={formData.paramountGoal}
                            onValueChange={(val) => handleChange('paramountGoal', val)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select a goal" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="retirement">Retirement</SelectItem>
                                <SelectItem value="education">Education</SelectItem>
                                <SelectItem value="property">Property Purchase</SelectItem>
                                <SelectItem value="wealth">Wealth Accumulation</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label>Initial Investment ($)</Label>
                            <Input
                                type="number"
                                value={formData.investmentAmount}
                                onChange={(e) => handleChange('investmentAmount', parseFloat(e.target.value))}
                            />
                        </div>
                        {mode === 'detailed' && (
                            <div className="space-y-2">
                                <Label>Monthly Contribution ($)</Label>
                                <Input
                                    type="number"
                                    value={formData.monthlyContribution}
                                    onChange={(e) => handleChange('monthlyContribution', parseFloat(e.target.value))}
                                />
                            </div>
                        )}
                    </div>

                    <Button type="submit" className="w-full gap-2 h-12 text-lg">
                        Generate Recommendation <ArrowRight className="size-4" />
                    </Button>

                </form>
            </CardContent>

            <RiskQuestionnaire
                isOpen={showRPQ}
                onClose={() => setShowRPQ(false)}
                onComplete={handleRPQComplete}
            />
        </Card>
    );
}
