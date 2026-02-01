import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { MarketProvider } from "@/contexts/MarketContext";
import NotFound from "@/pages/not-found";
import AppShell from "@/components/layout/AppShell";
import AdvisorCockpit from "@/pages/AdvisorCockpit";
// import Clients from "@/pages/Clients";
import HealthCheck from "@/pages/HealthCheck";
import PortfolioBuilder from "@/pages/PortfolioBuilder";
import PreMeeting from "@/pages/PreMeeting";
import NBA from "@/pages/NBA";
import FinancialPlan from "@/pages/FinancialPlan";

function Router() {
  return (
    <AppShell>
      <Switch>
        <Route path="/" component={AdvisorCockpit} />
        {/* Clients merged into Cockpit */}
        <Route path="/plan" component={FinancialPlan} />
        <Route path="/builder" component={PortfolioBuilder} />
        <Route path="/health" component={HealthCheck} />
        <Route path="/meeting" component={PreMeeting} />
        <Route path="/nba" component={NBA} />
        <Route component={NotFound} />
      </Switch>
    </AppShell>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MarketProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </MarketProvider>
    </QueryClientProvider>
  );
}

export default App;
