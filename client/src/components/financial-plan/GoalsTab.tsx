import React from 'react';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearch, Link } from "wouter";
import { api } from "@/lib/api";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Plus, Target, TrendingUp, Calendar, Home, Heart, Users, Plane, Car, Wrench, MapPin, HandHeart, Building, Umbrella, GraduationCap, Briefcase } from "lucide-react";
import AddGoalDialog from "./AddGoalDialog";

export default function GoalsTab() {
    const search = useSearch();
    const searchParams = new URLSearchParams(search);
    const clientIdParam = searchParams.get('clientId');
    const clientId = clientIdParam ? parseInt(clientIdParam) : 1;

    const { data: goals, isLoading } = useQuery({
        queryKey: ['goals', clientId],
        queryFn: () => api.getGoalsByClientId(clientId),
        enabled: !!clientId
    });

    if (isLoading) return <div>Loading goals...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-semibold text-primary">Your Financial Goals</h2>
                    <p className="text-sm text-muted-foreground">Track progress towards your life objectives</p>
                </div>
                {clientId && <AddGoalDialog clientId={clientId} />}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {goals?.map((goal) => (
                    <GoalCard key={goal.id} goal={goal} />
                ))}

                {goals?.length === 0 && (
                    <div className="col-span-full text-center py-12 border-2 border-dashed rounded-lg bg-muted/20">
                        <Target className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                        <h3 className="text-lg font-medium">No goals set yet</h3>
                        <p className="text-muted-foreground mb-4">Start planning your future by adding a goal.</p>
                        {clientId && <AddGoalDialog clientId={clientId} />}
                    </div>
                )}
            </div>
        </div>
    );
}

function getGoalIcon(type: string) {
    const iconMap: Record<string, any> = {
        retirement: Target,
        property: Home,
        education: GraduationCap,
        business: Briefcase,
        medical: Heart,
        wedding: Users,
        hajj: MapPin,
        vehicle: Car,
        home_renovation: Wrench,
        migration: MapPin,
        family_support: HandHeart,
        travel: Plane,
        emergency: Umbrella,
        other: Target
    };
    return iconMap[type] || Target;
}

function getGoalColor(type: string) {
    const colorMap: Record<string, string> = {
        retirement: 'bg-blue-100 text-blue-600',
        property: 'bg-green-100 text-green-600',
        education: 'bg-purple-100 text-purple-600',
        business: 'bg-orange-100 text-orange-600',
        medical: 'bg-red-100 text-red-600',
        wedding: 'bg-pink-100 text-pink-600',
        hajj: 'bg-indigo-100 text-indigo-600',
        vehicle: 'bg-yellow-100 text-yellow-600',
        home_renovation: 'bg-gray-100 text-gray-600',
        migration: 'bg-cyan-100 text-cyan-600',
        family_support: 'bg-emerald-100 text-emerald-600',
        travel: 'bg-sky-100 text-sky-600',
        emergency: 'bg-amber-100 text-amber-600',
        other: 'bg-slate-100 text-slate-600'
    };
    return colorMap[type] || 'bg-primary/10 text-primary';
}

function shouldLinkToPortfolioBuilder(type: string) {
    // These goal types should have portfolio builder links
    const portfolioTypes = ['retirement', 'property', 'education', 'business', 'hajj', 'vehicle', 'home_renovation', 'migration', 'family_support'];
    return portfolioTypes.includes(type);
}

