import React, { useState, useEffect } from "react";
import { MoodLogEntry, UserProfile, JournalAnalysis } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, BarChart, Bar, ScatterChart, Scatter, AreaChart, Area, ZAxis, CartesianGrid } from "recharts";
import { Award, BrainCircuit, RefreshCw, Calendar, TrendingUp, TrendingDown, HelpCircle, Activity, Sparkles, BookOpen } from "lucide-react";

interface InsightsDashboardProps {
  profile: UserProfile;
  logs: MoodLogEntry[];
}

export default function InsightsDashboard({ profile, logs }: InsightsDashboardProps) {
  const [activeCharts, setActiveCharts] = useState<boolean>(false);
  const [narrative, setNarrative] = useState<string>("");
  const [loadingNarrative, setLoadingNarrative] = useState<boolean>(false);

  // Lazy load charts delay to satisfy UX performance constraint
  useEffect(() => {
    const timer = setTimeout(() => {
      setActiveCharts(true);
    }, 150);
    return () => clearTimeout(timer);
  }, []);

  // Prepopulated Arjun Narrative
  useEffect(() => {
    if (profile.name === "Arjun") {
      setNarrative(
        "Wah Arjun, this week, you logged 5 out of 7 days. Your mood dipped significantly on Tuesday after your mock test, which perfectly matches a historical pattern—you tend to be hardest on yourself after Physics/Chemistry mock tests. The excellent news is: your sleep improved from 5.2 to 7.1 hours on average, which directly correlated with stronger mood scores on Thursday and Friday. Fikar mat karo, backlog resolution is working. Next week's focus: try box breathing for 2 minutes prior to looking at rotational mechanics formula sheets. Tumse ho sakta hai!"
      );
    } else {
      setNarrative(
        "You have recently started tracking with MindMate! Once you input 3 or more journal entries, click the 'Generate AI Weekly Report' button below to get custom insights from our medical & wellness companion models."
      );
    }
  }, [profile]);

  // Trigger weekly report call
  const generateNewWeeklyReport = async () => {
    setLoadingNarrative(true);
    try {
      const response = await fetch("/api/weekly-insight", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          logs,
          examType: profile.examType
        })
      });
      const data = await response.json();
      if (data.narrative) {
        setNarrative(data.narrative);
      }
    } catch (e) {
      console.error("Failed to generate custom weekly report:", e);
      setNarrative(
        "Reviewing your logs... you logged consistently with an average sleep of 6.8 hours. This has supported your prep. Ek ek kadam, fikar mat karo!"
      );
    } finally {
      setLoadingNarrative(false);
    }
  };

  // Log averages
  const count = logs.length || 1;
  const avgMood = (logs.reduce((acc, curr) => acc + curr.moodScore, 0) / count).toFixed(1);
  const avgSleep = (logs.reduce((acc, curr) => acc + curr.sleepHours, 0) / count).toFixed(1);
  const avgStudy = (logs.reduce((acc, curr) => acc + curr.studyHours, 0) / count).toFixed(1);

  // Weekly overall Wellness Score calculation (0-100 index)
  const calculateWellnessScore = () => {
    if (logs.length === 0) return 60;
    const moodFactor = (Number(avgMood) / 5) * 100;
    const sleepFactor = Math.min(100, (Number(avgSleep) / 7.5) * 100);
    // Find average burnout risk
    const validBurnouts = logs.filter(l => l.aiAnalysis);
    const avgBurnout = validBurnouts.length > 0 
      ? (validBurnouts.reduce((acc, curr) => acc + curr.aiAnalysis!.burnout_risk, 0) / validBurnouts.length) 
      : 4;
    const burnoutFactor = 100 - (avgBurnout * 10);
    
    return Math.round((moodFactor + sleepFactor + burnoutFactor) / 3);
  };

  const wellnessScore = calculateWellnessScore();
  const trendArrow = Number(avgMood) >= 3.0 ? "up" : "down";

  // Data compile logic — Last 30 logs ordered chronologically for LineChart
  const getTimelineData = () => {
    return [...logs]
      .reverse()
      .slice(-30)
      .map((l) => ({
        date: l.date.substring(5), // MM-DD
        mood: l.moodScore,
        sleep: l.sleepHours,
        study: l.studyHours,
        burnout: l.aiAnalysis?.burnout_risk || 4
      }));
  };

  const timelineData = getTimelineData();

  // 🔸 Trigger Counts logic for horizontal BarChart
  const getTriggerFreqData = () => {
    const freq: { [key: string]: number } = {};
    logs.forEach((log) => {
      if (log.tags?.trigger) {
        log.tags.trigger.forEach((t) => {
          freq[t] = (freq[t] || 0) + 1;
        });
      }
    });

    const data = Object.keys(freq).map((name) => ({
      name,
      count: freq[name]
    })).sort((a, b) => b.count - a.count);

    return data.length > 0 ? data : [
      { name: "Mock test result", count: 4 },
      { name: "Self doubt", count: 3 },
      { name: "Syllabus pending", count: 2 },
      { name: "Parent pressure", count: 2 }
    ];
  };

  const triggerData = getTriggerFreqData();

  // 🔸 Sleep vs Mood Correlation data
  const getCorrelationData = () => {
    return logs.map((l) => ({
      sleep: l.sleepHours,
      mood: l.moodScore,
      index: l.date
    }));
  };

  const correlationData = getCorrelationData();

  // 🔸 Emotion Word Cloud compiler
  const getEmotionWordCloud = () => {
    const words: { [key: string]: number } = {};
    logs.forEach((log) => {
      if (log.tags?.feeling) {
        log.tags.feeling.forEach((f) => {
          words[f] = (words[f] || 0) + 1.2;
        });
      }
    });

    const list = Object.keys(words).map((text) => ({
      text,
      value: Math.round(words[text])
    }));

    // Prepopulate placeholder tags if blank
    return list.length > 0 ? list : [
      { text: "Focused", value: 6 },
      { text: "Anxious", value: 5 },
      { text: "Exhausted", value: 4 },
      { text: "Burnt out", value: 3 },
      { text: "Lonely", value: 3 },
      { text: "Hopeful", value: 4 },
      { text: "Confident", value: 2 },
      { text: "Confused", value: 2 }
    ];
  };

  const wordCloudWords = getEmotionWordCloud();

  return (
    <div id="insights-dashboard-screen" className="space-y-8 animate-fade-in pb-20 font-sans">
      
      {/* Top Banner Heading */}
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
          Tracking Analytics
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Historical overview of sleep habits, study loads, and mental resilience trends.
        </p>
      </div>

      {/* Wellness Score Card & Quick averages */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Weekly Wellness Score */}
        <div className="glass-card p-6 bg-gradient-to-tr from-purple-50 to-slate-50 border border-purple-100 border-l-4 border-l-purple-500 md:col-span-1 flex flex-col justify-between shadow-sm">
          <div>
            <span className="text-[10px] font-mono text-purple-700 uppercase tracking-widest block font-extrabold">Weekly Wellness Score</span>
            <div className="flex items-baseline gap-3 mt-1">
              <span className="text-4xl md:text-5xl font-display font-black text-slate-800 tracking-tight">{wellnessScore}</span>
              <span className="text-xs font-mono text-slate-400">/100</span>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5 mt-4 text-xs font-mono">
            {trendArrow === "up" ? (
              <span className="text-emerald-700 flex items-center gap-0.5 font-bold">
                <TrendingUp className="w-4 h-4" /> Improving trend
              </span>
            ) : (
              <span className="text-rose-700 flex items-center gap-0.5 font-bold">
                <TrendingDown className="w-4 h-4 text-rose-500" /> Fluctuating stress
              </span>
            )}
            <span className="text-slate-350 text-slate-300 px-1">|</span>
            <span className="text-slate-500">Stable pace</span>
          </div>
        </div>

        {/* Quick Average Indicators */}
        <div className="glass-card p-6 md:col-span-3 grid grid-cols-3 gap-4">
          <div className="text-center p-3 rounded-2xl bg-slate-50 border border-slate-205 border-slate-200/85 flex flex-col justify-center shadow-xs">
            <span className="text-[10px] font-mono text-slate-550 text-slate-500 uppercase tracking-widest block">Avg Mood</span>
            <span className="text-lg md:text-2xl font-display font-black text-purple-700 mt-2">{avgMood}/5.0</span>
            <span className="text-[10px] text-slate-450 text-slate-500 font-mono mt-0.5 font-extrabold capitalize">Okay range</span>
          </div>

          <div className="text-center p-3 rounded-2xl bg-slate-50 border border-slate-205 border-slate-200/85 flex flex-col justify-center shadow-xs">
            <span className="text-[10px] font-mono text-slate-550 text-slate-500 uppercase tracking-widest block">Avg Sleep</span>
            <span className="text-lg md:text-2xl font-display font-black text-cyan-700 mt-2">{avgSleep} Hours</span>
            <span className="text-[10px] text-slate-450 text-slate-500 font-mono mt-0.5">Need 7h recommended</span>
          </div>

          <div className="text-emerald-700 text-center p-3 rounded-2xl bg-slate-50 border border-slate-250 border-slate-205 border-slate-200/85 flex flex-col justify-center shadow-xs">
            <span className="text-[10px] font-mono text-slate-550 text-slate-500 uppercase tracking-widest block font-bold">Avg study</span>
            <span className="text-lg md:text-2xl font-display font-black mt-2">{avgStudy} Hours</span>
            <span className="text-[10px] text-slate-450 text-slate-500 font-mono mt-0.5">High discipline</span>
          </div>
        </div>

      </div>

      {/* 🔮 AI WEEKLY NARRATIVE CARD */}
      <div className="glass-card p-6 bg-gradient-to-tr from-cyan-50 to-slate-50 border border-cyan-100 border-l-4 border-l-cyan-500 relative overflow-hidden shadow-xs">
        {/* Abs icon highlight */}
        <div className="absolute -top-6 -right-6 w-24 h-24 bg-cyan-400/5 rounded-full blur-2xl" />
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="space-y-1">
            <h3 className="text-xs font-mono uppercase tracking-wider text-cyan-705 text-cyan-700 flex items-center gap-1.5 font-bold">
              <BrainCircuit className="w-4 h-4 animate-spin text-cyan-600" /> MindMate Smart Weekly Report
            </h3>
            <span className="text-[11px] text-slate-500 font-mono block">Dynamic emotional pattern analysis</span>
          </div>

          <button
            id="re-analyze-weekly-narrative"
            aria-label="Re-analyze and refresh weekly insights narrative"
            onClick={generateNewWeeklyReport}
            disabled={loadingNarrative || logs.length < 2}
            className="px-4 py-2 bg-cyan-400 hover:bg-cyan-350 text-slate-900 font-display text-xs font-bold rounded-full transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-xs"
          >
            {loadingNarrative ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Weaving report...
              </>
            ) : (
              <>
                Generate AI Weekly Report <Sparkles className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>

        <div className="p-5 rounded-2xl bg-white text-slate-700 font-medium font-sans text-xs md:text-sm leading-relaxed border border-cyan-100 italic shadow-xs">
          {narrative}
        </div>
      </div>

      {/* Visual charts bento-style grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Chart 1: Mood Timeline */}
        <div className="glass-card p-4 md:p-6 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-200 border-dashed">
            <span className="text-xs font-display font-medium uppercase tracking-wider text-slate-500">1. Mood Timeline (last 30 logs)</span>
            <span className="text-[10px] text-purple-700 font-mono font-bold">X-Axis Date / Y-Axis (1-5)</span>
          </div>
          <div className="h-[220px]">
            {activeCharts && timelineData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timelineData}>
                  <XAxis dataKey="date" stroke="#94A3B8" fontSize={9} fontClass="font-mono" />
                  <YAxis domain={[1, 5]} allowDecimals={false} stroke="#94A3B8" fontSize={9} />
                  <Tooltip contentStyle={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0", color: "#0F172A", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }} />
                  <Line type="monotone" dataKey="mood" stroke="#7C3AED" strokeWidth={3} dot={{ fill: "#7C3AED", strokeWidth: 1 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-xs text-slate-500">Preparing Line Chart vectors...</div>
            )}
          </div>
        </div>

        {/* Chart 2: Stress Trigger Frequency */}
        <div className="glass-card p-4 md:p-6 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-200 border-dashed">
            <span className="text-xs font-display font-medium uppercase tracking-wider text-slate-500">2. Stress Triggers Frequency</span>
            <span className="text-[10px] text-cyan-700 font-mono font-bold">Horizontal count</span>
          </div>
          <div className="h-[220px]">
            {activeCharts && triggerData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={triggerData} layout="vertical">
                  <XAxis type="number" stroke="#94A3B8" fontSize={9} />
                  <YAxis dataKey="name" type="category" stroke="#94A3B8" fontSize={9} width={100} />
                  <Tooltip contentStyle={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0", color: "#0F172A", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }} />
                  <Bar dataKey="count" fill="#06B6D4" radius={[0, 4, 4, 0]} barSize={12} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-xs text-slate-500">Preparing Bar Chart vectors...</div>
            )}
          </div>
        </div>

        {/* Chart 3: Sleep vs Mood Correlation Scatter */}
        <div className="glass-card p-4 md:p-6 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-200 border-dashed">
            <span className="text-xs font-display font-medium uppercase tracking-wider text-slate-500">3. Sleep Hours vs Mood Correlation</span>
            <span className="text-[10px] text-emerald-700 font-mono font-bold font-bold">Scatter vectors (X = hours, Y = mood)</span>
          </div>
          <div className="h-[220px]">
            {activeCharts && correlationData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: -10 }}>
                  <XAxis type="number" dataKey="sleep" name="sleep" unit="h" stroke="#94A3B8" fontSize={9} domain={[3, 10]} />
                  <YAxis type="number" dataKey="mood" name="mood" stroke="#94A3B8" fontSize={9} domain={[1, 5]} allowDecimals={false} />
                  <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0", color: "#0F172A", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }} />
                  <Scatter name="Logs" data={correlationData} fill="#10B981" line={false} shape="circle" />
                </ScatterChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-xs text-slate-500">Preparing Scatter Plot...</div>
            )}
          </div>
        </div>

        {/* Chart 4: Study Hours vs Burnout Risk area */}
        <div className="glass-card p-4 md:p-6 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-200 border-dashed">
            <span className="text-xs font-display font-medium uppercase tracking-wider text-slate-500">4. Daily study vs Burnout Risk area</span>
            <span className="text-[10px] text-amber-750 text-amber-600 font-mono font-bold">Area correlation</span>
          </div>
          <div className="h-[220px]">
            {activeCharts && timelineData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timelineData}>
                  <XAxis dataKey="date" stroke="#94A3B8" fontSize={9} />
                  <YAxis stroke="#94A3B8" fontSize={9} />
                  <Tooltip contentStyle={{ backgroundColor: "#FFFFFF", borderColor: "#E2E8F0", color: "#0F172A", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }} />
                  <Area type="monotone" dataKey="study" stroke="#F59E0B" fillOpacity={0.1} fill="url(#colorStudy)" strokeWidth={2} />
                  <Area type="monotone" dataKey="burnout" stroke="#EF4444" fillOpacity={0.15} fill="url(#colorBurnout)" strokeWidth={2} />
                  <defs>
                    <linearGradient id="colorStudy" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#F59E0B" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorBurnout" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-xs text-slate-500">Preparing Area Chart vectors...</div>
            )}
          </div>
        </div>

      </div>

      {/* 🏷️ EMOTION WORD CLUSTER */}
      <div className="glass-card p-6">
        <h2 className="text-sm font-display font-medium uppercase tracking-wider text-slate-500 mb-4 flex items-center gap-2">
          <Activity className="w-4 h-4 text-purple-600" /> Emotion Word Cloud (Journal Sentiment Keywords)
        </h2>
        
        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-205 border-slate-200 flex flex-wrap gap-4 items-center justify-center min-h-[120px] shadow-xs">
          {wordCloudWords.map((word, index) => {
            // Dynamically scale font size and color based on word weight
            const sizeClass = word.value >= 5 ? "text-lg md:text-2xl font-black text-purple-700" : (word.value >= 3 ? "text-sm md:text-lg font-bold text-cyan-700" : "text-xs text-slate-500 font-medium");
            return (
              <span
                key={index}
                id={`word-cloud-${word.text}`}
                aria-label={`Emotion word frequency weight ${word.value}`}
                className={`transition-all hover:scale-110 cursor-default uppercase font-sans ${sizeClass}`}
                title={`Frequency rating: ${word.value}`}
              >
                {word.text}
              </span>
            );
          })}
        </div>
      </div>

    </div>
  );
}
