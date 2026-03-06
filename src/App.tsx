import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "@/components/theme-provider";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import BrandProfile from "./pages/BrandProfile";
import CreateCampaign from "./pages/CreateCampaign";
import CampaignHistory from "./pages/CampaignHistory";
import SettingsPage from "./pages/Settings";
import NotFound from "./pages/NotFound";
import Analytics from "./pages/Analytics";
import GenerateImage from "./pages/GenerateImage";
import AssetLibrary from "./pages/AssetLibrary";
import ImageHistory from "./pages/ImageHistory";
import Notifications from "./pages/Notifications";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="light" storageKey="postsips-theme">
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route element={<AppLayout><Outlet /></AppLayout>}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/brand-profile" element={<BrandProfile />} />
              <Route path="/asset-library" element={<AssetLibrary />} />
              <Route path="/create-campaign" element={<CreateCampaign />} />
              <Route path="/generate-image" element={<GenerateImage />} />
              <Route path="/campaign-history" element={<CampaignHistory />} />
              <Route path="/image-history" element={<ImageHistory />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/notifications" element={<Notifications />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