function GoalCard({ goal }: { goal: any }) {
    const queryClient = useQueryClient();

    // Fetch Goal Analysis
    const { data: analysis } = useQuery({
        queryKey: ['goal-analysis', goal.id],
        queryFn: () => api.getGoalAnalysis(goal.id),
        enabled: !!goal.id
    });

    // Fetch Linked Portfolio
    const { data: portfolio } = useQuery({
        queryKey: ['portfolio-goal', goal.id],
        queryFn: async () => {
            const p = await api.getPortfolioByGoalId(goal.id);
            return p;
        },
        enabled: !!goal.id
    });

    // Create Portfolio Mutation
    const createPortfolioMutation = useMutation({
        mutationFn: async () => {
            // Create a portfolio based on the recommended model
            const model = analysis?.analysis?.recommendedModel;
            if (!model) throw new Error("No recommendation available");

            return api.createPortfolio({
                clientId: goal.clientId,
                goalId: goal.id,
                totalValue: "0",
                cashPercentage: "100",
                ytdReturn: "0",
                volatility: "0",
                sharpeRatio: "0",
                alpha: "0",
                maxDrawdown: "0",
                return1y: "0",
                return3y: "0",
                aiCommentary: `Portfolio created for goal: ${goal.name}. Strategy: ${model.name}`
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['portfolio-goal', goal.id] });
        }
    });

    const progress = Math.min(100, Math.round((Number(goal.currentAmount) / Number(goal.targetAmount)) * 100));
    const topUp = analysis?.analysis?.requiredMonthlyContribution || 0;
    const strategy = analysis?.analysis?.recommendedModel?.name || "Pending Analysis...";

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'on-track': return 'bg-emerald-500';
            case 'at-risk': return 'bg-amber-500';
            case 'completed': return 'bg-blue-500';
            default: return 'bg-gray-500';
        }
    };

    return (
        <Card className="hover:shadow-md transition-shadow flex flex-col">
            <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${getGoalColor(goal.type)}`}>
                            {React.createElement(getGoalIcon(goal.type), { className: "h-5 w-5" })}
                        </div>
                        <div>
                            <CardTitle className="text-base">{goal.name}</CardTitle>
                            <CardDescription className="capitalize">{goal.type.replace('_', ' ')}</CardDescription>
                        </div>
                    </div>
                    <Badge variant="outline" className={`${getStatusColor(goal.status || 'on-track')} text-white border-none capitalize`}>
                        {(goal.status || 'on-track').replace('-', ' ')}
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-between">
                <div className="space-y-4">
                    <div>
                        <div className="flex justify-between text-sm mb-1.5">
                            <span className="text-muted-foreground">Progress</span>
                            <span className="font-semibold">{progress}%</span>
                        </div>
                        <Progress value={progress} className="h-2" />
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <p className="text-muted-foreground text-xs mb-0.5">Current</p>
                            <p className="font-semibold">₱{Number(goal.currentAmount).toLocaleString()}</p>
                        </div>
                        <div>
                            <p className="text-muted-foreground text-xs mb-0.5">Target</p>
                            <p className="font-semibold">₱{Number(goal.targetAmount).toLocaleString()}</p>
                        </div>
                    </div>

                    {/* New Financial Engine Data */}
                    <div className="bg-muted/30 p-3 rounded-lg space-y-2 mt-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground text-xs">Required Top-up</span>
                            <span className="font-bold text-primary">
                                {topUp > 0 ? `₱${topUp.toLocaleString()}/mo` : 'Fully Funded'}
                            </span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground text-xs">Recommended</span>
                            <span className="font-medium text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                                {strategy}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2 border-t">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>Target Date: {new Date(goal.targetDate).toLocaleDateString()}</span>
                    </div>
                </div>

                <div className="mt-4 pt-4 border-t">
                    {portfolio ? (
                        <div className="space-y-2">
                            <div className="bg-emerald-50 text-emerald-700 p-2 rounded text-xs text-center border border-emerald-200">
                                Linked Portfolio: ₱{Number(portfolio.totalValue).toLocaleString()}
                            </div>
                            {shouldLinkToPortfolioBuilder(goal.type) && (
                                <Link href={`/builder?goalId=${goal.id}&goalType=${goal.type}`}>
                                    <Button variant="outline" className="w-full text-xs h-8">
                                        View in Portfolio Builder
                                    </Button>
                                </Link>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <Button
                                variant="outline"
                                className="w-full text-xs h-8"
                                onClick={() => createPortfolioMutation.mutate()}
                                disabled={createPortfolioMutation.isPending || !analysis?.analysis?.recommendedModel}
                            >
                                {createPortfolioMutation.isPending ? "Creating..." : "Create Strategy Portfolio"}
                            </Button>
                            {shouldLinkToPortfolioBuilder(goal.type) && analysis?.analysis?.recommendedModel && (
                                <Link href={`/builder?goalId=${goal.id}&goalType=${goal.type}&modelId=${analysis.analysis.recommendedModel.id}`}>
                                    <Button variant="ghost" className="w-full text-xs h-8">
                                        Explore in Portfolio Builder
                                    </Button>
                                </Link>
                            )}
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
