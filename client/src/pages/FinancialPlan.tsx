import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Plus, Target, TrendingUp, Shield, ArrowRight } from "lucide-react";
import GoalsTab from "@/components/financial-plan/GoalsTab";
import RetirementLab from "@/components/financial-plan/RetirementLab";
import PeraManager from "@/components/financial-plan/PeraManager";
import RiskProfileTab from "@/components/financial-plan/RiskProfileTab";

export default function FinancialPlan() {
    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
                        Financial Plan
                    </h1>
                    <p className="text-muted-foreground mt-2">
                        Track goals, estimate retirement gaps, and manage tax-advantaged accounts.
                    </p>
                </div>
            </div>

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
        </div>
    );
}
