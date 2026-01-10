import { useQuery } from "@tanstack/react-query";
import { useSearch } from "wouter";
import { api } from "@/lib/api";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, TrendingUp, AlertTriangle } from "lucide-react";
import { useMarket } from "@/contexts/MarketContext";

export default function RetirementLab() {
    const { formatCurrency } = useMarket();
    const search = useSearch();
    const searchParams = new URLSearchParams(search);
    const clientIdParam = searchParams.get('clientId');
    const clientId = clientIdParam ? parseInt(clientIdParam) : 1;

    const { data: profile, isLoading } = useQuery({
        queryKey: ['pension', clientId],
        queryFn: () => api.getPensionProfileByClientId(clientId),
        enabled: !!clientId
    });

    if (isLoading) return <div>Loading retirement data...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-semibold text-primary">Retirement Lab</h2>
                    <p className="text-sm text-muted-foreground">Analyze your SSS/GSIS pension gaps</p>
                </div>
            </div>

            {!profile ? (
                <Card className="border-dashed">
                    <CardContent className="py-8 text-center">
                        <Shield className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                        <h3 className="text-lg font-medium">No Pension Profile Found</h3>
                        <p className="text-muted-foreground mb-4">Set up your profile to estimate your retirement benefits.</p>
                        <Button>Setup Profile</Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Shield className="h-5 w-5 text-blue-600" />
                                Government Pension ({profile.system})
                            </CardTitle>
                            <CardDescription>Estimated benefits based on current contribution</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                                <span className="text-sm text-muted-foreground">Monthly Contribution</span>
                                <span className="font-semibold">{formatCurrency(profile.currentContribution)}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                                <span className="text-sm text-muted-foreground">Years of Service</span>
                                <span className="font-semibold">{profile.yearsOfService} years</span>
                            </div>
                            <div className="pt-4 border-t">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-medium">Projected Monthly Pension</span>
                                    <span className="text-xl font-bold text-primary">
                                        {profile.projectedMonthlyPension
                                            ? formatCurrency(profile.projectedMonthlyPension)
                                            : 'Not calculated'}
                                    </span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-orange-50/50 border-orange-100">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-orange-800">
                                <AlertTriangle className="h-5 w-5" />
                                Income Gap Analysis
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-orange-900 mb-4">
                                Based on your current lifestyle, your projected government pension may only cover
                                <span className="font-bold"> 20-30%</span> of your required retirement income.
                            </p>
                            <Button variant="outline" className="w-full border-orange-200 text-orange-800 hover:bg-orange-100">
                                View Detailed Gap Report
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}
