import { useEffect } from "react";
import { Switch, Route } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import BottomNav from "@/components/BottomNav";
import Dashboard from "@/pages/Dashboard";
import Trainings from "@/pages/Trainings";
import Videos from "@/pages/Videos";
import Championships from "@/pages/Championships";
import Health from "@/pages/Health";
import Coach from "@/pages/Coach";
import NotFound from "@/pages/NotFound";
import { storageService } from "@/services/storage/storageService";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 1000 * 60 * 5 } },
});

function AppInit() {
  useEffect(() => {
    // Seed default data on first visit
    storageService.getVideos();
  }, []);
  return null;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppInit />
      <div
        className="min-h-screen relative"
        style={{
          backgroundColor: "#050505",
          maxWidth: "430px",
          margin: "0 auto",
        }}
      >
        {/* Global scan line for tech feel */}
        <div
          className="pointer-events-none fixed inset-0 overflow-hidden z-0"
          style={{ maxWidth: "430px", margin: "0 auto" }}
        >
          <div
            className="absolute left-0 right-0 h-[1px] opacity-20"
            style={{
              background: "linear-gradient(90deg, transparent, #F5B700, transparent)",
              animation: "scan-line 6s linear infinite",
            }}
          />
        </div>

        {/* Routes */}
        <div className="pb-20 min-h-screen overflow-y-auto relative z-10">
          <Switch>
            <Route path="/" component={Dashboard} />
            <Route path="/treinos" component={Trainings} />
            <Route path="/videos" component={Videos} />
            <Route path="/campeonatos" component={Championships} />
            <Route path="/saude" component={Health} />
            <Route path="/treinador" component={Coach} />
            <Route component={NotFound} />
          </Switch>
        </div>

        <BottomNav />
      </div>
    </QueryClientProvider>
  );
}
