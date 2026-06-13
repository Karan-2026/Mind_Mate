import React, { useState, useRef, useEffect } from "react";
import { ChatMessage, UserProfile, MoodLogEntry } from "../types";
import { Send, Trash2, ShieldAlert, Sparkles, User, RefreshCw, MessageCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AICompanionProps {
  profile: UserProfile;
  logs: MoodLogEntry[];
  chatHistory: ChatMessage[];
  onSaveHistory: (history: ChatMessage[]) => void;
  onClearHistory: () => void;
  onLogEmergency: (timestamp: string, triggerMsg: string) => void;
}

const QUICK_REPLIES = [
  "Tell me more",
  "Give me an exercise",
  "I need motivation",
  "Help me study better",
  "I'm feeling overwhelmed",
];

const CRISIS_KEYWORDS = [
  "end it all",
  "can't go on",
  "want to die",
  "give up on life",
  "no point living",
  "suicide",
  "hurt myself",
  "nothing matters anymore",
];

export default function AICompanion({
  profile,
  logs,
  chatHistory,
  onSaveHistory,
  onClearHistory,
  onLogEmergency,
}: AICompanionProps) {
  const [inputText, setInputText] = useState<string>("");
  const [sending, setSending] = useState<boolean>(false);
  const [showClearConfirm, setShowClearConfirm] = useState<boolean>(false);
  const [crisisAlert, setCrisisAlert] = useState<boolean>(false);
  
  // For character-by-character simulated streaming
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  const [streamingText, setStreamingText] = useState<string>("");

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Scroll to bottom helper
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, sending, streamingText]);

  // Check crisis keywords
  const checkCrisis = (text: string): boolean => {
    const raw = text.toLowerCase();
    return CRISIS_KEYWORDS.some((kw) => raw.includes(kw));
  };

  // Safe crisis logging
  const triggerCrisisAlert = (userMessage: string) => {
    setCrisisAlert(true);
    const now = new Date().toLocaleString("en-IN");
    onLogEmergency(now, userMessage);
  };

  // Fetch current user mood statistics
  const getMoodTrendSummary = () => {
    if (logs.length === 0) return "Not logged yet";
    const recent = logs.slice(-5);
    const avgScore = recent.reduce((sum, entry) => sum + entry.moodScore, 0) / recent.length;
    if (avgScore >= 4) return "Healthy-High";
    if (avgScore >= 3) return "Okay-Steady";
    return "Struggling / Highly Stressed";
  };

  const getRecentTriggersList = () => {
    const triggers = new Set<string>();
    logs.slice(-5).forEach((entry) => {
      entry.tags.trigger.forEach((t) => triggers.add(t));
    });
    return triggers.size > 0 ? Array.from(triggers).join(", ") : "general academic stress";
  };

  const getRecentBurnoutScore = () => {
    if (logs.length === 0) return 5;
    const last = logs[logs.length - 1];
    return last.aiAnalysis?.burnout_risk ?? 5;
  };

  // Simulated streaming typewriter effect
  const handleTypewriterStream = (msgId: string, fullText: string, onComplete: () => void) => {
    setStreamingMessageId(msgId);
    setStreamingText("");
    let charIdx = 0;
    
    // Calculate adaptive timer speed based on text length to keep it responsive (maximum 5 seconds total)
    const totalChars = fullText.length;
    const intervalMs = Math.max(8, Math.min(25, Math.ceil(2500 / totalChars)));

    const streamInterval = setInterval(() => {
      if (charIdx < fullText.length) {
        setStreamingText((prev) => prev + fullText[charIdx]);
        charIdx++;
      } else {
        clearInterval(streamInterval);
        setStreamingMessageId(null);
        setStreamingText("");
        onComplete();
      }
    }, intervalMs);
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || sending || streamingMessageId) return;

    const messageText = textToSend.trim();
    setInputText("");

    // Crisis audit on user typing
    if (checkCrisis(messageText)) {
      triggerCrisisAlert(messageText);
      return;
    }

    // Determine current mood indicator of today
    const todayStr = new Date().toISOString().split("T")[0];
    const todayLog = logs.find((l) => l.date === todayStr);
    const currentEmoji = todayLog?.emoji || "😐";

    const timestamp = new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    const studentMessage: ChatMessage = {
      id: `msg-student-${Date.now()}`,
      sender: "student",
      text: messageText,
      timestamp,
      moodIndicator: currentEmoji,
    };

    const updatedHistory = [...chatHistory, studentMessage];
    onSaveHistory(updatedHistory);
    setSending(true);

    try {
      const daysRemaining = Math.max(0, Math.ceil((new Date(profile.examDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24)));
      
      const payload = {
        message: messageText,
        history: updatedHistory,
        examType: profile.examType,
        examDate: profile.examDate,
        daysRemaining,
        moodTrend: getMoodTrendSummary(),
        recentTriggers: getRecentTriggersList(),
        burnoutScore: getRecentBurnoutScore(),
      };

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const responseData = await res.json();
      
      if (responseData.crisis) {
        triggerCrisisAlert(messageText);
        setSending(false);
        return;
      }

      // Check reply for crisis symbols anyway as safeguard
      if (checkCrisis(responseData.text)) {
        triggerCrisisAlert(messageText);
        setSending(false);
        return;
      }

      const rawAIDMessage = responseData.text || "Aree brother, let's look at this backlog calmly together.";
      
      // Temporary ID for typewriter effect
      const aiMsgId = `msg-ai-${Date.now()}`;
      
      // We will perform simulated character-by-character streaming before officially adding to persistent list
      handleTypewriterStream(aiMsgId, rawAIDMessage, () => {
        const finalAIMessage: ChatMessage = {
          id: aiMsgId,
          sender: "ai",
          text: rawAIDMessage,
          timestamp: new Date().toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          }),
        };
        onSaveHistory([...updatedHistory, finalAIMessage]);
      });

    } catch (err) {
      console.error("Failed to fetch chat response from backend, showing fallback:", err);
      // Fallback
      const fallbackText = "I'm right here with you, Arjun. JEE Advanced level kinetics or calculus backlog is standard stressor, fikar mat karo! Let's conquer it step by step, ek ek kadam.";
      const aiMsgId = `msg-ai-${Date.now()}`;
      
      handleTypewriterStream(aiMsgId, fallbackText, () => {
        const finalAIMessage: ChatMessage = {
          id: aiMsgId,
          sender: "ai",
          text: fallbackText,
          timestamp: new Date().toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          }),
        };
        onSaveHistory([...updatedHistory, finalAIMessage]);
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div id="ai-companion-screen" className="flex flex-col h-[calc(100vh-180px)] md:h-[calc(100vh-140px)] relative font-sans">
      
      {/* ⚠️ CRITICAL CRISIS OVERLAY CARD (Full empathetic override) */}
      <AnimatePresence>
        {crisisAlert && (
          <motion.div
            id="crisis-alert-fullscreen"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-50 border border-red-300 rounded-2xl z-50 p-6 md:p-10 flex flex-col justify-between overflow-y-auto"
          >
            <div className="space-y-6">
              <div className="flex items-center gap-3 text-red-600 bg-red-100/50 p-4 rounded-2xl border border-red-200 w-fit">
                <ShieldAlert className="w-8 h-8 animate-bounce" />
                <span className="font-display font-black text-lg tracking-wide uppercase">Crisis Mode Override</span>
              </div>
              
              <h2 className="text-2xl md:text-3xl font-display font-extrabold text-slate-800 leading-tight">
                You matter infinitely more than any entrance exam.
              </h2>

              <p className="text-slate-600 text-sm md:text-base leading-relaxed">
                Dear friend, no IIT seat, coaching test score, or family expectation is worth carrying extreme pain alone. Our prep companion is pausing right now because your safety is our absolute priority. Please reach out to these expert helplines immediately. They are free, confidential, and completely friendly:
              </p>

              {/* Verified Helpline Numbers */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                <div className="p-5 rounded-xl bg-red-50 border border-red-200 text-center space-y-2 shadow-xs">
                  <span className="text-[10px] font-mono text-red-600 uppercase tracking-widest block font-bold">iCall Counselling Helpline</span>
                  <span className="text-xl md:text-2xl font-display font-black text-slate-900 block">9152987821</span>
                  <span className="text-xs text-slate-500 font-medium">Free, friendly expert counselors available</span>
                </div>

                <div className="p-5 rounded-xl bg-red-50 border border-red-200 text-center space-y-2 shadow-xs">
                  <span className="text-[10px] font-mono text-red-600 uppercase tracking-widest block font-bold">Vandrevala suicide prevention</span>
                  <span className="text-xl md:text-2xl font-display font-black text-slate-900 block">1860-2662-345</span>
                  <span className="text-xs text-slate-500 font-medium">24/7 dedicated support lines</span>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row gap-4 items-center justify-between font-sans">
              <span className="text-xs font-mono text-red-600/85">Event recorded securely in device logs only. No external telemetry sent.</span>
              <button
                id="close-crisis-alert-btn"
                aria-label="Return to safety chat"
                onClick={() => setCrisisAlert(false)}
                className="px-6 py-3 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-display font-bold text-xs rounded-full transition-all cursor-pointer shadow-xs"
              >
                Close audit overlay
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main chat body glass-card */}
      <div className="flex-1 glass-card p-4 md:p-6 flex flex-col justify-between overflow-hidden bg-white/80 border border-purple-100/60 shadow-xs">
        
        {/* Chat Header controls */}
        <div className="flex justify-between items-center pb-3 border-b border-slate-200 mb-4 text-xs font-mono">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-slate-600">Companion: <strong>MindMate AI</strong></span>
          </div>

          <div className="flex items-center gap-2">
            {showClearConfirm ? (
              <div className="flex items-center gap-1.5 animation-fade-in">
                <span className="text-rose-400">Clear chat?</span>
                <button
                  id="confirm-chat-clear"
                  aria-label="Confirm clear entire chat history"
                  onClick={() => {
                    onClearHistory();
                    setShowClearConfirm(false);
                  }}
                  className="px-2 py-0.5 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-bold transition-all text-[10px] cursor-pointer"
                >
                  Yes
                </button>
                <button
                  id="cancel-chat-clear"
                  aria-label="Cancel clear index"
                  onClick={() => setShowClearConfirm(false)}
                  className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 transition-all text-[10px] cursor-pointer"
                >
                  No
                </button>
              </div>
            ) : (
              <button
                id="clear-chat-trigger-btn"
                aria-label="Trigger chat history delete"
                onClick={() => setShowClearConfirm(true)}
                className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-500/5 transition-all cursor-pointer"
                title="Clear current convo history"
              >
                <Trash2 className="w-4.5 h-4.5" />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable messages area */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 no-scrollbar mb-4">
          
          {/* Welcome Message Card */}
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-purple-100/50 border border-purple-200 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-purple-600" />
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs md:text-sm text-slate-700 max-w-[85%] leading-relaxed font-sans shadow-xs">
              <p>
                Aree Arjun, swagat hai! I know NEET, JEE, or UPSC preparations feel like carrying a heavy weight. I am your elder sibling here to listen, support, and help unwind. Fikar mat karo, let's navigate this step by step, <strong>ek ek kadam!</strong>
              </p>
              <span className="text-[10px] font-mono text-slate-500 mt-2 block select-none">MindMate Base Companion</span>
            </div>
          </div>

          <AnimatePresence mode="popLayout">
            {chatHistory.map((msg) => {
              const isStudent = msg.sender === "student";
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`flex gap-3 ${isStudent ? "justify-end" : ""}`}
                >
                  {!isStudent && (
                    <div className="w-8 h-8 rounded-full bg-purple-100 border border-purple-200 flex items-center justify-center shrink-0 shadow-xs">
                      <Sparkles className="w-4 h-4 text-purple-600" />
                    </div>
                  )}

                  <div
                    className={`p-4 rounded-2xl text-xs md:text-sm font-sans leading-relaxed max-w-[85%] border shadow-xs relative ${
                      isStudent
                        ? "bg-purple-100/95 border-purple-200 text-purple-950 font-medium"
                        : "bg-slate-50 border-slate-200 text-slate-700"
                    }`}
                  >
                    {isStudent && msg.moodIndicator && (
                      <span className="absolute -top-2.5 -right-1 text-base p-0.5 bg-white rounded-full border border-purple-200" title="State logged at capture">
                        {msg.moodIndicator}
                      </span>
                    )}
                    <span className="whitespace-pre-line">{msg.text}</span>
                    <span className="text-[9px] font-mono text-slate-400 block mt-1.5 select-none text-right opacity-80">
                      {msg.timestamp}
                    </span>
                  </div>

                  {isStudent && (
                    <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 text-slate-600">
                      <User className="w-4 h-4 text-slate-500" />
                    </div>
                  )}
                </motion.div>
              );
            })}

            {/* Typewriter simulated stream message */}
            {streamingMessageId && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-3"
              >
                <div className="w-8 h-8 rounded-full bg-purple-100 border border-purple-200 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-purple-600 animate-spin" />
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs md:text-sm text-slate-700 max-w-[85%] leading-relaxed font-sans shadow-xs">
                  <span>{streamingText}</span>
                  <span className="inline-block w-1.5 h-4 bg-purple-500 ml-1 animate-pulse" />
                </div>
              </motion.div>
            )}

            {/* Dynamic loading dot indicator */}
            {sending && !streamingMessageId && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex gap-3"
              >
                <div className="w-8 h-8 rounded-full bg-purple-100 border border-purple-200 flex items-center justify-center shrink-0">
                  <RefreshCw className="w-4 h-4 animate-spin text-purple-600" />
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-slate-550 text-slate-500 text-xs py-3.5 pr-8 flex items-center gap-2 shadow-xs">
                  <span>Thinking</span>
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce" />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={chatEndRef} />
        </div>

        {/* Bottom capsule tray / suggestion tags & form input */}
        <div className="space-y-3 font-sans relative z-10 pt-2 border-t border-slate-200">
          
          {/* Tag Quick Replies capsule */}
          {!sending && !streamingMessageId && (
            <div className="flex gap-2 overflow-x-auto py-1 no-scrollbar mask-gradient-x select-none">
              {QUICK_REPLIES.map((replyText, idx) => (
                <button
                  key={idx}
                  id={`quick-reply-pill-${idx}`}
                  aria-label={`Send short reply: ${replyText}`}
                  onClick={() => handleSendMessage(replyText)}
                  className="px-4 py-2 text-xs font-display font-bold rounded-full bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-300 text-slate-600 hover:text-purple-700 transition-all cursor-pointer whitespace-nowrap"
                >
                  💬 {replyText}
                </button>
              ))}
            </div>
          )}

          {/* Form Text input */}
          <form
            id="companion-chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputText);
            }}
            className="flex gap-2"
          >
            <input
              id="chat-user-message-input"
              aria-label="Message companion input text"
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask anything or talk about backlogs..."
              disabled={sending || !!streamingMessageId}
              className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl py-3.5 px-5 text-slate-800 placeholder-slate-400 focus:outline-[#7C3AED]/20 focus:outline focus:border-purple-550 focus:border-purple-500 focus:bg-white transition-all text-xs md:text-sm font-sans"
            />
            <button
              id="send-chat-submit-btn"
              aria-label="Submit message"
              type="submit"
              disabled={sending || !inputText.trim() || !!streamingMessageId}
              className="p-3.5 rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:opacity-90 disabled:opacity-40 transition-all text-white flex items-center justify-center cursor-pointer shadow-md shrink-0"
            >
              <Send className="w-4 h-4 md:w-5 md:h-5" />
            </button>
          </form>

        </div>

      </div>

    </div>
  );
}
