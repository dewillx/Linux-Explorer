import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LanguageProvider } from "@/i18n/LanguageContext";
import Layout from "@/components/layout/Layout";
import KonamiEasterEgg from "@/components/KonamiEasterEgg";
import HomePage from "./pages/HomePage";
import HistoryPage from "./pages/HistoryPage";
import QuizPage from "./pages/QuizPage";
import TerminalPage from "./pages/TerminalPage";
import ComparisonPage from "./pages/ComparisonPage";
import OpenSourcePage from "./pages/OpenSourcePage";
import AboutPage from "./pages/AboutPage";
import CommandGamePage from "./pages/CommandGamePage";
import EcosystemPage from "./pages/EcosystemPage";
import CheatsheetPage from "./pages/CheatsheetPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const AnimatedRoutes = () => {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/quiz" element={<QuizPage />} />
        <Route path="/terminal" element={<TerminalPage />} />
        <Route path="/comparison" element={<ComparisonPage />} />
        <Route path="/open-source" element={<OpenSourcePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/command-game" element={<CommandGamePage />} />
        <Route path="/ecosystem" element={<EcosystemPage />} />
        <Route path="/cheatsheet" element={<CheatsheetPage />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <KonamiEasterEgg />
        <BrowserRouter>
          <AnimatedRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
