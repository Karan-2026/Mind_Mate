import React, { useState, useEffect } from "react";
import { UserProfile, MoodLogEntry } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { Wind, Hourglass, Sparkles, BookOpen, PenTool, CheckCircle, Gamepad2, ArrowRight, Play, Square, Pause, Flame, Heart, RefreshCw } from "lucide-react";

interface WellnessToolkitProps {
  profile: UserProfile;
  logs: MoodLogEntry[];
  initialActiveExercise?: string;
}

const GROUNDING_STEPS = [
  { label: "5 things you can SEE 👁️", desc: "Look around you. Notice the table, the book, a shadow, a pattern on the wall..." },
  { label: "4 things you can TOUCH ✋", desc: "Feel the rough page, the cold water bottle, the pencil body, your chair cushion..." },
  { label: "3 things you can HEAR 👂", desc: "Listen carefully. The fan buzzing, wind rustling, far-away birds, or your breathing..." },
  { label: "2 things you can SMELL 👃", desc: "Detect the paper smell, tea aroma, soap, or ambient classroom air..." },
  { label: "1 thing you can TASTE 👅", desc: "Taste the residual tea, water, or just pay mindful attention to your mouth..." }
];

export default function WellnessToolkit({ profile, logs, initialActiveExercise }: WellnessToolkitProps) {
  // Tabs: breathing, mindfulness, studybreak, affirmation
  const [activeSubTab, setActiveSubTab] = useState<string>("breathing");
  
  // Breathing States
  const [breathingType, setBreathingType] = useState<"box" | "478">("box");
  const [breathingState, setBreathingState] = useState<"inhale" | "hold" | "exhale" | "hold2">("inhale");
  const [timerSeconds, setTimerSeconds] = useState<number>(4);
  const [breathingActive, setBreathingActive] = useState<boolean>(false);
  const [completedSessions, setCompletedSessions] = useState<number>(0);

  // Mindfulness lists
  const [groundingStepIdx, setGroundingStepIdx] = useState<number>(0);
  const [gratitude1, setGratitude1] = useState<string>("");
  const [gratitude2, setGratitude2] = useState<string>("");
  const [gratitude3, setGratitude3] = useState<string>("");
  const [gratitudeSaved, setGratitudeSaved] = useState<boolean>(false);

  // Study break lists
  const [breakMood, setBreakMood] = useState<"anxious" | "burntout" | "demotivated">("anxious");
  const [motivationStory, setMotivationStory] = useState<string>("");
  const [loadingStory, setLoadingStory] = useState<boolean>(false);

  // Affirmation States
  const [generatedAffirmation, setGeneratedAffirmation] = useState<string>("");
  const [loadingAffirmation, setLoadingAffirmation] = useState<boolean>(false);

  // Listen to external shortcuts (from Home Dashboard Focus recommendations)
  useEffect(() => {
    if (initialActiveExercise) {
      if (initialActiveExercise === "box_breathing") {
        setActiveSubTab("breathing");
        setBreathingType("box");
      } else if (initialActiveExercise === "breath_478") {
        setActiveSubTab("breathing");
        setBreathingType("478");
      } else if (initialActiveExercise === "grounding_54321") {
        setActiveSubTab("mindfulness");
        setGroundingStepIdx(0);
      } else if (initialActiveExercise === "gratitude") {
        setActiveSubTab("mindfulness");
      }
    }
  }, [initialActiveExercise]);

  // Breathing loop engine
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (breathingActive) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            // State transition
            if (breathingType === "box") {
              const sequence: Record<string, "inhale" | "hold" | "exhale" | "hold2"> = {
                inhale: "hold",
                hold: "exhale",
                exhale: "hold2",
                hold2: "inhale"
              };
              const nextState = sequence[breathingState];
              setBreathingState(nextState);
              // Every completed sequence increments sessions
              if (nextState === "inhale") {
                setCompletedSessions((prevCount) => prevCount + 1);
              }
              return 4; // Box sequence is 4-4-4-4
            } else {
              // 4-7-8 Sequence
              if (breathingState === "inhale") {
                setBreathingState("hold");
                return 7;
              } else if (breathingState === "hold") {
                setBreathingState("exhale");
                return 8;
              } else {
                setBreathingState("inhale");
                setCompletedSessions((prevCount) => prevCount + 1);
                return 4;
              }
            }
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setTimerSeconds(breathingType === "box" ? 4 : 4);
      setBreathingState("inhale");
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [breathingActive, breathingState, breathingType]);

  // Handle switching breathing styles
  const handleSwitchBreathing = (type: "box" | "478") => {
    setBreathingActive(false);
    setBreathingType(type);
    setTimerSeconds(4);
    setBreathingState("inhale");
  };

  // Trigger Motivation Story call
  const generateIndianMotivationalStory = async () => {
    setLoadingStory(true);
    setMotivationStory("");
    
    const promptMessage = `Aree MindMate, please write a highly emotionally resonant and inspiring micro-story (under 120 words) of an Indian student preparing for competitive tests in Kota/Delho who felt completely demotivated and lost but made it through hard work and self-belief. Cite real emotional exam features (e.g. sample paper, backlog clearing, doubt solving). Include Hinglish encouraging elements like "Tumse ho sakta hai". Keep it grounded, warm, and highly visual.`;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: promptMessage,
          history: [],
          examType: profile.examType,
          examDate: profile.examDate
        })
      });
      const data = await response.json();
      setMotivationStory(data.text);
    } catch (e) {
      setMotivationStory(
        "Karan, a JEE aspirant from Patna, sat inside his small room in Kota staring at a rotational mechanics sheet. His mock score was barely 30%. He felt like packing his bags. That night, instead of tearing the sheet, he solved just one formula. Then another. He cleared his backlog step-by-step. By December, his scores improved and he entered IIT Kharagpur. Focus on this exact minute Arjun. Your backlog is just a queue, and you are clearing it beautifully. Tumse ho sakta hai!"
      );
    } finally {
      setLoadingStory(false);
    }
  };

  // Generate Personalized Affirmation call
  const handleGenerateAffirmation = async () => {
    setLoadingAffirmation(true);
    setGeneratedAffirmation("");

    const moodObj = logs[0]?.moodLabel || "anxious";
    const recentWin = logs.find((l) => l.moodScore >= 4)?.journalText.substring(0, 40) || "studying consistently and balancing sleep";

    try {
      const response = await fetch("/api/affirmation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examType: profile.examType,
          currentMood: moodObj,
          recentWins: recentWin
        })
      });
      const data = await response.json();
      setGeneratedAffirmation(data.affirmation);
    } catch (e) {
      setGeneratedAffirmation(
        `You have already solved hundreds of advanced ${profile.examType} problems this month. One tricky concept cannot break you—it completes you. Tumse ho sakta hai, fikar nahi!`
      );
    } finally {
      setLoadingAffirmation(false);
    }
  };

  return (
    <div id="wellness-toolkit-screen" className="space-y-8 animate-fade-in pb-24 font-sans">
      
      {/* Page Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-extrabold text-slate-800 tracking-tight">
          Wellness Toolkit
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Take a sensory break. Re-align your posture, clear the cortisol buildup, and breathe.
        </p>
      </div>

      {/* Ribbon Navigation Buttons */}
      <div className="flex gap-2 border-b border-slate-200 pb-1 overflow-x-auto no-scrollbar select-none">
        {[
          { id: "breathing", label: "🧘 Breathing", activeColor: "border-purple-500 text-purple-700" },
          { id: "mindfulness", label: "✨ Mindfulness (5-4-3-2-1)", activeColor: "border-cyan-500 text-cyan-700" },
          { id: "studybreak", label: "☕ Study Breaks", activeColor: "border-emerald-500 text-emerald-700" },
          { id: "affirmation", label: "🕊️ Affirmation Engine", activeColor: "border-amber-500 text-amber-700" }
        ].map((subTab) => (
          <button
            key={subTab.id}
            id={`toolkit-subtab-${subTab.id}`}
            aria-label={`Open toolkit section ${subTab.label}`}
            onClick={() => setActiveSubTab(subTab.id)}
            className={`px-5 py-3 text-xs md:text-sm font-display font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === subTab.id
                ? `${subTab.activeColor} bg-purple-50/70`
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            {subTab.label}
          </button>
        ))}
      </div>

      {/* Subtab Contents Container */}
      <div className="relative">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: BREATHING */}
          {activeSubTab === "breathing" && (
            <motion.div
              key="breathing"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              <div className="glass-card p-6 md:col-span-1 space-y-4">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Select Pattern</span>
                
                <div className="space-y-3 font-display">
                  <button
                    id="select-box-breathing-btn"
                    aria-label="Set breathing pattern to box breathing"
                    onClick={() => handleSwitchBreathing("box")}
                    className={`w-full py-4 px-5 rounded-2xl border text-left transition-all ${
                      breathingType === "box"
                        ? "bg-purple-500/10 border-purple-500 text-purple-200"
                        : "bg-[#0F0F1A] border-slate-900 text-slate-400 hover:border-slate-800"
                    }`}
                  >
                    <div className="text-sm font-bold">Box Breathing</div>
                    <p className="text-[11px] text-slate-500 font-sans leading-relaxed mt-1">4s Inhale ➜ 4s Hold ➜ 4s Exhale ➜ 4s Hold. Best for rapid focus sharpening.</p>
                  </button>

                  <button
                    id="select-478-breathing-btn"
                    aria-label="Set breathing pattern to 4-7-8 relaxing method"
                    onClick={() => handleSwitchBreathing("478")}
                    className={`w-full py-4 px-5 rounded-2xl border text-left transition-all ${
                      breathingType === "478"
                        ? "bg-purple-500/10 border-purple-500 text-purple-200"
                        : "bg-[#0F0F1A] border-slate-900 text-slate-400 hover:border-slate-800"
                    }`}
                  >
                    <div className="text-sm font-bold">4-7-8 Relaxing Breath</div>
                    <p className="text-[11px] text-slate-500 font-sans leading-relaxed mt-1">4s Inhale ➜ 7s Hold ➜ 8s Exhale. Best for severe anxiety, backlog panic, or insomnia.</p>
                  </button>
                </div>

                <div className="pt-4 border-t border-slate-900 flex justify-between items-center text-xs font-mono text-slate-500">
                  <span>Completed loops:</span>
                  <span className="text-purple-400 font-bold">{completedSessions} cycles</span>
                </div>
              </div>

              {/* Breathing animations display stage */}
              <div className="glass-card p-6 md:col-span-2 flex flex-col items-center justify-between min-h-[350px]">
                <div className="text-center space-y-1">
                  <h3 className="text-base font-display font-extrabold text-slate-200">
                    {breathingType === "box" ? "Box Breathing Cycle" : "4-7-8 Relaxer Loop"}
                  </h3>
                  <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest block select-none">SOUNDLESS BIO-FEEDBACK CUE</span>
                </div>

                {/* ANIMATED PULSING SHAPES */}
                <div className="py-8 flex flex-col items-center justify-center">
                  
                  {/* Square Box animation indicator */}
                  {breathingType === "box" ? (
                    <div
                      id="breathing-square-mesh"
                      aria-label="Expanding Box Breathing visualizer"
                      className={`relative w-36 h-36 border-4 rounded-3xl flex items-center justify-center transition-all duration-1000 ${
                        !breathingActive 
                          ? "border-slate-800 scale-90" 
                          : breathingState === "inhale"
                          ? "border-purple-400 scale-110 shadow-[0_0_30px_rgba(124,58,237,0.35)]"
                          : breathingState === "hold"
                          ? "border-cyan-400 scale-110 shadow-[0_0_30px_rgba(6,182,212,0.35)]"
                          : breathingState === "exhale"
                          ? "border-emerald-400 scale-90 shadow-none"
                          : "border-slate-500 scale-90 shadow-none"
                      }`}
                    >
                      <div className="text-center">
                        <span className="text-3xl font-display font-black text-slate-200 block">
                          {timerSeconds}s
                        </span>
                        <span className="text-[9px] uppercase font-mono tracking-widest text-slate-400">
                          {breathingState.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  ) : (
                    // Circular pulser for 478
                    <div
                      id="breathing-circle-mesh"
                      aria-label="Circular pulsating breathing model"
                      className={`relative w-36 h-36 border-4 rounded-full flex items-center justify-center transition-all duration-[1000ms] ${
                        !breathingActive
                          ? "border-slate-800 scale-90"
                          : breathingState === "inhale"
                          ? "border-purple-400 scale-110 shadow-[0_0_30px_rgba(124,58,237,0.35)]"
                          : breathingState === "hold"
                          ? "border-cyan-400 scale-115 shadow-[0_0_40px_rgba(6,182,212,0.4)]"
                          : "border-emerald-400 scale-90"
                      }`}
                    >
                      <div className="text-center">
                        <span className="text-3xl font-display font-black text-slate-200 block">
                          {timerSeconds}s
                        </span>
                        <span className="text-[9px] uppercase font-mono tracking-widest text-slate-400">
                          {breathingState.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  )}

                  <p className="text-xs text-slate-400 text-center mt-6 max-w-xs italic">
                    {!breathingActive 
                      ? "Tap start below. Let your posture align, expand your chest widely on inhalation." 
                      : (breathingState === "inhale" ? "Inhale slowly through your nose. Fill your diaphragm." : (breathingState === "hold" ? "Hold. Let the oxygen oxygenate your brain." : "Exhale slowly through your mouth, releasing all backlog tension."))
                    }
                  </p>
                </div>

                {/* Start, Stop button tray */}
                <div className="flex gap-4">
                  {breathingActive ? (
                    <button
                      id="pause-breathing-engine"
                      aria-label="Pause breathing exercise timers"
                      onClick={() => setBreathingActive(false)}
                      className="px-6 py-3 bg-slate-900 border border-slate-800 hover:border-slate-700 text-purple-300 font-display font-bold text-xs rounded-full transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <Pause className="w-4 h-4" /> Pause Loop
                    </button>
                  ) : (
                    <button
                      id="start-breathing-engine"
                      aria-label="Start breathing loops"
                      onClick={() => setBreathingActive(true)}
                      className="px-6 py-3 bg-purple-500 hover:bg-purple-600 text-white font-display font-bold text-xs rounded-full transition-all cursor-pointer shadow-lg shadow-purple-500/10 flex items-center gap-1.5"
                    >
                      <Play className="w-4 h-4" /> Start Exercise
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: MINDFULNESS */}
          {activeSubTab === "mindfulness" && (
            <motion.div
              key="mindfulness"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              
              {/* 5-4-3-2-1 Grounding guided slide */}
              <div className="glass-card p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block font-bold">Guided Sensory Grounding</span>
                  <h3 className="text-sm font-display font-bold text-slate-200">5-4-3-2-1 Panic Stopper</h3>
                  <p className="text-[11px] text-slate-500 leading-relaxed font-sans">Excellent for intense mock failures, physical hyperventilation, or racing study thoughts.</p>
                </div>

                <div className="p-5 rounded-2xl bg-[#0F0F1A]/85 border border-cyan-500/10 flex flex-col justify-center min-h-[140px] border-l-4 border-l-cyan-400">
                  <span className="text-base font-display font-extrabold text-cyan-400 block mb-2">
                    {GROUNDING_STEPS[groundingStepIdx].label}
                  </span>
                  <p className="text-xs md:text-sm text-slate-350 leading-relaxed">
                    {GROUNDING_STEPS[groundingStepIdx].desc}
                  </p>
                </div>

                {/* Progress dot controllers for Grounding technique */}
                <div className="flex justify-between items-center pt-2">
                  <div className="flex space-x-1.5">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <button
                        key={i}
                        id={`grounding-select-step-${i}`}
                        aria-label={`Go to grounding step ${i+1}`}
                        onClick={() => setGroundingStepIdx(i)}
                        className={`w-2.5 h-2.5 rounded-full cursor-pointer transition-all ${
                          groundingStepIdx === i ? "bg-cyan-400 scale-125" : "bg-slate-800"
                        }`}
                      />
                    ))}
                  </div>

                  {groundingStepIdx < 4 ? (
                    <button
                      id="next-grounding-slide-btn"
                      aria-label="Next sensory grounding slide"
                      onClick={() => setGroundingStepIdx((prev) => prev + 1)}
                      className="px-4 py-2 bg-[#0F0F1A] hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 text-xs font-display font-medium rounded-full transition-all flex items-center gap-1 cursor-pointer"
                    >
                      Next Step <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      id="reset-grounding-slides-btn"
                      aria-label="Complete sensory grounding and restart slides"
                      onClick={() => setGroundingStepIdx(0)}
                      className="px-4 py-2 bg-cyan-400/20 text-cyan-300 font-display font-bold text-xs rounded-full cursor-pointer"
                    >
                      Complete & Restart
                    </button>
                  )}
                </div>
              </div>

              {/* Gratitude Journal prompt */}
              <div className="glass-card p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest block font-bold font-sans">Daily perspective shift</span>
                  <h3 className="text-sm font-display font-bold text-slate-200">Gratitude Anchor</h3>
                  <p className="text-[11px] text-slate-500 leading-relaxed">Name three small things that went well today, shielding yourself from test comparisons.</p>
                </div>

                {gratitudeSaved ? (
                  <div className="p-5 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 text-center space-y-3 py-8">
                    <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto animate-bounce" />
                    <span className="text-sm font-display font-extrabold text-slate-200 block">Perspective Anchored!</span>
                    <p className="text-xs text-slate-400 max-w-xs leading-relaxed mx-auto italic">
                      "I appreciated cleaning thermodynamics logs, having warm tea, and my brother's joke. Exams are transient, but these bits build true home."
                    </p>
                    <button
                      id="reset-gratitude-block"
                      aria-label="Clear gratitude entries"
                      onClick={() => {
                        setGratitudeSaved(false);
                        setGratitude1("");
                        setGratitude2("");
                        setGratitude3("");
                      }}
                      className="text-xs text-slate-500 hover:text-slate-300 mt-2 font-mono underline cursor-pointer"
                    >
                      Journal again
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3 pt-2">
                    {[
                      { val: gratitude1, set: setGratitude1, label: "1. E.g., 'A clear kinematics review with bhaiya'" },
                      { val: gratitude2, set: setGratitude2, label: "2. E.g., 'Slept comfortably for seven hours'" },
                      { val: gratitude3, set: setGratitude3, label: "3. E.g., 'Mom sent a supporting poem'" }
                    ].map((g, i) => (
                      <input
                        key={i}
                        id={`gratitude-anchor-input-${i}`}
                        aria-label={`Gratitude entry item ${i+1}`}
                        type="text"
                        value={g.val}
                        onChange={(e) => g.set(e.target.value)}
                        placeholder={g.label}
                        className="w-full bg-[#0F0F1A] border border-slate-800 rounded-xl py-2.5 px-4 text-slate-300 placeholder-slate-700 focus:outline-none focus:border-emerald-500 font-sans text-xs"
                      />
                    ))}

                    <button
                      id="save-gratitude-anchors-btn"
                      aria-label="Save current gratitude logs"
                      onClick={() => gratitude1.trim() && setGratitudeSaved(true)}
                      disabled={!gratitude1.trim()}
                      className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-900 font-display font-semibold rounded-full text-xs transition-all cursor-pointer shadow-md"
                    >
                      Anchor My Thoughts
                    </button>
                  </div>
                )}
              </div>

            </motion.div>
          )}

          {/* TAB 3: STUDY BREAK ACTIVITIES */}
          {activeSubTab === "studybreak" && (
            <motion.div
              key="studybreak"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              
              {/* Break type picker */}
              <div className="glass-card p-6">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block font-bold mb-4">How is your mind feeling right now?</span>
                
                <div className="grid grid-cols-3 gap-3 font-display">
                  {[
                    { id: "anxious", label: "Anxious / Overthinking 😟", color: "border-purple-300 text-purple-750 text-purple-700 bg-purple-50" },
                    { id: "burntout", label: "Burnt out / Sleepy 😔", color: "border-red-300 text-red-750 text-red-700 bg-red-50" },
                    { id: "demotivated", label: "Demotivated / Stuck 😐", color: "border-cyan-300 text-cyan-750 text-cyan-700 bg-cyan-50" }
                  ].map((btnItem) => (
                    <button
                      key={btnItem.id}
                      id={`study-break-mood-${btnItem.id}`}
                      aria-label={`Specify break need as ${btnItem.id}`}
                      onClick={() => setBreakMood(btnItem.id as any)}
                      className={`py-3 px-4 rounded-xl border text-xs text-center transition-all cursor-pointer font-bold ${
                        breakMood === btnItem.id ? btnItem.color : "bg-slate-50 border-slate-205 border-slate-200 text-slate-600 hover:border-slate-350 hover:bg-slate-100/50"
                      }`}
                    >
                      {btnItem.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic activity outputs depending on selection */}
              <AnimatePresence mode="wait">
                {breakMood === "anxious" && (
                  <motion.div
                    key="anxious-pane"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="glass-card p-6 grid grid-cols-1 md:grid-cols-2 gap-6 border-l-4 border-l-purple-500"
                  >
                    <div className="space-y-3">
                      <span className="text-[10px] font-mono text-purple-600 uppercase tracking-widest block font-bold">Physical Reset Recommended</span>
                      <h4 className="text-sm font-display font-extrabold text-slate-800">The 2-Minute Desk Stretch</h4>
                      <p className="text-xs text-slate-600 leading-relaxed font-sans">
                        Anxiety locks physical shoulder joints and prompts rapid chest-breathing. Close your eyes and complete this sequence:
                      </p>
                      
                      <ul className="text-xs text-slate-700 space-y-2 pt-2 list-disc pl-4 font-sans font-medium">
                        <li><strong>Shoulder Rolls (30s):</strong> Stand up, roll shoulders slowly backward 5 times, forward 5 times.</li>
                        <li><strong>Neck Release (30s):</strong> Let your right ear drop to your right shoulder. Hold for 3 counts. Repeat left.</li>
                        <li><strong>Wrist extensions (20s):</strong> Shake your writing wrist and fingers thoroughly to release fatigue.</li>
                      </ul>
                    </div>

                    <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 flex flex-col justify-center space-y-2 shadow-xs">
                      <span className="text-xs font-display font-bold text-slate-700">Why physical motion?</span>
                      <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
                        Slight structural stretches break the brain's focus on backlog feedback counters, safely discharging somatic tension.
                      </p>
                    </div>
                  </motion.div>
                )}

                {breakMood === "burntout" && (
                  <motion.div
                    key="burnt-pane"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="glass-card p-6 grid grid-cols-1 md:grid-cols-2 gap-6 border-l-4 border-l-red-500"
                  >
                    <div className="space-y-3">
                      <span className="text-[10px] font-mono text-red-600 uppercase tracking-widest block font-bold">Complete Rest Recommended</span>
                      <h4 className="text-sm font-display font-extrabold text-slate-800">The Zero-Stimulus Posture</h4>
                      <p className="text-xs text-slate-600 leading-relaxed font-sans">
                        Your neurons are red-lining from studying chemistry mechanisms constantly. Cancel all books and computer audio:
                      </p>
                      
                      <ul className="text-xs text-slate-700 space-y-2 pt-2 list-disc pl-4 font-sans font-medium">
                        <li><strong>The 3-min Blackout:</strong> Sit back fully. Cover your eyes completely with empty warm palms (palming). Let total darkness soothe your retina.</li>
                        <li><strong>Postural spine release:</strong> Lay your spine completely flat on the floor if possible. Let gravitational force decompress your vertebrae for 2 mins.</li>
                      </ul>
                    </div>

                    <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex flex-col justify-center text-center space-y-1 shadow-xs">
                      <span className="text-xs font-display font-black text-rose-700 text-rose-650">🚨 SLEEP CHECK</span>
                      <p className="text-xs text-slate-700 max-w-xs mx-auto leading-relaxed pt-1 font-medium font-sans">
                        If study hours exceeded 11 hours with under 5 hours of sleep, turn off this application. Fall sleep right now. A 20-min sleep is mathematically better than studying with a tired, frozen cortex.
                      </p>
                    </div>
                  </motion.div>
                )}

                {breakMood === "demotivated" && (
                  <motion.div
                    key="stuck-pane"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="glass-card p-6 space-y-4 border-l-4 border-l-cyan-400 font-sans"
                  >
                    <div className="flex justify-between items-center pb-2 border-b border-slate-201 border-slate-200">
                      <div>
                        <span className="text-[10px] font-mono text-cyan-705 text-cyan-600 uppercase tracking-widest block font-bold">AI Inspirational story</span>
                        <h4 className="text-sm font-display font-extrabold text-slate-800">Indian Student Triumph Narrative</h4>
                      </div>

                      <button
                        id="generate-inspirational-story-btn"
                        aria-label="Generate an Indian student success story"
                        onClick={generateIndianMotivationalStory}
                        disabled={loadingStory}
                        className="px-4 py-2 bg-gradient-to-r from-cyan-400 to-[#7C3AED] hover:opacity-95 text-slate-900 font-display text-xs font-bold rounded-full transition-all flex items-center gap-1 cursor-pointer shadow-xs"
                      >
                        {loadingStory ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Gathering story...
                          </>
                        ) : (
                          <>
                            Generate My Story <Sparkles className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>

                    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 leading-relaxed text-slate-750 text-slate-700 text-xs md:text-sm font-sans italic min-h-[100px] flex items-center justify-center shadow-xs">
                      {loadingStory ? (
                        <div className="flex flex-col items-center gap-2">
                          <RefreshCw className="w-6 h-6 animate-spin text-cyan-600" />
                          <span className="text-xs font-mono text-slate-550 animation-pulse">Drafting an inspirational Kota/Delhi exam success story...</span>
                        </div>
                      ) : (
                        motivationStory || "Click the 'Generate My Story' button above. Our AI will draft a comforting story based on students who cracked JEE/NEET starting from deep backlogs!"
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

            </motion.div>
          )}

          {/* TAB 4: AFFIRMATION TRIGGER */}
          {activeSubTab === "affirmation" && (
            <motion.div
              key="affirmation"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="glass-card p-6 flex flex-col items-center justify-between min-h-[300px] border border-l-4 border-l-amber-500 bg-gradient-to-tr from-amber-50 to-slate-50 border border-amber-100 shadow-xs"
            >
              <div className="text-center space-y-1">
                <span className="text-[10px] font-mono text-amber-700 uppercase tracking-widest block font-extrabold">Personalized Affirmation Generator</span>
                <h3 className="text-base font-display font-extrabold text-slate-800">Deep Grounding Cues</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">AI analyzes your preparation details and inputs to synthesize a grounding affirmation.</p>
              </div>

              {/* Main affirmation block */}
              <div className="py-8 text-center max-w-md mx-auto">
                {loadingAffirmation ? (
                  <div className="flex flex-col items-center gap-2 animate-pulse">
                    <div className="w-8 h-8 rounded-full bg-amber-100 border border-amber-200 flex items-center justify-center">
                      <RefreshCw className="w-4 h-4 animate-spin text-amber-600" />
                    </div>
                    <span className="text-xs font-mono text-slate-500">Formulating custom cognitive shift affirmation...</span>
                  </div>
                ) : (
                  <AnimatePresence mode="wait">
                    {generatedAffirmation ? (
                      <motion.p
                        key="affirm-text"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-base md:text-xl font-display font-semibold text-slate-850 text-slate-800 tracking-tight leading-relaxed select-all italic"
                      >
                        “{generatedAffirmation}”
                      </motion.p>
                    ) : (
                      <p className="text-xs text-slate-500 font-sans italic">
                        "Your daily revisions are building solid neural blocks. Tap below to synthesize your customized affirmation."
                      </p>
                    )}
                  </AnimatePresence>
                )}
              </div>

              {/* Action trigger button */}
              <button
                id="generate-custom-affirmation-btn"
                aria-label="Generate a new personalized affirmation sentence"
                onClick={handleGenerateAffirmation}
                disabled={loadingAffirmation}
                className="px-8 py-4 bg-amber-500 hover:bg-amber-600 disabled:opacity-55 text-white font-display font-black text-sm rounded-full transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md hover:scale-[1.02]"
              >
                <Sparkles className="w-4.5 h-4.5" /> {generatedAffirmation ? "Generate Another Affirmation" : "Generate My Affirmation"}
              </button>

            </motion.div>
          )}

        </AnimatePresence>
      </div>

    </div>
  );
}
