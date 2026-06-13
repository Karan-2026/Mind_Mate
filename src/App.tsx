import React, { useState, useEffect } from "react";
import { UserProfile, MoodLogEntry, ChatMessage } from "./types";
import { getDemoProfile, getDemoHistory, generateDemoLogs } from "./demoData";

// Screen components
import Onboarding from "./components/Onboarding";
import HomeDashboard from "./components/HomeDashboard";
import DailyCheckin from "./components/DailyCheckin";
import AICompanion from "./components/AICompanion";
import InsightsDashboard from "./components/InsightsDashboard";
import WellnessToolkit from "./components/WellnessToolkit";

// Icons
import { Heart, Home, CalendarCheck, MessageSquareShare, BarChart3, Pill, LogOut, RotateCcw, AlertTriangle, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [logs, setLogs] = useState<MoodLogEntry[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [emergencyLogs, setEmergencyLogs] = useState<any[]>([]);
  
  // Navigation
  const [activeTab, setActiveTab] = useState<string>("home");
  const [onboardingActive, setOnboardingActive] = useState<boolean>(false);
  const [initialActiveExercise, setInitialActiveExercise] = useState<string>("");

  // Quick state sync to reset or populate Arjun
  useEffect(() => {
    const savedProfile = localStorage.getItem("mindmate_profile");
    const savedLogs = localStorage.getItem("mindmate_logs");
    const savedChat = localStorage.getItem("mindmate_chat");
    const savedEmergencies = localStorage.getItem("mindmate_emergency");

    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
      setLogs(savedLogs ? JSON.parse(savedLogs) : []);
      setChatHistory(savedChat ? JSON.parse(savedChat) : []);
      setEmergencyLogs(savedEmergencies ? JSON.parse(savedEmergencies) : []);
    } else {
      // PRE-POPULATE DEMO DATA FOR arjun on first load
      const demoProfile = getDemoProfile();
      const demoLogs = generateDemoLogs();
      const demoChat = getDemoHistory();
      
      localStorage.setItem("mindmate_profile", JSON.stringify(demoProfile));
      localStorage.setItem("mindmate_logs", JSON.stringify(demoLogs));
      localStorage.setItem("mindmate_chat", JSON.stringify(demoChat));
      
      setProfile(demoProfile);
      setLogs(demoLogs);
      setChatHistory(demoChat);
    }
  }, []);

  // Save changes to localStorage helper
  const handleSaveProfile = (newProfile: UserProfile) => {
    localStorage.setItem("mindmate_profile", JSON.stringify(newProfile));
    setProfile(newProfile);
    setOnboardingActive(false);
  };

  const handleSaveLog = (newEntry: MoodLogEntry) => {
    // Check if we replace or append
    const updated = logs.filter((l) => l.date !== newEntry.date);
    const finalLogs = [newEntry, ...updated];
    // Limit to last 90 days
    if (finalLogs.length > 90) {
      finalLogs.pop();
    }
    localStorage.setItem("mindmate_logs", JSON.stringify(finalLogs));
    setLogs(finalLogs);
  };

  const handleSaveChatHistory = (newHistory: ChatMessage[]) => {
    localStorage.setItem("mindmate_chat", JSON.stringify(newHistory));
    setChatHistory(newHistory);
  };

  const handleClearChatHistory = () => {
    localStorage.removeItem("mindmate_chat");
    setChatHistory([]);
  };

  const handleLogEmergency = (timestamp: string, triggerMsg: string) => {
    const freshLog = { timestamp, triggerMsg };
    const updated = [...emergencyLogs, freshLog];
    localStorage.setItem("mindmate_emergency", JSON.stringify(updated));
    setEmergencyLogs(updated);
  };

  // Reset helper for judges
  const handleResetForJudge = () => {
    localStorage.removeItem("mindmate_profile");
    localStorage.removeItem("mindmate_logs");
    localStorage.removeItem("mindmate_chat");
    localStorage.removeItem("mindmate_emergency");
    
    setProfile(null);
    setLogs([]);
    setChatHistory([]);
    setEmergencyLogs([]);
    setOnboardingActive(true);
    setActiveTab("home");
  };

  // Switch tab trigger from outside components
  const handleNavigateAndSetExercise = (tab: string, exerciseId: string) => {
    setActiveTab(tab);
    setInitialActiveExercise(exerciseId);
  };

  if (!profile || onboardingActive) {
    return <Onboarding onComplete={handleSaveProfile} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col md:flex-row relative">
      
      {/* Sidebar navigation on Desktop */}
      <aside className="hidden md:flex md:w-64 bg-white border-r border-slate-200 flex-col justify-between py-6 px-4 shrink-0 font-sans">
        <div className="space-y-8">
          
          {/* Logo & title */}
          <div className="flex items-center gap-2 px-2">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-100">
              <Heart className="w-6 h-6 fill-purple-500" />
            </div>
            <div>
              <span className="text-lg font-display font-extrabold tracking-tight text-slate-800 block">MindMate</span>
              <span className="text-[10px] text-slate-400 font-mono tracking-wider font-extrabold uppercase">Exam Trackroom</span>
            </div>
          </div>

          {/* Nav list */}
          <nav className="space-y-2">
            {[
              { id: "home", label: "Dashboard", icon: Home },
              { id: "daily-checkin", label: "Check-In Logs", icon: CalendarCheck },
              { id: "ai-companion", label: "AI Chat Room", icon: MessageSquareShare },
              { id: "insights", label: "Analytics", icon: BarChart3 },
              { id: "wellness-toolkit", label: "Toolkit Room", icon: Pill }
            ].map((tab) => {
              const IconComp = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`desktop-tab-${tab.id}`}
                  aria-label={`Open tab ${tab.label}`}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setInitialActiveExercise("");
                  }}
                  className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-display font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? "bg-purple-50 border border-purple-200 text-purple-700 shadow-xs"
                      : "text-slate-600 border border-transparent hover:border-slate-100 hover:text-slate-900 hover:bg-slate-100/80"
                  }`}
                >
                  <IconComp className="w-5 h-5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Controls */}
        <div className="space-y-4 pt-6 border-t border-slate-200 px-2 font-mono text-[11px]">
          
          {/* Emergency Logs indicator if crisis is detected */}
          {emergencyLogs.length > 0 && (
            <div className="p-3 rounded-lg bg-red-500/5 border border-red-500/20 text-red-500 text-center flex items-center gap-2 font-sans font-bold">
              <AlertTriangle className="w-5 h-5 shrink-0 animate-pulse text-red-550" />
              <span>{emergencyLogs.length} Safety Intervention triggered</span>
            </div>
          )}

          {/* Reset App for Evaluators */}
          <button
            id="reset-for-judges-sidebar"
            aria-label="Restart Onboarding wizard manually"
            onClick={handleResetForJudge}
            className="w-full py-2.5 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-800 border border-slate-250 transition-all flex items-center justify-center gap-2 cursor-pointer font-bold font-sans"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Restart Onboarding
          </button>
        </div>
      </aside>

      {/* Main viewport Container */}
      <main className="flex-1 min-w-0 flex flex-col justify-between md:h-screen overflow-y-auto">
        
        {/* Mobile Header Banner */}
        <header className="md:hidden bg-white border-b border-slate-200 py-4 px-6 flex items-center justify-between z-25 relative">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-purple-600 fill-purple-500" />
            <span className="text-base font-display font-black text-slate-800">MindMate</span>
          </div>

          <button
            id="reset-for-judges-mobile-header"
            aria-label="Reset parameters for onboarding"
            onClick={handleResetForJudge}
            className="p-2 text-slate-400 hover:text-slate-600 transition-all"
            title="Reset to onboarding flow"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </header>

        {/* Dynamic active screen viewport */}
        <div className="flex-1 p-4 md:p-8 lg:p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.15 }}
            >
              {activeTab === "home" && (
                <HomeDashboard
                  profile={profile}
                  logs={logs}
                  onNavigate={setActiveTab}
                  onSetExercise={setInitialActiveExercise}
                />
              )}
              {activeTab === "daily-checkin" && (
                <DailyCheckin
                  onSaveLog={handleSaveLog}
                  logs={logs}
                />
              )}
              {activeTab === "ai-companion" && (
                <AICompanion
                  profile={profile}
                  logs={logs}
                  chatHistory={chatHistory}
                  onSaveHistory={handleSaveChatHistory}
                  onClearHistory={handleClearChatHistory}
                  onLogEmergency={handleLogEmergency}
                />
              )}
              {activeTab === "insights" && (
                <InsightsDashboard
                  profile={profile}
                  logs={logs}
                />
              )}
              {activeTab === "wellness-toolkit" && (
                <WellnessToolkit
                  profile={profile}
                  logs={logs}
                  initialActiveExercise={initialActiveExercise}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Mobile footer navigation tray */}
        <nav className="md:hidden bg-white border-t border-slate-200 py-1.5 px-3 flex justify-around items-center sticky bottom-0 z-30 font-display">
          {[
            { id: "home", label: "Home", icon: Home },
            { id: "daily-checkin", label: "Check-In", icon: CalendarCheck },
            { id: "ai-companion", label: "Chat", icon: MessageSquareShare },
            { id: "insights", label: "Analytics", icon: BarChart3 },
            { id: "wellness-toolkit", label: "Toolkit", icon: Pill }
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`mobile-tab-${tab.id}`}
                aria-label={`Open mobile tab ${tab.label}`}
                onClick={() => {
                  setActiveTab(tab.id);
                  setInitialActiveExercise("");
                }}
                className={`flex flex-col items-center gap-1 py-1.5 px-2.5 rounded-xl transition-all cursor-pointer ${
                  isSelected ? "text-purple-600 font-bold" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[9px] font-semibold">{tab.label}</span>
              </button>
            );
          })}
        </nav>

      </main>
    </div>
  );
}
