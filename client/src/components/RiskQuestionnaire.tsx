import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { ArrowRight, ChevronLeft, CheckCircle2 } from 'lucide-react';

interface RiskQuestionnaireProps {
    isOpen: boolean;
    onClose: () => void;
    onComplete: (score: number, profile: string) => void;
}

const QUESTIONS = [
    {
        id: 1,
        question: "What is your primary goal for this investment Portfolio?",
        options: [
            { label: "Preserve my capital (Safety first)", score: 1 },
            { label: "Generate steady income with some growth", score: 2 },
            { label: "Balance between growth and stability", score: 3 },
            { label: "Maximize long-term growth", score: 4 },
            { label: "Aggressive accumulation, willing to take high risks", score: 5 },
        ]
    },
    {
        id: 2,
        question: "How long do you plan to keep this money invested?",
        options: [
            { label: "Less than 3 years", score: 1 },
            { label: "3 to 5 years", score: 2 },
            { label: "5 to 10 years", score: 3 },
            { label: "10 to 15 years", score: 4 },
            { label: "More than 15 years", score: 5 },
        ]
    },
    {
        id: 3,
        question: "If your portfolio dropped 20% in a market crash, what would you do?",
        options: [
            { label: "Sell everything immediately to prevent further loss", score: 1 },
            { label: "Sell some assets to reduce risk", score: 2 },
            { label: "Wait it out (Do nothing)", score: 3 },
            { label: "Buy more (View it as a buying opportunity)", score: 5 },
        ]
    },
    {
        id: 4,
        question: "How would you describe your knowledge of investments?",
        options: [
            { label: "None / Beginner", score: 1 },
            { label: "Basic (Savings, Time Deposits)", score: 2 },
            { label: "Moderate (Mutual Funds, UITFs)", score: 3 },
            { label: "Advanced (Stocks, Bonds, Derivatives)", score: 5 },
        ]
    },
    {
        id: 5,
        question: "What percentage of your total assets does this investment represent?",
        options: [
            { label: "More than 75% (My life savings)", score: 1 },
            { label: "50-75%", score: 2 },
            { label: "25-50%", score: 3 },
            { label: "Less than 10% (Play money)", score: 5 },
        ]
    }
    // ... Add 10-15 more placeholder questions here in production
];

export function RiskQuestionnaire({ isOpen, onClose, onComplete }: RiskQuestionnaireProps) {
    const [currentStep, setCurrentStep] = useState(0);
    const [scores, setScores] = useState<Record<number, number>>({});

    const handleSelect = (score: number) => {
        setScores(prev => ({ ...prev, [currentStep]: score }));
    };

    const handleNext = () => {
        if (currentStep < QUESTIONS.length - 1) {
            setCurrentStep(prev => prev + 1);
        } else {
            calculateResult();
        }
    };

    const calculateResult = () => {
        const totalScore = Object.values(scores).reduce((a, b) => a + b, 0);
        const maxPossible = QUESTIONS.length * 5; // Assuming max score per question is 5
        const percentage = (totalScore / maxPossible) * 100;

        let finalRiskLevel = 3; // Default Balanced
        let profileName = "Balanced";

        // Map percentage to 1-5 scale
        if (percentage <= 25) { finalRiskLevel = 1; profileName = "Conservative"; }
        else if (percentage <= 45) { finalRiskLevel = 2; profileName = "Moderately Conservative"; }
        else if (percentage <= 65) { finalRiskLevel = 3; profileName = "Balanced"; }
        else if (percentage <= 85) { finalRiskLevel = 4; profileName = "Growth"; }
        else { finalRiskLevel = 5; profileName = "Aggressive"; }

        onComplete(finalRiskLevel, profileName);
        onClose();
    };

    const progress = ((currentStep + 1) / QUESTIONS.length) * 100;
    const currentQ = QUESTIONS[currentStep];

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="flex justify-between items-center">
                        <span>Investor Risk Profiling</span>
                        <span className="text-sm font-normal text-muted-foreground">Question {currentStep + 1} of {QUESTIONS.length}</span>
                    </DialogTitle>
                    <DialogDescription>
                        Please answer honestly to determine your ideal investment strategy.
                    </DialogDescription>
                </DialogHeader>

                <div className="py-2">
                    <Progress value={progress} className="h-2 mb-6" />

                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300" key={currentStep}>
                        <h3 className="text-xl font-medium leading-snug">{currentQ.question}</h3>

                        <RadioGroup onValueChange={(val) => handleSelect(Number(val))}>
                            <div className="grid gap-3">
                                {currentQ.options.map((option, idx) => (
                                    <div key={idx} className={`flex items-center space-x-2 border rounded-lg p-4 cursor-pointer hover:bg-muted/50 transition-colors ${scores[currentStep] === option.score ? 'bg-primary/5 border-primary shadow-sm' : ''}`}>
                                        <RadioGroupItem value={option.score.toString()} id={`opt-${idx}`} />
                                        <Label htmlFor={`opt-${idx}`} className="flex-1 cursor-pointer font-normal text-base">
                                            {option.label}
                                        </Label>
                                    </div>
                                ))}
                            </div>
                        </RadioGroup>
                    </div>
                </div>

                <DialogFooter className="flex justify-between items-center sm:justify-between mt-6">
                    <Button variant="ghost" onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))} disabled={currentStep === 0}>
                        <ChevronLeft className="size-4 mr-2" /> Back
                    </Button>
                    <Button onClick={handleNext} disabled={!scores[currentStep]}>
                        {currentStep === QUESTIONS.length - 1 ? (
                            <>Finish & View Profile <CheckCircle2 className="size-4 ml-2" /></>
                        ) : (
                            <>Next Question <ArrowRight className="size-4 ml-2" /></>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
