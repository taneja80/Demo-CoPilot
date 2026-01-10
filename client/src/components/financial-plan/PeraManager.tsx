import { useQuery } from "@tanstack/react-query";
import { useSearch } from "wouter";
import { api } from "@/lib/api";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PiggyBank, TrendingUp, Info } from "lucide-react";
import { useMarket } from "@/contexts/MarketContext";

export default function PeraManager() {
    const { formatCurrency } = useMarket();
    const search = useSearch();
    const searchParams = new URLSearchParams(search);
    const clientIdParam = searchParams.get('clientId');
    const clientId = clientIdParam ? parseInt(clientIdParam) : 1;

    const { data: account, isLoading } = useQuery({
        queryKey: ['pera', clientId],
        queryFn: () => api.getPeraAccountByClientId(clientId),
        enabled: !!clientId
    });

    const MAX_CONTRIBUTION = 100000; // Standard limit, 200k for OFW

    if (isLoading) return <div>Loading PERA data...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-semibold text-primary">PERA Manager</h2>
                    <p className="text-sm text-muted-foreground">Personal Equity and Retirement Account (Tax-Free)</p>
                </div>
                <Button variant="outline">
                    Download Tax Certificate
                </Button>
            </div>

            {!account ? (
                <Card className="border-dashed">
                    <CardContent className="py-8 text-center">
                        <PiggyBank className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                        <h3 className="text-lg font-medium">No PERA Key Account Linked</h3>
                        <p className="text-muted-foreground mb-4">Link your PERA account to track tax benefits.</p>
                        <Button>Link Account</Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="md:col-span-2">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <PiggyBank className="h-5 w-5 text-emerald-600" />
                                Account Overview
                            </CardTitle>
                            <CardDescription>Provider: {account.provider}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-muted-foreground">Total Value</p>
                                    <p className="text-2xl font-bold">{formatCurrency(account.totalValue || 0)}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">YTD Contribution</p>
                                    <p className="text-2xl font-bold text-emerald-600">{formatCurrency(account.yearToDateContribution || 0)}</p>
                                    <p className="text-xs text-muted-foreground">of {formatCurrency(MAX_CONTRIBUTION)} limit</p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span>Contribution Check</span>
                                    <span>{Math.round((Number(account.yearToDateContribution) / MAX_CONTRIBUTION) * 100)}% Used</span>
                                </div>
                                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-emerald-500"
                                        style={{ width: `${Math.min(100, (Number(account.yearToDateContribution) / MAX_CONTRIBUTION) * 100)}%` }}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-blue-50/50 border-blue-100">
                        <CardHeader>
                            <CardTitle className="text-blue-800 text-base">Tax Benefit Calculator</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div>
                                    <span className="text-sm text-blue-700">Estimated Tax Credit (5%)</span>
                                    <p className="text-xl font-bold text-blue-900">
                                        {formatCurrency(Number(account.yearToDateContribution) * 0.05)}
                                    </p>
                                </div>
                                <div className="p-3 bg-white/50 rounded text-xs text-blue-800">
                                    <Info className="h-3 w-3 inline mr-1" />
                                    This amount can be deducted from your annual income tax liability.
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}
