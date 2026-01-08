import { type Goal, type MastModel, type RiskProfile } from "./schema";

export interface GoalAnalysis {
    requiredMonthlyContribution: number;
    projectedValueAtTerm: number;
    isOnTrack: boolean;
    gap: number;
    recommendedModelId?: number;
}

export const FinancialEngine = {
    /**
     * Calculates the required monthly contribution (PMT) to reach a target amount.
     * Formula: PMT = (FV * r) / ((1 + r)^n - 1)
     * where r = monthly rate, n = total months
     */
    calculateMonthlyTopUp: (
        targetAmount: number,
        currentAmount: number,
        targetDate: Date,
        annualReturnRate: number = 0.08 // Default 8% assumption
    ): number => {
        const now = new Date();
        const monthsRemaining =
            (targetDate.getFullYear() - now.getFullYear()) * 12 +
            (targetDate.getMonth() - now.getMonth());

        if (monthsRemaining <= 0) return 0;

        const monthlyRate = annualReturnRate / 12;

        // Future Value of Current Amount
        const fvCurrent = currentAmount * Math.pow(1 + monthlyRate, monthsRemaining);

        // Shortfall
        const shortfall = targetAmount - fvCurrent;

        if (shortfall <= 0) return 0;

        // PMT Calculation
        const pmt =
            (shortfall * monthlyRate) / (Math.pow(1 + monthlyRate, monthsRemaining) - 1);

        return Math.round(pmt * 100) / 100;
    },

    /**
     * Recommends a MAST model based on time horizon and goal type.
     */
    recommendStrategy: (
        goal: Goal,
        models: MastModel[]
    ): MastModel | undefined => {
        const now = new Date();
        const targetDate = new Date(goal.targetDate);
        const yearsRemaining =
            (targetDate.getFullYear() - now.getFullYear());

        let targetRiskLevel = 3; // Default Balanced

        if (yearsRemaining > 15) targetRiskLevel = 4; // Growth
        else if (yearsRemaining > 5) targetRiskLevel = 3; // Balanced
        else targetRiskLevel = 2; // Conservative

        // Find best matching model
        return models.find(m => m.riskLevel === targetRiskLevel) || models[0];
    },

    calculateDebtServiceRatio(monthlyDebt: number, netIncome: number): number {
        if (netIncome === 0) return 0;
        return (monthlyDebt / netIncome) * 100;
    },

    adjustRiskScore(baseScore: number, profile: RiskProfile): { score: number; reason: string } {
        let score = baseScore;
        let reasons: string[] = [];

        // Family Dependency Factor (Filipino Nuance)
        // Reduce risk capacity if supporting many family members
        if (profile.familyDependencyRatio && profile.familyDependencyRatio > 2) {
            score -= 0.5; // Reduced from 10
            reasons.push("High family dependency reduces risk capacity");
        }

        // Business Owner Mode (Filipino Nuance)
        // Business owners have irregular cash flow, suggesting lower portfolio risk
        if (profile.isBusinessOwner) {
            score -= 0.5; // Reduced from 5
            reasons.push("Business owners need more stability due to cash flow volatility");
        }

        // Debt Service Check
        const dsr = FinancialEngine.calculateDebtServiceRatio(Number(profile.monthlyDebtService ?? 0), Number(profile.netIncome ?? 0));
        if (dsr > 30) {
            score -= 1; // Reduced from 15 (approx 1 point on 5 scale)
            reasons.push("High debt service ratio (>30%) requires prioritizing liquidity over risk");
        }

        // Clamp betweem 1 and 5
        score = Math.max(1, Math.min(5, Math.round(score * 10) / 10)); // Keep 1 decimal precision if needed

        return {
            score: Math.max(0, Math.min(100, score)),
            reason: reasons.length > 0 ? reasons.join(". ") : "Standard risk profile"
        };
    },

    suggestAllocation(riskScore: number, goalType: string, amount: number): {
        riskLevel: number;
        modelName: string;
        allocation: Record<string, number>
    } {
        // Simplified Logic mapping inputs to MAST levels
        let riskLevel = 3; // Moderate default

        if (riskScore < 30) riskLevel = 1; // Conservative
        else if (riskScore < 50) riskLevel = 2; // Moderately Conservative
        else if (riskScore < 70) riskLevel = 3; // Moderate
        else if (riskScore < 85) riskLevel = 4; // Growth
        else riskLevel = 5; // Aggressive

        // Adjust based on Goal Horizon proxy
        if (goalType === 'short_term' && riskLevel > 2) riskLevel = 2;
        if (goalType === 'wealth' && riskLevel < 3) riskLevel += 1;

        // Mock Allocations based on level
        const models: Record<number, any> = {
            1: { name: "MAST Income", alloc: { "Fixed Income": 80, "Cash": 10, "Equities": 10 } },
            2: { name: "MAST Conservative", alloc: { "Fixed Income": 60, "Cash": 5, "Equities": 35 } },
            3: { name: "MAST Balanced", alloc: { "Fixed Income": 40, "Cash": 5, "Equities": 55 } },
            4: { name: "MAST Growth", alloc: { "Fixed Income": 20, "Cash": 5, "Equities": 75 } },
            5: { name: "MAST Aggressive", alloc: { "Fixed Income": 0, "Cash": 5, "Equities": 95 } }
        };

        const model = models[riskLevel] || models[3];

        return {
            riskLevel,
            modelName: model.name,
            allocation: model.alloc
        };
    }
};
