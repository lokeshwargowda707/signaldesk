import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { SignalDeskProvider } from "./context/SignalDeskContext";
import Layout from "./components/Layout";
import AiChatbot from "./components/AiChatbot";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import ComparisonPage from "./pages/ComparisonPage";
import WeeklyPage from "./pages/WeeklyPage";
import DebatePage from "./pages/DebatePage";
import PortfolioPage from "./pages/PortfolioPage";
import MarketGuidePage from "./pages/MarketGuidePage";
import ProfilePage from "./pages/ProfilePage";

function ConsoleShell() {
  const { user } = useAuth();

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<LoginPage />} />
      </Routes>
    );
  }

  return (
    <SignalDeskProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/compare" element={<ComparisonPage />} />
          <Route path="/weekly" element={<WeeklyPage />} />
          <Route path="/debate" element={<DebatePage />} />
          <Route path="/debate/:runId" element={<DebatePage />} />
          <Route path="/portfolio" element={<PortfolioPage />} />
          <Route path="/guide" element={<MarketGuidePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
      <AiChatbot />
    </SignalDeskProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ConsoleShell />
      </BrowserRouter>
    </AuthProvider>
  );
}
