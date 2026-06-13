import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { UserProfile } from "../types";
import { Sparkles, Calendar, BookOpen, User, CheckCircle2, ArrowRight, BookMarked } from "lucide-react";

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

const EXAMS = [
  "NEET",
  "JEE Mains",
  "JEE Advanced",
  "CUET",
  "CAT",
  "GATE",
  "UPSC",
  "Class 12 Boards",
  "Class 10 Boards",
  "Other"
];

const STAGE_PLACEHOLDERS = [
  "E.g., Arjun, Divya, Rahul",
  "Select your battlefield",
  "Select date",
  "Be honest with yourself, friend...",
  "Welcome aboard!"
];

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState<number>(1);
  const [name, setName] = useState<string>("");
  const [examType, setExamType] = useState<string>("");
  const [examDate, setExamDate] = useState<string>("");
  const [prepFeel, setPrepFeel] = useState<number>(5);
  const [loading, setLoading] = useState<boolean>(false);
  const [welcomeMsg, setWelcomeMsg] = useState<string>("");

  const handleNext = async () => {
    if (step === 1 && !name.trim()) return;
    if (step === 2 && !examType) return;
    if (step === 3 && !examDate) return;
    
    if (step === 4) {
      setLoading(true);
      // Trigger API call to generate a warm introduction for the student
      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: `Hi MindMate, I am ${name}. I am preparing for ${examType} which is scheduled on ${examDate}. On a scale of 1 to 10, my confidence and feelings about my preparation are currently a ${prepFeel}/10. Please say a warm, encouraging welcome in Hinglish, referencing my exam and the scale, like an affectionate Didi or Bhaiya. Limit to 90 words.`,
            history: [],
            examType,
            examDate,
            daysRemaining: Math.ceil((new Date(examDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24)),
            moodTrend: "Starting",
            recentTriggers: "Initial Setup",
            burnoutScore: Math.round(10 - prepFeel)
          })
        });
        const data = await response.json();
        setWelcomeMsg(data.text || `Swagat hai ${name}! JEE/NEET pathways are rigorous, but remember—you are not alone. Let's conquer ${examType} step by step, ek ek kadam!`);
      } catch (err) {
        setWelcomeMsg(`Swami swagat hai, ${name}! Preparing for ${examType} is indeed a dedicated journey. Fikar nahi, Arjun/Mirza style perseverance is within you. Let's proceed ek ek kadam!`);
      }
      setLoading(false);
      setStep(5);
    } else {
      setStep((prev) => prev + 1);
    }
  };

  const handleFinish = () => {
    const profile: UserProfile = {
      name,
      examType,
      examDate,
      initialStressLevel: prepFeel,
      welcomeMessage: welcomeMsg
    };
    onComplete(profile);
  };

  return (
    <div id="onboarding-viewport" className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12 relative overflow-hidden">
      {/* Decorative background vectors */}
      <div className="absolute top-1/4 -left-1/4 w-96 h-96 bg-purple-100/55 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 -right-1/4 w-96 h-96 bg-cyan-100/55 rounded-full blur-[120px]" />

      <div className="w-full max-w-lg glass-card p-8 md:p-10 relative border border-purple-100 bg-white/95">
        {/* Progress header bar */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex space-x-1 w-full max-w-[120px]">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full ${
                  i < step
                    ? "bg-emerald-500"
                    : i === step
                    ? "bg-purple-500 animate-pulse"
                    : "bg-slate-200"
                }`}
              />
            ))}
          </div>
          <span className="text-xs font-mono text-slate-400">Step {step} of 5</span>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <div className="text-emerald-600 p-2 bg-emerald-50 rounded-xl w-fit border border-emerald-100">
                  <Sparkles className="w-6 h-6 animate-pulse" />
                </div>
                <h1 className="text-2xl md:text-3xl font-display font-black text-slate-800">
                  Hi, I'm MindMate 👋
                </h1>
                <p className="text-slate-600 font-sans text-sm md:text-base leading-relaxed">
                  Your digital elder sibling (Didi/Bhaiya) for competitive exam journeys. What should I call you?
                </p>
              </div>

              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  id="student-name-input"
                  aria-label="Student name input"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={STAGE_PLACEHOLDERS[0]}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 text-slate-800 placeholder-slate-405 focus:outline-none focus:border-purple-500 focus:bg-white transition-all font-sans text-base"
                />
              </div>

              <button
                id="next-step-btn-1"
                aria-label="Proceed to next step"
                onClick={handleNext}
                disabled={!name.trim()}
                className="w-full py-4 text-white font-display font-medium rounded-full bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                Let's start <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="space-y-2 animate-fade-in-up">
                <div className="text-purple-600 p-2 bg-purple-50 rounded-xl w-fit border border-purple-100">
                  <BookMarked className="w-6 h-6" />
                </div>
                <h1 className="text-2xl md:text-3xl font-display font-bold text-slate-800">
                  Which exam is your battlefield?
                </h1>
                <p className="text-slate-600 font-sans text-sm">
                  We specialize in high-stakes Indian exams. Tap to select:
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 max-h-[220px] overflow-y-auto pr-1">
                {EXAMS.map((exam) => (
                  <button
                    key={exam}
                    id={`exam-select-${exam.replace(/\s+/g, "-")}`}
                    aria-label={`Select exam ${exam}`}
                    onClick={() => setExamType(exam)}
                    className={`py-3 px-4 rounded-xl border text-sm font-display text-center transition-all cursor-pointer ${
                      examType === exam
                        ? "bg-purple-100/50 border-purple-400 text-purple-700 font-bold shadow-xs"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-800"
                    }`}
                  >
                    {exam}
                  </button>
                ))}
              </div>

              <div className="flex gap-4 pt-2">
                <button
                  id="opt-back-2"
                  aria-label="Back"
                  onClick={() => setStep(1)}
                  className="px-6 py-4 rounded-full border border-slate-200 hover:border-slate-350 text-slate-500 hover:text-slate-700 font-display font-medium text-sm transition-all"
                >
                  Back
                </button>
                <button
                  id="next-step-btn-2"
                  aria-label="Proceed to calendar date selection"
                  onClick={handleNext}
                  disabled={!examType}
                  className="flex-1 py-4 text-white font-display font-medium rounded-full bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  Next <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <div className="text-cyan-600 p-2 bg-cyan-50 rounded-xl w-fit border border-cyan-100">
                  <Calendar className="w-6 h-6" />
                </div>
                <h1 className="text-2xl md:text-3xl font-display font-bold text-slate-800">
                  When is your big day?
                </h1>
                <p className="text-slate-600 font-sans text-sm">
                  We'll track your countdown without causing unnecessary panic. Promise.
                </p>
              </div>

              <div className="relative">
                <input
                  id="exam-date-picker"
                  aria-label="Pick exam date"
                  type="date"
                  value={examDate}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 text-slate-800 focus:outline-none focus:border-purple-500 focus:bg-white transition-all font-sans text-base text-center cursor-pointer"
                />
              </div>

              <div className="flex gap-4 pt-2">
                <button
                  id="opt-back-3"
                  aria-label="Back"
                  onClick={() => setStep(2)}
                  className="px-6 py-4 rounded-full border border-slate-200 hover:border-slate-350 text-slate-500 hover:text-slate-700 font-display font-medium text-sm transition-all"
                >
                  Back
                </button>
                <button
                  id="next-step-btn-3"
                  aria-label="Next"
                  onClick={handleNext}
                  disabled={!examDate}
                  className="flex-1 py-4 text-white font-display font-medium rounded-full bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  Next <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <div className="text-amber-600 p-2 bg-amber-50 rounded-xl w-fit border border-amber-100">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h1 className="text-2xl md:text-3xl font-display font-bold text-slate-800">
                  How are you feeling about prep?
                </h1>
                <p className="text-slate-600 font-sans text-sm">
                  1 means extremely stressed/burnt out, 10 means fully confident and relaxed.
                </p>
              </div>

              <div className="space-y-4 py-4">
                <div className="flex justify-between text-xs font-mono text-slate-500">
                  <span>1 - Struggling Badly 😔</span>
                  <span className="text-purple-600 font-bold font-sans text-lg">{prepFeel}/10</span>
                  <span>10 - Super Confident 😎</span>
                </div>
                <input
                  id="prep-confidence-slider"
                  aria-label="Preparation confidence slider"
                  type="range"
                  min="1"
                  max="10"
                  value={prepFeel}
                  onChange={(e) => setPrepFeel(Number(e.target.value))}
                  className="w-full cursor-pointer bg-slate-200 h-2 rounded-lg appearance-none"
                />
              </div>

              <div className="flex gap-4 pt-2">
                <button
                  id="opt-back-4"
                  aria-label="Back"
                  onClick={() => setStep(3)}
                  className="px-6 py-4 rounded-full border border-slate-200 hover:border-slate-350 text-slate-500 hover:text-slate-700 font-display font-medium text-sm transition-all"
                >
                  Back
                </button>
                <button
                  id="next-step-btn-4"
                  aria-label="Analyze my profile"
                  onClick={handleNext}
                  disabled={loading}
                  className="flex-1 py-4 text-white font-display font-medium rounded-full bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin" /> Preparing companion...
                    </span>
                  ) : (
                    <>
                      Prepare MindMate <Sparkles className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {step === 5 && (
            <motion.div
              key="step5"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <div className="text-emerald-600 p-2 bg-emerald-50 rounded-xl w-fit border border-emerald-100">
                  <CheckCircle2 className="w-6 h-6 animate-bounce" />
                </div>
                <h1 className="text-2xl md:text-3xl font-display font-black text-slate-800">
                  Your Space is Ready, {name}!
                </h1>
                <p className="text-[10px] text-slate-400 font-mono font-bold tracking-wider uppercase">PERSONALISED GREETING FROM MINDMATE</p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-705 text-slate-700 font-sans text-sm leading-relaxed italic relative">
                <div className="absolute -top-2 -left-2 text-3xl text-purple-655 text-purple-400/40 font-serif">“</div>
                {welcomeMsg}
                <div className="absolute -bottom-6 -right-2 text-3xl text-purple-655 text-purple-400/40 font-serif">”</div>
              </div>

              <button
                id="enter-dashboard-btn"
                aria-label="Enter MindMate space"
                onClick={handleFinish}
                className="w-full py-4 text-white font-display font-semibold rounded-full bg-gradient-to-r from-[#10B981] to-[#06B6D4] hover:shadow-lg hover:shadow-emerald-500/10 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                Enter My Trackroom <Sparkles className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
