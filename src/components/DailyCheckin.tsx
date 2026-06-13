import React, { useState, useEffect } from "react";
import { MoodLogEntry, JournalAnalysis } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, HeartPulse, CheckSquare, Save, HelpCircle, Eye, AlertCircle, RefreshCw } from "lucide-react";

interface DailyCheckinProps {
  onSaveLog: (entry: MoodLogEntry) => void;
  logs: MoodLogEntry[];
}

const FEELINGS = ["Overwhelmed", "Anxious", "Focused", "Burnt out", "Hopeful", "Lonely", "Confident", "Exhausted", "Motivated", "Confused"];
const TRIGGERS = ["Mock test result", "Parent pressure", "Peer comparison", "Syllabus pending", "Coaching class", "Self doubt", "Social media"];
const SUBJECTS = ["Physics", "Chemistry", "Maths", "Biology", "History", "Economics", "English", "Current Affairs", "Reasoning"];

const PLACEHOLDERS = [
  "Tell me about today's study session...",
  "What's worrying you the most right now?",
  "What went well today, even if it was small?",
  "How are you feeling about your preparation?"
];

const MOODS = [
  { emoji: "😔", label: "Struggling", score: 1, activeClass: "bg-red-500/20 border-red-500 text-red-200" },
  { emoji: "😟", label: "Anxious", score: 2, activeClass: "bg-amber-500/20 border-amber-500 text-amber-200" },
  { emoji: "😐", label: "Okay", score: 3, activeClass: "bg-slate-500/20 border-slate-500 text-slate-200" },
  { emoji: "🙂", label: "Good", score: 4, activeClass: "bg-cyan-500/20 border-cyan-500 text-cyan-200" },
  { emoji: "😊", label: "Great", score: 5, activeClass: "bg-emerald-500/20 border-emerald-500 text-emerald-200" }
];

