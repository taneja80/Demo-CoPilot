import React, { useState, useEffect } from 'react';
import { useLocation, useSearch, Link } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertTriangle, Sparkles, CheckCircle2, RotateCcw, PlusCircle, Target, Check, Info, ArrowLeft } from 'lucide-react';
import { api } from '@/lib/api';
import type { MastModel, Client } from '@shared/schema';
import { FinancialEngine } from '@shared/financial-engine';

export default function PortfolioBuilder() {
  // Navigation / URL State
  const [location, setLocation] = useLocation();
  const search = useSearch();
  const searchParams = new URLSearchParams(search);
  const modeParam = searchParams.get('mode');
  const clientIdParam = searchParams.get('clientId');
  const goalIdParam = searchParams.get('goalId');
  const goalTypeParam = searchParams.get('goalType');
  const modelIdParam = searchParams.get('modelId');

  // Local State
  const [risk, setRisk] = useState([65]);
  const [amount, setAmount] = useState(1000000);
  const [goalType, setGoalType] = useState('retirement');
  const [models, setModels] = useState<MastModel[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedModel, setSelectedModel] = useState<MastModel | null>(null);
  const [generatedProposal, setGeneratedProposal] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [goalContext, setGoalContext] = useState<any>(null);

  // Derived Mode
  const mode = modeParam === 'new' ? 'new' : 'rebalance';

  // Goal-specific context
  const getGoalContext = (type: string) => {
    const contexts: Record<string, any> = {
      retirement: {
        title: 'Retirement Planning Portfolio',
        description: 'Build a diversified portfolio for long-term retirement goals with appropriate risk management.',
        recommendedRisk: 65,
        timeHorizon: 'Long-term (15+ years)',
        icon: 'Target',
        color: 'blue'
      },
      property: {
        title: 'Real Estate Investment Portfolio',
        description: 'Create a portfolio focused on property acquisition with capital preservation and growth.',
        recommendedRisk: 45,
        timeHorizon: 'Medium-term (5-10 years)',
        icon: 'Home',
        color: 'green'
      },
      education: {
        title: 'Education Fund Portfolio',
        description: 'Build an education fund with steady growth and lower volatility for future educational expenses.',
        recommendedRisk: 40,
        timeHorizon: 'Medium-term (5-15 years)',
        icon: 'GraduationCap',
        color: 'purple'
      },
      business: {
        title: 'Business Capital Portfolio',
        description: 'Create a growth-oriented portfolio for business capital accumulation and expansion.',
        recommendedRisk: 70,
        timeHorizon: 'Medium-term (3-7 years)',
        icon: 'Briefcase',
        color: 'orange'
      },
      medical: {
        title: 'Medical Emergency Fund',
        description: 'Build a liquid and stable portfolio for medical emergencies and healthcare expenses.',
        recommendedRisk: 20,
        timeHorizon: 'Short-term (1-3 years)',
        icon: 'Heart',
        color: 'red'
      },
      wedding: {
        title: 'Wedding & Family Events Fund',
        description: 'Create a portfolio for wedding expenses and family celebrations with moderate growth.',
        recommendedRisk: 35,
        timeHorizon: 'Short-term (1-5 years)',
        icon: 'Users',
        color: 'pink'
      },
      hajj: {
        title: 'Hajj & Pilgrimage Fund',
        description: 'Build a Shariah-compliant portfolio for pilgrimage savings with ethical investing.',
        recommendedRisk: 30,
        timeHorizon: 'Medium-term (3-10 years)',
        icon: 'MapPin',
        color: 'indigo'
      },
      vehicle: {
        title: 'Vehicle Purchase Portfolio',
        description: 'Create a portfolio for vehicle acquisition with balanced growth and stability.',
        recommendedRisk: 25,
        timeHorizon: 'Short-term (1-4 years)',
        icon: 'Car',
        color: 'yellow'
      },
      home_renovation: {
        title: 'Home Renovation Fund',
        description: 'Build a portfolio for home improvement projects with steady growth.',
        recommendedRisk: 30,
        timeHorizon: 'Short-term (1-5 years)',
        icon: 'Wrench',
        color: 'gray'
      },
      migration: {
        title: 'Migration & Relocation Fund',
        description: 'Create a portfolio for migration expenses with currency diversification.',
        recommendedRisk: 35,
        timeHorizon: 'Medium-term (2-7 years)',
        icon: 'MapPin',
        color: 'cyan'
      },
      family_support: {
        title: 'Family Support & Remittance Portfolio',
        description: 'Build a stable portfolio for family support with regular income generation.',
        recommendedRisk: 25,
        timeHorizon: 'Ongoing',
        icon: 'HandHeart',
        color: 'emerald'
      },
      travel: {
        title: 'Travel & Vacation Fund',
        description: 'Create a portfolio for travel dreams with flexible withdrawal options.',
        recommendedRisk: 40,
        timeHorizon: 'Short-term (1-3 years)',
        icon: 'Plane',
        color: 'sky'
      },
      emergency: {
        title: 'Emergency Fund Portfolio',
        description: 'Build a highly liquid and stable emergency fund for unexpected expenses.',
        recommendedRisk: 15,
        timeHorizon: 'Immediate access',
        icon: 'Umbrella',
        color: 'amber'
      },
      other: {
        title: 'Custom Investment Portfolio',
        description: 'Create a personalized portfolio tailored to your specific financial goals.',
        recommendedRisk: 50,
        timeHorizon: 'Varies',
        icon: 'Target',
        color: 'primary'
      }
    };
    return contexts[type] || contexts.other;
  };

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [modelsData, clientsData] = await Promise.all([
          api.getMastModels(),
          api.getClients()
        ]);
        setModels(modelsData);
        setClients(clientsData);
        
        // Handle goal-specific context
        if (goalTypeParam) {
          const context = getGoalContext(goalTypeParam);
          setGoalContext(context);
          setGoalType(goalTypeParam);
          setRisk([context.recommendedRisk]);
          
          // Pre-select recommended model if available
          const recommendedModel = modelsData.find(m => m.riskLevel === context.recommendedRisk);
          if (recommendedModel) {
            setSelectedModel(recommendedModel);
          }
        } else if (modelsData.length > 0) {
          setSelectedModel(modelsData[0]);
        }
        
        // Handle pre-selected model from URL
        if (modelIdParam && modelsData.length > 0) {
          const preSelectedModel = modelsData.find(m => m.id === parseInt(modelIdParam));
          if (preSelectedModel) {
            setSelectedModel(preSelectedModel);
          }
        }
        
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [goalTypeParam, modelIdParam]);

  // Update context when client changes (via Global Header)
  useEffect(() => {
    if (mode === 'rebalance' && clientIdParam) {
      const client = clients.find(c => c.id.toString() === clientIdParam);
      if (client) {
        setRisk([client.riskScore]);
        setGeneratedProposal(null);
      }
    }
  }, [clientIdParam, mode, clients]);

  // Mode Switch Helper
  const switchMode = (newMode: 'rebalance' | 'new') => {
    const newParams = new URLSearchParams(window.location.search);
    if (newMode === 'new') {
      newParams.set('mode', 'new');
      setGeneratedProposal(null);
      setSelectedModel(null);
    } else {
      newParams.delete('mode'); // Defaults to rebalance
      if (models.length > 0) setSelectedModel(models[0]);
    }
    setLocation(`${location}?${newParams.toString()}`);
  };

  const handleGenerateProposal = () => {
    const proposal = FinancialEngine.suggestAllocation(risk[0], goalType, amount);
    setGeneratedProposal(proposal);
    const matchedModel = models.find(m => m.name === proposal.modelName);
    if (matchedModel) setSelectedModel(matchedModel);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {goalIdParam && (
            <Link href={`/plan?clientId=${clientIdParam || ''}`}>
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowLeft className="size-4" />
                Back to Financial Plan
              </Button>
            </Link>
          )}
          <div>
          {goalContext ? (
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-${goalContext.color}-100 text-${goalContext.color}-600`}>
                  {React.createElement((require('lucide-react') as any)[goalContext.icon], { className: "h-6 w-6" })}
                </div>
                <div>
                  <h1 className="text-3xl font-serif font-bold text-primary">{goalContext.title}</h1>
                  <p className="text-muted-foreground text-sm">{goalContext.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground ml-11">
                <span className="flex items-center gap-1">
                  <span className="font-medium">Recommended Risk:</span> {goalContext.recommendedRisk}/100
                </span>
                <span className="flex items-center gap-1">
                  <span className="font-medium">Time Horizon:</span> {goalContext.timeHorizon}
                </span>
              </div>
            </div>
          ) : (
            <div>
              <h1 className="text-3xl font-serif font-bold text-primary">Portfolio Builder</h1>
              <p className="text-muted-foreground mt-1">Build portfolios aligned with Manulife's House View.</p>
            </div>
          )}
        </div>
        </div>

        <div className="bg-muted p-1 rounded-lg flex items-center">
          <Button
            variant={mode === 'new' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => switchMode('new')}
            className="gap-2"
          >
            <PlusCircle className="size-4" /> New Client
          </Button>
          <Button
            variant={mode === 'rebalance' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => switchMode('rebalance')}
            className="gap-2"
          >
            <RotateCcw className="size-4" /> Existing Client
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6 h-[calc(100vh-12rem)]">

        {/* Left: Inputs */}
        <Card className="col-span-3 h-full flex flex-col bg-slate-50/50">
          <CardHeader>
            <CardTitle className="font-serif">
              {mode === 'new' ? 'Client Discovery' : 'Portfolio Constraints'}
            </CardTitle>
            <CardDescription>
              {mode === 'new' ? 'Define parameters for the new portfolio.' : 'Adjust risk and horizon constraints.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8 flex-1">

            {mode === 'rebalance' && (
              <div className="text-sm p-3 bg-blue-50 text-blue-800 rounded-lg flex gap-2 items-start animate-in fade-in">
                <Info className="size-4 shrink-0 mt-0.5" />
                <div>
                  <strong>Rebalancing for {clients.find(c => c.id.toString() === clientIdParam)?.name || '...'}</strong>
                  <div className="text-xs opacity-80 mt-1">
                    Use the global client selector in the top bar to switch clients.
                  </div>
                </div>
              </div>
            )}

            {mode === 'new' && (
              <div className="space-y-4 animate-in fade-in">
                <div className="space-y-2">
                  <Label>Primary Investment Goal</Label>
                  <Select value={goalType} onValueChange={setGoalType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select goal" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="retirement">Retirement</SelectItem>
                      <SelectItem value="wealth">Wealth Accumulation</SelectItem>
                      <SelectItem value="education">Education</SelectItem>
                      <SelectItem value="short_term">Short Term Parking</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Investment Amount</Label>
                  <Input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                  />
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div className="flex justify-between">
                <Label>Risk Tolerance (1-100)</Label>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-primary">{risk[0]}</span>
                  <span className="text-[10px] uppercase text-muted-foreground bg-white border px-1 rounded">
                    {risk[0] < 30 ? 'Conservative' : risk[0] > 70 ? 'Aggressive' : 'Moderate'}
                  </span>
                </div>
              </div>
              <Slider
                value={risk}
                onValueChange={setRisk}
                max={100}
                step={1}
                className="[&>.absolute]:bg-primary"
              />
            </div>

            <div className="space-y-2">
              <Label>Time Horizon</Label>
              <div className="grid grid-cols-3 gap-2 w-full">
                <Button variant="outline" size="sm" className="w-full text-xs px-1 h-auto py-2 flex flex-col gap-0.5">
                  <span>Short</span>
                  <span className="text-[10px] opacity-70">(1-3 yrs)</span>
                </Button>
                <Button variant="outline" size="sm" className="w-full text-xs px-1 h-auto py-2 flex flex-col gap-0.5">
                  <span>Medium</span>
                  <span className="text-[10px] opacity-70">(3-10 yrs)</span>
                </Button>
                <Button variant="default" size="sm" className="w-full text-xs px-1 hover:bg-primary/90 bg-primary text-primary-foreground h-auto py-2 flex flex-col gap-0.5">
                  <span>Long</span>
                  <span className="text-[10px] opacity-70">(10+ yrs)</span>
                </Button>
              </div>
            </div>

          </CardContent>
          <CardFooter>
            <Button className="w-full gap-2 shadow-md" onClick={handleGenerateProposal}>
              <Sparkles className="size-4" />
              {mode === 'new' ? 'Generate Proposal' : 'Update Constraints'}
            </Button>
          </CardFooter>
        </Card>

        {/* Center: Model Selection */}
        <div className="col-span-6 space-y-4 flex flex-col h-full overflow-hidden">
          <Tabs defaultValue="house" className="w-full flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <TabsList className="w-fit">
                <TabsTrigger value="house">Recommended Strategies</TabsTrigger>
                <TabsTrigger value="custom">Flex-Edit Mode</TabsTrigger>
              </TabsList>

              {mode === 'new' && (
                generatedProposal ? (
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 gap-1">
                    <CheckCircle2 className="size-3" /> Proposal Ready
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-muted-foreground border-slate-200">
                    Awaiting Input
                  </Badge>
                )
              )}
            </div>

            <TabsContent value="house" className="flex-1 overflow-y-auto pr-2 space-y-4">
              {models.length > 0 ? (
                <>
                  {models.map((model) => (
                    <div key={model.id} className="relative">
                      {selectedModel?.id === model.id && (
                        <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-1 h-3/4 bg-primary rounded-r"></div>
                      )}
                      {generatedProposal?.modelName === model.name && (
                        <div className="absolute -top-2 right-4 bg-green-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm z-10 flex items-center gap-1">
                          <Target className="size-3" /> Best Fit
                        </div>
                      )}

                      <Card
                        className={`cursor-pointer transition-all ${selectedModel?.id === model.id
                          ? 'border-primary shadow-md ring-1 ring-primary/10'
                          : 'hover:border-primary/50'
                          }`}
                        onClick={() => setSelectedModel(model)}
                      >
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h3 className="font-serif font-bold text-lg text-foreground">{model.name}</h3>
                              <p className="text-xs text-muted-foreground">{model.description}</p>
                            </div>
                            <div className="text-right">
                              <Badge variant={model.riskLevel >= 4 ? 'destructive' : 'secondary'} className="mb-1">Level {model.riskLevel}</Badge>
                              <div className="text-xs font-mono text-muted-foreground">{model.horizon}</div>
                            </div>
                          </div>

                          {selectedModel?.id === model.id && (
                            <div className="mt-4 pt-4 border-t grid grid-cols-3 gap-2 animate-in slide-in-from-top-2">
                              <div className="text-center p-2 bg-slate-50 rounded">
                                <div className="text-[10px] uppercase text-muted-foreground font-bold">Return</div>
                                <div className="font-bold text-green-700">{model.expectedReturn}%</div>
                              </div>
                              <div className="text-center p-2 bg-slate-50 rounded">
                                <div className="text-[10px] uppercase text-muted-foreground font-bold">Yield</div>
                                <div className="font-bold text-primary">{model.yield}%</div>
                              </div>
                              <div className="text-center p-2 bg-slate-50 rounded">
                                <div className="text-[10px] uppercase text-muted-foreground font-bold">Sharpe</div>
                                <div className="font-bold text-slate-700">{model.sharpe}</div>
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                  ))}
                </>
              ) : (
                <div className="text-center p-8 text-muted-foreground">No strategies available</div>
              )}
            </TabsContent>

            <TabsContent value="custom" className="flex-1 overflow-y-auto pr-2">
              {selectedModel ? (
                <Card className="h-full">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-serif flex items-center gap-2">
                      Customize: {selectedModel.name}
                    </CardTitle>
                    <CardDescription>Adjust individual fund weights below. Changes are previewed on the right.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {selectedModel.funds && Array.isArray(selectedModel.funds) ? (
                      (selectedModel.funds as any[]).map((fund, i) => (
                        <div key={i} className="space-y-2 border-b pb-4 last:border-0">
                          <div className="flex justify-between items-center">
                            <div>
                              <span className="font-medium text-sm">{fund.name}</span>
                              <Badge variant="outline" className="ml-2 text-xs">{fund.assetClass}</Badge>
                            </div>
                            <span className="font-bold text-primary">{fund.weight}%</span>
                          </div>
                          <Slider
                            defaultValue={[fund.weight]}
                            max={100}
                            step={1}
                            className="[&>.absolute]:bg-primary"
                            disabled
                          />
                          <p className="text-xs text-muted-foreground italic">
                            Weight adjustment coming soon. Currently read-only.
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">No fund data available for this model.</p>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <Card className="h-full border-dashed">
                  <CardContent className="flex items-center justify-center h-full flex-col gap-4 text-muted-foreground">
                    <AlertTriangle className="size-8 opacity-50" />
                    <p>Flex-Edit allows customization of specific fund weights. <br /> Select a model first to begin customization.</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Right: Allocation Preview */}
        <Card className="col-span-3 bg-white border-l h-full flex flex-col rounded-none border-y-0 border-r-0 shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="font-serif text-base">Allocation Preview</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-4 space-y-6">
            {selectedModel ? (
              <>
                <div className="h-40 w-40 mx-auto rounded-full border-8 border-slate-100 relative flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">100%</div>
                    <div className="text-xs text-muted-foreground">Invested</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Asset Mix</h4>
                  {selectedModel.funds && Array.isArray(selectedModel.funds) ? (
                    (selectedModel.funds as any[]).map((fund, i) => (
                      <div key={i} className="flex justify-between items-center text-sm border-b pb-2 last:border-0">
                        <div className="flex flex-col">
                          <span className="font-medium text-xs">{fund.name}</span>
                          <span className="text-[10px] text-muted-foreground">{fund.assetClass}</span>
                        </div>
                        <span className="font-bold">{fund.weight}%</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-muted-foreground">Fund data unavailable</p>
                  )}
                </div>

                <div className="pt-4 mt-auto">
                  <Button className="w-full bg-green-600 hover:bg-green-700 text-white shadow-lg gap-2">
                    <Check className="size-4" />
                    {mode === 'new' ? 'Confirm Proposal' : 'Execute Trades'}
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-center p-4">
                <Info className="size-8 mb-2 opacity-50" />
                <p className="text-sm">
                  {mode === 'new' && !generatedProposal
                    ? "Enter discovery inputs and click Generate to see a proposal."
                    : "Select a strategy to view detailed allocation."}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
