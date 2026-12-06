import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import CaseStudies from "./pages/CaseStudies";
import Insights from "./pages/Insights";
import DeveloperPortfolio from "./pages/DeveloperPortfolio";
import SoulTrainsCaseStudy from "./pages/SoulTrainsCaseStudy";
import CapabilitiesDeck from "./pages/CapabilitiesDeck";
import Servicios from "./pages/Servicios";
import SillagePreview from "./pages/SillagePreview";
import SillageProject from "./pages/SillageProject";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/classic" element={<Navigate to="/" replace />} />
          <Route path="/case-studies" element={<CaseStudies />} />
          <Route path="/case-studies/soul-trains-eatery" element={<SoulTrainsCaseStudy />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/developer" element={<DeveloperPortfolio />} />
          <Route path="/capabilities" element={<CapabilitiesDeck />} />
          <Route path="/servicios" element={<Servicios />} />
          <Route path="/sillage-preview" element={<SillagePreview />} />
          <Route path="/sillage-preview/work/:projectId" element={<SillageProject />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;