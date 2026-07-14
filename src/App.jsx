import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, useLocation, useNavigate } from "react-router-dom";
import Nav from "./components/Nav";
import Toast from "./components/Toast";
import GalaxyBackground from "./components/GalaxyBackground";
import PageSkeleton from "./components/Skeleton";
import Dashboard from "./pages/Dashboard";

const LogTrade = lazy(() => import("./pages/LogTrade"));
const Journal = lazy(() => import("./pages/Journal"));
const CalendarPage = lazy(() => import("./pages/CalendarPage"));
const Stats = lazy(() => import("./pages/Stats"));
const Settings = lazy(() => import("./pages/Settings"));

const SHORTCUTS = {
  1: "/",
  2: "/log",
  3: "/journal",
  4: "/calendar",
  5: "/stats",
  6: "/settings",
};

function App() {
  const location = useLocation();
  const navigate = useNavigate();

  // Alt+1..6 page shortcuts, Ctrl/Cmd+K jumps to journal search
  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey && SHORTCUTS[e.key]) {
        e.preventDefault();
        navigate(SHORTCUTS[e.key]);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        navigate("/journal");
        requestAnimationFrame(() => document.getElementById("journal-search")?.focus());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate]);

  return (
    <div className="min-h-screen text-ink">
      <GalaxyBackground />
      <Nav />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <Suspense fallback={<PageSkeleton />}>
          <div key={location.pathname} className="page-fade">
            <Routes location={location}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/log" element={<LogTrade />} />
              <Route path="/journal" element={<Journal />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/stats" element={<Stats />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </div>
        </Suspense>
      </main>
      <Toast />
    </div>
  );
}

export default App;