export default function DailyCheckin({ onSaveLog, logs }: DailyCheckinProps) {
  // Check if today is already logged
  const todayStr = new Date().toISOString().split("T")[0];
  const existingToday = logs.find((l) => l.date === todayStr);

  const [selectedMood, setSelectedMood] = useState<number>(existingToday?.moodScore || 3);
  const [energyLevel, setEnergyLevel] = useState<number>(existingToday?.energyLevel || 5);
  const [sleepHours, setSleepHours] = useState<number>(existingToday?.sleepHours || 7);
  const [studyHours, setStudyHours] = useState<number>(existingToday?.studyHours || 8);
  
  // Tag selections
  const [selectedFeelings, setSelectedFeelings] = useState<string[]>(existingToday?.tags?.feeling || []);
  const [selectedTriggers, setSelectedTriggers] = useState<string[]>(existingToday?.tags?.trigger || []);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(existingToday?.tags?.subject || []);

  const [journalText, setJournalText] = useState<string>(existingToday?.journalText || "");
  const [placeholderIdx, setPlaceholderIdx] = useState<number>(0);
  
  // AI States
  const [loading, setLoading] = useState<boolean>(false);
  const [aiAnalysis, setAiAnalysis] = useState<JournalAnalysis | undefined>(existingToday?.aiAnalysis);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Rotate placeholdes every 8 seconds
  useEffect(() => {
    if (existingToday) return;
    const interval = setInterval(() => {
      setPlaceholderIdx((prev) => (prev + 1) % PLACEHOLDERS.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [existingToday]);

  // Clean tag helper
  const toggleTag = (category: "feeling" | "trigger" | "subject", tag: string) => {
    if (category === "feeling") {
      setSelectedFeelings((prev) =>
        prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
      );
    } else if (category === "trigger") {
      setSelectedTriggers((prev) =>
        prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
      );
    } else {
      setSelectedSubjects((prev) =>
        prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
      );
    }
  };

  // Word/Character Count Helpers
  const charCount = journalText.length;
  const wordCount = journalText.trim() ? journalText.trim().split(/\s+/).length : 0;

  // Analysis function
  const handleAnalyzeAndSave = async () => {
    setLoading(true);
    setSaveSuccess(false);

    const moodObj = MOODS.find((m) => m.score === selectedMood) || MOODS[2];
    
    const payload = {
      journalText,
      mood: moodObj.label,
      energyLevel,
      sleepHours,
      studyHours,
      tags: [...selectedFeelings, ...selectedTriggers, ...selectedSubjects]
    };

    try {
      const response = await fetch("/api/analyze-journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data: JournalAnalysis = await response.json();
      setAiAnalysis(data);

      // Construct Log entry
      const logEntry: MoodLogEntry = {
        id: existingToday?.id || `log-${Date.now()}`,
        date: todayStr,
        emoji: moodObj.emoji,
        moodLabel: moodObj.label,
        moodScore: selectedMood,
        energyLevel,
        sleepHours,
        studyHours,
        tags: {
          feeling: selectedFeelings,
          trigger: selectedTriggers,
          subject: selectedSubjects
        },
        journalText,
        aiAnalysis: data
      };

      onSaveLog(logEntry);
      setSaveSuccess(true);
    } catch (err) {
      console.error("Failed to analyze journal:", err);
      // Handle fallback save
      const fallbackAnalysis: JournalAnalysis = {
        emotional_summary: "Your logged sleep is short beta. Balance organic chemistry revision with steady breaks.",
        hidden_triggers: ["Exam syllabus load"],
        burnout_risk: 5,
        burnout_label: "Moderate stress rhythm",
        coping_suggestion: "Drink a warm cup of milk, stretch for 10 minutes, and solve moderate math revisions.",
        affirmation: "One step at a time, I am building my focus.",
        recommended_exercise: "box_breathing"
      };
      setAiAnalysis(fallbackAnalysis);
      
      const logEntry: MoodLogEntry = {
        id: existingToday?.id || `log-${Date.now()}`,
        date: todayStr,
        emoji: moodObj.emoji,
        moodLabel: moodObj.label,
        moodScore: selectedMood,
        energyLevel,
        sleepHours,
        studyHours,
        tags: {
          feeling: selectedFeelings,
          trigger: selectedTriggers,
          subject: selectedSubjects
        },
        journalText,
        aiAnalysis: fallbackAnalysis
      };

      onSaveLog(logEntry);
      setSaveSuccess(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="daily-checkin-screen" className="space-y-8 animate-fade-in pb-20 font-sans relative">
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-extrabold text-slate-800 tracking-tight">
          {existingToday ? "Today's Log Completed ✔" : "Daily Check-In"}
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          {existingToday 
            ? "You have already completed standard check-in parameters for today. Review your AI analysis below."
            : "No pressure, friend. Fill out how you are holding up today. It is completely confidential."
          }
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Side: Parameters / Form */}
        <div className="space-y-6">
          <div className="glass-card p-6 space-y-6">
            
            {/* Part 1: Emoji Select */}
            <div className="space-y-3">
              <label id="mood-emoji-lbl" className="text-sm font-display font-semibold text-slate-700 block">
                1. How is your emotional state right now?
              </label>
              <div className="grid grid-cols-5 gap-2">
                {MOODS.map((m) => {
                  const isSelected = selectedMood === m.score;
                  return (
                    <button
                      key={m.score}
                      id={`mood-emoji-select-${m.score}`}
                      aria-label={`Log mood as ${m.label}`}
                      onClick={() => !existingToday && setSelectedMood(m.score)}
                      disabled={!!existingToday}
                      className={`py-4 rounded-2xl border text-xl md:text-2xl flex flex-col items-center justify-center gap-1 transition-all ${
                        isSelected 
                          ? `${m.activeClass} scale-105 shadow-md` 
                          : "bg-slate-50 border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-705 hover:text-slate-700"
                      } ${existingToday ? "cursor-not-allowed opacity-85" : "cursor-pointer"}`}
                    >
                      <span>{m.emoji}</span>
                      <span className="text-[10px] font-mono tracking-wider font-medium hidden md:block">
                        {m.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Part 2: Energy Slider */}
            <div className="space-y-3">
              <div className="flex justify-between items-baseline">
                <label id="energy-slider-lbl" className="text-sm font-display font-semibold text-slate-700 block">
                  2. How drained do you feel? (Energy drain)
                </label>
                <span className="text-xs font-mono font-bold text-purple-600">{energyLevel}/10</span>
              </div>
              <input
                id="energy-level-slider"
                aria-label="How drained do you feel slider"
                type="range"
                min="1"
                max="10"
                value={energyLevel}
                disabled={!!existingToday}
                onChange={(e) => setEnergyLevel(Number(e.target.value))}
                className="w-full cursor-pointer bg-slate-200 h-2 rounded-lg appearance-none disabled:opacity-60 disabled:cursor-not-allowed"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>Fully Charged 🔋</span>
                <span>Exhausted 🪫</span>
              </div>
            </div>

            {/* Part 3: Sleep and Study hours */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label id="sleep-hrs-lbl" className="text-xs font-display font-bold text-slate-500 uppercase tracking-widest block">
                  Sleep last night
                </label>
                <div className="relative">
                  <input
                    id="sleep-hours-inp"
                    aria-label="Sleep hours logged last night"
                    type="number"
                    min="0"
                    max="24"
                    step="0.5"
                    value={sleepHours}
                    disabled={!!existingToday}
                    onChange={(e) => setSleepHours(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-slate-800 focus:outline-none focus:border-purple-500 focus:bg-white text-sm font-sans"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400">Hours</span>
                </div>
              </div>

              <div className="space-y-2">
                <label id="study-hrs-lbl" className="text-xs font-display font-bold text-slate-500 uppercase tracking-widest block">
                  Study hours today
                </label>
                <div className="relative">
                  <input
                    id="study-hours-inp"
                    aria-label="Study hours completed today"
                    type="number"
                    min="0"
                    max="24"
                    step="0.5"
                    value={studyHours}
                    disabled={!!existingToday}
                    onChange={(e) => setStudyHours(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-slate-800 focus:outline-none focus:border-purple-500 focus:bg-white text-sm font-sans"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400">Hours</span>
                </div>
              </div>
            </div>

            {/* Part 4: Dynamic Category Multi-Tags Selection */}
            <div className="space-y-4">
              <div className="space-y-2">
                <span className="text-xs font-display font-bold text-slate-500 uppercase tracking-widest block">Select Current Feelings</span>
                <div className="flex flex-wrap gap-1.5 max-h-[100px] overflow-y-auto pr-1">
                  {FEELINGS.map((f) => {
                    const active = selectedFeelings.includes(f);
                    return (
                      <button
                        key={f}
                        id={`feeling-tag-${f}`}
                        aria-label={`Toggle feeling ${f}`}
                        onClick={() => !existingToday && toggleTag("feeling", f)}
                        disabled={!!existingToday}
                        className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                          active 
                            ? "bg-purple-100 border-purple-300 text-purple-700 font-bold" 
                            : "bg-slate-50 border-slate-200 hover:border-slate-350 text-slate-600"
                        } disabled:opacity-85`}
                      >
                        {f}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-display font-bold text-slate-500 uppercase tracking-widest block">Select Stress Triggers</span>
                <div className="flex flex-wrap gap-1.5 max-h-[100px] overflow-y-auto pr-1">
                  {TRIGGERS.map((t) => {
                    const active = selectedTriggers.includes(t);
                    return (
                      <button
                        key={t}
                        id={`trigger-tag-${t}`}
                        aria-label={`Toggle trigger ${t}`}
                        onClick={() => !existingToday && toggleTag("trigger", t)}
                        disabled={!!existingToday}
                        className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                          active 
                            ? "bg-amber-100 border-amber-300 text-amber-700 font-bold" 
                            : "bg-slate-50 border-slate-200 hover:border-slate-350 text-slate-600"
                        } disabled:opacity-85`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-display font-bold text-slate-500 uppercase tracking-widest block">Struggling Subjects today</span>
                <div className="flex flex-wrap gap-1.5 max-h-[100px] overflow-y-auto pr-1">
                  {SUBJECTS.map((s) => {
                    const active = selectedSubjects.includes(s);
                    return (
                      <button
                        key={s}
                        id={`subject-tag-${s}`}
                        aria-label={`Toggle subject stressor ${s}`}
                        onClick={() => !existingToday && toggleTag("subject", s)}
                        disabled={!!existingToday}
                        className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                          active 
                            ? "bg-cyan-100 border-cyan-300 text-cyan-700 font-bold" 
                            : "bg-slate-50 border-slate-200 hover:border-slate-350 text-slate-600"
                        } disabled:opacity-85`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Right Side: Journal text & AI Analyzer display */}
        <div className="space-y-6">
          <div className="glass-card p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="text-xs font-mono text-purple-600 uppercase tracking-wider block font-bold">Part B - Companion Journal</span>
              <h2 className="text-sm font-display font-bold text-slate-800">
                What's on your mind today? No judgment here.
              </h2>
            </div>
            
            <textarea
              id="student-journal-textarea"
              aria-label="Student reflection journal"
              value={journalText}
              disabled={!!existingToday}
              onChange={(e) => setJournalText(e.target.value)}
              placeholder={existingToday ? "" : PLACEHOLDERS[placeholderIdx]}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-800 placeholder-slate-405 focus:outline-none focus:border-purple-500 focus:bg-white transition-all font-sans text-sm md:text-base min-h-[140px] resize-y disabled:opacity-85 disabled:cursor-not-allowed"
            />

            <div className="flex justify-between items-center">
              <span className={`text-[10px] font-mono ${wordCount >= 50 ? "text-emerald-700 font-bold" : "text-slate-500"}`}>
                Word count: {wordCount} {wordCount < 50 && !existingToday && "(Nudge: write at least 50 words so AI can read you better!)"}
              </span>
              <span className="text-[10px] font-mono text-slate-400">{charCount} characters</span>
            </div>

            {!existingToday && (
              <button
                id="trigger-journal-analysis"
                aria-label="Trigger AI analysis of journal entry"
                onClick={handleAnalyzeAndSave}
                disabled={loading || !journalText.trim()}
                className="w-full py-4 text-white font-display font-semibold rounded-full bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:shadow-lg hover:shadow-purple-500/25 transition-all text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-slate-200" /> Analysing entry with MindMate AI...
                  </span>
                ) : (
                  <>
                    Save and Analyze Entry <Sparkles className="w-4 h-4" />
                  </>
                )}
              </button>
            )}

            {existingToday && (
              <div className="p-3 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-xl text-center text-xs font-mono flex items-center justify-center gap-2">
                <CheckSquare className="w-4 h-4 text-indigo-605 text-indigo-600" /> Today's check-in has been filed securely!
              </div>
            )}
          </div>

          {/* AI COMPANION INSIGHT CARD */}
          <AnimatePresence mode="wait">
            {(loading || aiAnalysis) && (
              <motion.div
                key={loading ? "skeleton" : "insight"}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="glass-card p-6 border-l-4 border-l-purple-500 bg-gradient-to-tr from-purple-50 to-slate-50 border border-purple-100 space-y-4 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-display font-medium uppercase tracking-wider text-purple-700 flex items-center gap-2">
                    <HeartPulse className="w-4 h-4 animate-pulse text-purple-600" /> MindMate AI Analysis
                  </h3>
                  {saveSuccess && <span className="text-[10px] font-mono bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full border border-emerald-200 font-semibold">Saved</span>}
                </div>

                {loading ? (
                  // Pulse Skeleton during analysis wait
                  <div className="space-y-4 py-2 animate-pulse">
                    <div className="h-4 bg-slate-200 rounded-lg w-3/4" />
                    <div className="h-3 bg-slate-200 rounded-lg w-full" />
                    <div className="h-3 bg-slate-200 rounded-lg w-5/6" />
                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <div className="h-8 bg-slate-200 rounded-lg" />
                      <div className="h-8 bg-slate-200 rounded-lg" />
                    </div>
                  </div>
                ) : (
                  // Content card once loaded
                  aiAnalysis && (
                    <div className="space-y-4 font-sans text-xs md:text-sm">
                      
                      {/* Summary Section */}
                      <p className="text-slate-705 text-slate-700 leading-relaxed font-normal">
                        {aiAnalysis.emotional_summary}
                      </p>

                      {/* Hidden Triggers list */}
                      {aiAnalysis.hidden_triggers && aiAnalysis.hidden_triggers.length > 0 && (
                        <div className="space-y-1.5 pt-2">
                          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Stress triggers detected</span>
                          <div className="flex flex-wrap gap-1.5">
                            {aiAnalysis.hidden_triggers.map((trigger, i) => (
                              <span key={i} className="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-600 text-xs">
                                🔸 {trigger}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Score metrics */}
                      <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-200">
                        <div>
                          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Calculated Burnout Risk</span>
                          <span className="text-base font-display font-extrabold text-slate-800">{aiAnalysis.burnout_risk}/10</span>
                          <span className="text-[11px] text-slate-500 block italic leading-snug font-sans mt-0.5">{aiAnalysis.burnout_label}</span>
                        </div>
                        <div>
                          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Actionable Exercise</span>
                          <span className="text-xs font-display font-bold text-cyan-700 block mt-1">
                            🚀 {aiAnalysis.recommended_exercise.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                      </div>

                      {/* Custom suggestion and affirmation */}
                      <div className="p-4 rounded-xl bg-white border border-purple-100 space-y-2 shadow-xs">
                        <span className="text-[10px] font-mono text-purple-600 uppercase tracking-widest block font-bold">Coping Suggestion</span>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          {aiAnalysis.coping_suggestion}
                        </p>
                      </div>

                      <div className="font-sans italic text-slate-500 border-l-2 border-slate-350 border-slate-300 pl-3 leading-relaxed">
                        “{aiAnalysis.affirmation}”
                      </div>

                    </div>
                  )
                )}

              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>

    </div>
  );
}
