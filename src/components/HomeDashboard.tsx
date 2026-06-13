import React from "react";
import { MoodLogEntry, UserProfile, JournalAnalysis } from "../types";
import { Calendar, Brain, Flame, Sparkles, MessageSquare, BookOpen, PenTool, CheckCircle, ChevronRight, Activity } from "lucide-react";
import { motion } from "motion/react";

interface HomeDashboardProps {
  profile: UserProfile;
  logs: MoodLogEntry[];
  onNavigate: (tab: string) => void;
  onSetExercise: (exerciseId: string) => void;
}

export default function HomeDashboard({ profile, logs, onNavigate, onSetExercise }: HomeDashboardProps) {
  // Determine greeting based on current hour
  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return "Good morning, warrior 🌅";
    if (hours < 17) return "Good afternoon, warrior ☀️";
    return "Good evening, warrior 🌌";
  };

  // Find today's log if it exists
  const todayStr = new Date().toISOString().split("T")[0];
  const todayEntry = logs.find((l) => l.date === todayStr);

  // Generate color settings based on mood score
  const getMoodConfig = (score: number | undefined) => {
    switch (score) {
      case 5:
        return { color: "from-emerald-400 to-green-500", shadow: "shadow-emerald-500/20", label: "Great 😊", text: "text-emerald-400", bg: "bg-emerald-500/10" };
      case 4:
        return { color: "from-cyan-400 to-blue-500", shadow: "shadow-cyan-500/20", label: "Good 🙂", text: "text-cyan-400", bg: "bg-cyan-500/10" };
      case 3:
        return { color: "from-slate-400 to-blue-400", shadow: "shadow-slate-500/20", label: "Okay 😐", text: "text-slate-400", bg: "bg-slate-500/10" };
      case 2:
        return { color: "from-amber-400 to-orange-500", shadow: "shadow-amber-500/20", label: "Anxious 😟", text: "text-amber-400", bg: "bg-amber-500/10" };
      case 1:
        return { color: "from-rose-400 to-red-500", shadow: "shadow-rose-500/20", label: "Struggling 😔", text: "text-rose-400", bg: "bg-rose-500/10" };
      default:
        return { color: "from-slate-700 to-slate-800", shadow: "shadow-slate-500/5", label: "Unlogged", text: "text-slate-500", bg: "bg-slate-500/5" };
    }
  };

  const moodConfig = getMoodConfig(todayEntry?.moodScore);

  // Calculate countdown days
  const calculateDaysRemaining = () => {
    const examTime = new Date(profile.examDate).getTime();
    const nowTime = new Date().getTime();
    const diff = examTime - nowTime;
    return Math.max(0, Math.ceil(diff / (1000 * 3600 * 24)));
  };

  const daysRemaining = calculateDaysRemaining();

  const getCalmingExamMessage = () => {
    if (daysRemaining > 45) {
      return "Syllabus revision takes patience. Move steadily, complete brief objectives daily, and let long-term routines support you. Tumse ho sakta hai!";
    } else if (daysRemaining > 15) {
      return "This is your golden consolidation phase. Focus on key core concepts and allow 7 hours of rest. You are beautifully prepared for this journey.";
    } else {
      return "The final build-up. Calm your nervous system now. Your past dedication is fully intact; take deep breaths and sleep confidently.";
    }
  };

  // 7-day mood streak calendar (GitHub style relative to last 7 calendar days)
  const getLast7DaysList = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const str = d.toISOString().split("T")[0];
      const match = logs.find((l) => l.date === str);
      days.push({
        date: d,
        entry: match,
        formatted: d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" })
      });
    }
    return days;
  };

  const recent7Days = getLast7DaysList();

  // Burnout gauge score (0 to 100)
  // Let's compute average or grab latest burnout score from the last AI analysis
  const getBurnoutScore = () => {
    if (todayEntry?.aiAnalysis?.burnout_risk !== undefined) {
      return todayEntry.aiAnalysis.burnout_risk * 10;
    }
    // Check previous logs
    const validAnalyses = logs.filter((l) => l.aiAnalysis);
    if (validAnalyses.length > 0) {
      const latest = validAnalyses[validAnalyses.length - 1];
      return latest.aiAnalysis!.burnout_risk * 10;
    }
    return profile.initialStressLevel ? (11 - profile.initialStressLevel) * 10 : 40;
  };

  const burnoutVal = getBurnoutScore();
  
  const getBurnoutColor = (val: number) => {
    if (val >= 75) return "text-rose-500 stroke-rose-500 bg-rose-500/10";
    if (val >= 45) return "text-amber-500 stroke-amber-500 bg-amber-500/10";
    return "text-emerald-500 stroke-emerald-500 bg-emerald-500/10";
  };

  // Focus Tip selection based on current burnout risk and days remaining
  const getFocusTip = () => {
    if (burnoutVal >= 70) {
      return {
        tag: "Rest Alert",
        tip: "Beta, your mind is redlining from study blocks. Today, cancel late revisions. Give yourself a 30-minute bath or call an old friend. Non-negotiable.",
        action: "breath_478",
        actionBtn: "Try 4-7-8 Relaxer"
      };
    }
    if (daysRemaining <= 10) {
      return {
        tag: "Pre-Exam Chill",
        tip: "Avoid solving highly complex original questions now. Review formula checklists and practice grounding. Your intelligence is already wired.",
        action: "grounding_54321",
        actionBtn: "Practice 5-4-3-2-1 Grounding"
      };
    }
    return {
      tag: "Mock-Prep Hack",
      tip: "After completing a heavy mock-test review, do NOT jump straight into another subject sheet. Sit in absolute silence for 5 minutes. Let information settle.",
      action: "box_breathing",
      actionBtn: "Box Breathe 2 Mins"
    };
  };

  const currentFocus = getFocusTip();

  return (
    <div id="home-dashboard-screen" className="space-y-6 md:space-y-8 animate-fade-in pb-16">
      
      {/* Calm Ambient Top Accent Layer */}
      <div className="absolute top-0 left-0 right-0 h-48 bg-gradient-to-b from-purple-100/40 via-cyan-100/15 to-transparent pointer-events-none" />

      {/* Greeting Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
        <div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-display font-extrabold text-slate-800 tracking-tight">
            {getGreeting()}
          </h1>
          <p className="text-slate-600 text-sm font-sans mt-1">
            Welcome back, <span className="text-purple-700 font-extrabold">{profile.name}</span>. Let's look after your wellness.
          </p>
        </div>
        
        {/* Quick Exercise Recommendation badge */}
        {todayEntry?.aiAnalysis?.recommended_exercise && (
          <div className="flex items-center gap-2 bg-purple-50 border border-purple-100 px-4 py-2 rounded-2xl text-xs text-purple-700">
            <Sparkles className="w-4.5 h-4.5 text-purple-500 animate-spin" />
            <span>AI Suggestion: <strong>{todayEntry.aiAnalysis.recommended_exercise.replace('_', ' ')}</strong> is best for you today!</span>
          </div>
        )}
      </div>

      {/* Grid Layout (Top metrics, Focus, Burnout) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10 font-sans">
        
        {/* Left column (Mood ring & Upgraded streak) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Today's Mood Ring */}
            <div className="glass-card p-6 flex flex-col justify-between space-y-4">
              <h2 className="text-sm font-display font-medium uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <Brain className="w-4 h-4 text-purple-600" /> Today's Mood Ring
              </h2>
              
              <div className="flex flex-col items-center py-4">
                <div className={`relative w-32 h-32 rounded-full flex items-center justify-center border-4 border-dashed border-purple-500/20 ${moodConfig.shadow} transition-all duration-500`}>
                  {/* Dynamic outer glowing circle */}
                  <div className={`absolute inset-1 rounded-full bg-gradient-to-tr ${moodConfig.color} opacity-20 filter blur-xs`} />
                  
                  {/* Emotion text center */}
                  <div className="text-center z-10">
                    <span className="text-4xl block mb-1">
                      {todayEntry ? todayEntry.emoji : "❔"}
                    </span>
                    <span className="text-xs font-mono uppercase tracking-wider text-slate-700 font-bold">
                      {todayEntry ? todayEntry.moodLabel : "Unlogged"}
                    </span>
                  </div>
                </div>
                
                {todayEntry ? (
                  <p className="text-xs text-center text-slate-500 mt-4 max-w-xs leading-relaxed italic">
                    "logged with {todayEntry.sleepHours}h sleep and {todayEntry.studyHours}h study"
                  </p>
                ) : (
                  <div className="text-center mt-4">
                    <button
                      id="log-mood-quick-btn"
                      aria-label="Log current mood as dynamic prompt"
                      onClick={() => onNavigate("daily-checkin")}
                      className="text-xs text-purple-700 hover:text-purple-855 bg-purple-50 hover:bg-purple-100 border border-purple-200 px-4 py-1.5 rounded-full transition-all cursor-pointer font-display"
                    >
                      Log Current State Now
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Burnout Risk Meter */}
            <div className="glass-card p-6 flex flex-col justify-between space-y-4">
              <h2 className="text-sm font-display font-medium uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <Flame className="w-4 h-4 text-orange-500" /> Burnout Risk Gauge
              </h2>

              <div className="flex flex-col items-center py-2">
                <div className="relative w-28 h-28 flex items-center justify-center">
                  {/* Circle SVG track for Gauge */}
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="56"
                      cy="56"
                      r="44"
                      className="stroke-slate-100"
                      strokeWidth="8"
                      fill="transparent"
                    />
                    <circle
                      cx="56"
                      cy="56"
                      r="44"
                      className={`transition-all duration-1000 ${
                        burnoutVal >= 70 ? "stroke-red-500" : (burnoutVal >= 40 ? "stroke-amber-500" : "stroke-green-500")
                      }`}
                      strokeWidth="8"
                      fill="transparent"
                      strokeDasharray={2 * Math.PI * 44}
                      strokeDashoffset={2 * Math.PI * 44 * (1 - burnoutVal / 100)}
                    />
                  </svg>
                  
                  {/* Gauge value readout inside circle */}
                  <div className="absolute text-center">
                    <span className="text-2xl font-display font-extrabold text-slate-800">
                      {burnoutVal}%
                    </span>
                    <span className="text-[9px] uppercase font-mono text-slate-400 block">RISK LEVEL</span>
                  </div>
                </div>

                <div className="mt-4 text-center">
                  <span className={`text-xs px-3 py-1 rounded-full ${getBurnoutColor(burnoutVal)} font-display font-medium`}>
                    {burnoutVal >= 70 ? "High — Please rest today" : (burnoutVal >= 40 ? "Moderate — Balance pacing" : "Healthy Rhythm")}
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* 7-Day History Calendar Heatmap */}
          <div className="glass-card p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-sm font-display font-medium uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-purple-600" /> 7-Day Mood Streak Calendar
              </h2>
              <span className="text-xs font-mono text-emerald-700 font-bold">
                Streak: {logs.length > 0 ? "14 days active logged" : "0 logs"} 🔥
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2 md:gap-4 py-2">
              {recent7Days.map((dayItem, keyIdx) => {
                const config = getMoodConfig(dayItem.entry?.moodScore);
                const isToday = dayItem.date.toISOString().split("T")[0] === todayStr;
                return (
                  <div key={keyIdx} className="flex flex-col items-center space-y-2">
                    <div
                      id={`heatmap-day-${keyIdx}`}
                      aria-label={`Wellness state for ${dayItem.formatted}`}
                      className={`w-full aspect-square md:w-12 md:h-12 rounded-xl flex items-center justify-center transition-all ${
                        dayItem.entry 
                          ? `bg-gradient-to-tr ${config.color} text-slate-900 border border-slate-900/10 shadow-sm` 
                          : "bg-slate-100 border border-slate-200 text-slate-400"
                      } ${isToday ? "ring-2 ring-purple-500 ring-offset-2 ring-offset-white" : ""}`}
                    >
                      {dayItem.entry ? (
                        <span className="text-lg md:text-xl">{dayItem.entry.emoji}</span>
                      ) : (
                        <span className="text-[10px] font-mono font-bold">Log</span>
                      )}
                    </div>
                    <span className="text-[10px] md:text-xs text-slate-400 font-mono">
                      {dayItem.date.toLocaleDateString("en-IN", { weekday: "short" })}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right column (Exam & Focus card) */}
        <div className="space-y-6">
          
          {/* Calming Exam Countdown */}
          <div className="glass-card p-6 bg-gradient-to-tr from-purple-50 to-slate-50 border border-purple-100 relative overflow-hidden">
            {/* Glowing background halo */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl" />
            
            <h2 className="text-sm font-display font-medium uppercase tracking-wider text-slate-500 flex items-center gap-2 mb-4">
              <BookOpen className="w-4 h-4 text-purple-600" /> Upcoming Exam
            </h2>

            <div className="space-y-4">
              <div className="flex items-baseline justify-between">
                <span className="text-lg font-display font-extrabold text-slate-850">
                  {profile.examType}
                </span>
                <span className="text-2xl font-display font-extrabold text-cyan-700 tracking-tight">
                  {daysRemaining} Days
                </span>
              </div>

              {/* Calm context description */}
              <div className="p-4 rounded-xl bg-white border border-purple-100 shadow-xs">
                <p className="text-xs text-slate-700 leading-relaxed italic">
                  "{getCalmingExamMessage()}"
                </p>
              </div>

              <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                <span>Date: {new Date(profile.examDate).toLocaleDateString("en-IN", { dateStyle: "medium" })}</span>
                <span className="text-emerald-700 font-bold">Steady Pace ✔</span>
              </div>
            </div>
          </div>

          {/* Today's Focus Card */}
          <div className="glass-card p-6 border-l-4 border-l-cyan-500 bg-gradient-to-b from-cyan-50 to-slate-50 border border-cyan-100 flex flex-col justify-between space-y-4 h-[250px]">
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-mono tracking-wider text-cyan-700 bg-cyan-50 border border-cyan-200 px-2.5 py-1 rounded-full w-fit">
                {currentFocus.tag}
              </span>
              <h3 className="text-sm font-display font-bold text-slate-800">
                Today's Focus suggestion
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {currentFocus.tip}
              </p>
            </div>

            <button
              id={`quick-exercise-focus-${currentFocus.action}`}
              aria-label={`Open wellness exercise ${currentFocus.actionBtn}`}
              onClick={() => {
                onNavigate("wellness-toolkit");
                onSetExercise(currentFocus.action);
              }}
              className="w-full py-2.5 rounded-full text-xs font-display font-bold text-slate-900 bg-cyan-400 hover:bg-cyan-350 transition-all flex items-center justify-center gap-1 cursor-pointer shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5" /> {currentFocus.actionBtn}
            </button>
          </div>

        </div>

      </div>

      {/* Quick Action Navigation Grid */}
      <div className="glass-card p-6 relative z-10">
        <h2 className="text-sm font-display font-medium uppercase tracking-wider text-slate-500 mb-4">
          Quick Actions Companion
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-display">
          
          <button
            id="qa-new-checkin"
            aria-label="Route to daily check-in logs"
            onClick={() => onNavigate("daily-checkin")}
            className="p-4 rounded-xl bg-purple-50 hover:bg-purple-100/80 border border-purple-100 hover:border-purple-300 text-left transition-all flex items-center justify-between group cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-purple-100 border border-purple-200 text-purple-700 group-hover:scale-110 transition-all">
                <PenTool className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-800">Log Mood</div>
                <div className="text-xs text-slate-550 text-slate-500">Record daily statistics</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600 transition-all" />
          </button>

          <button
            id="qa-mindmate-chat"
            aria-label="Route to AI Companion chat"
            onClick={() => onNavigate("ai-companion")}
            className="p-4 rounded-xl bg-cyan-50 hover:bg-cyan-100/80 border border-cyan-100 hover:border-cyan-300 text-left transition-all flex items-center justify-between group cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-cyan-100 border border-cyan-200 text-cyan-700 group-hover:scale-110 transition-all">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-800">Talk to MindMate</div>
                <div className="text-xs text-slate-550 text-slate-500">Empathetic chat & counseling</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-600 transition-all" />
          </button>

          <button
            id="qa-toolkit-exercises"
            aria-label="Route to breathing & toolkit exercises"
            onClick={() => onNavigate("wellness-toolkit")}
            className="p-4 rounded-xl bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-100 hover:border-emerald-300 text-left transition-all flex items-center justify-between group cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-emerald-100 border border-emerald-200 text-emerald-700 group-hover:scale-110 transition-all">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-800">Wellness Toolkit</div>
                <div className="text-xs text-slate-550 text-slate-500">Breathing & grounding cards</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition-all" />
          </button>

        </div>
      </div>

    </div>
  );
}
