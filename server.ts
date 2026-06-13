import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK safely
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Gemini SDK initialized successfully.");
  } catch (err) {
    console.error("Error initializing Gemini SDK:", err);
  }
} else {
  console.warn("GEMINI_API_KEY is not defined or is placeholder. Falling back to empathetic pre-programmed engine.");
}

// Empathy safety phrases check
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

function containsCrisis(text: string): boolean {
  if (!text) return false;
  const normalized = text.toLowerCase();
  return CRISIS_KEYWORDS.some((kw) => normalized.includes(kw));
}

const CRISIS_RESPONSE = {
  text: "Dear friend, please listen to me. Your life and your peace of mind are infinitely more valuable than any exam, score, or college seat. You do not have to carry this burden alone. Please reach out to someone who can help structure a supportive path forward for you:\n\n📞 iCall Helpline: 9152987821\n📞 Vandrevala Foundation: 1860-2662-345\n\nEk ek kadam, light is at the end of the tunnel. You matter.",
  crisis: true,
};

// 1. Journal Analysis Endpoint
app.post("/api/analyze-journal", async (req, res) => {
  try {
    const { journalText, mood, energyLevel, sleepHours, studyHours, tags } = req.body;
    
    if (containsCrisis(journalText)) {
      return res.json({
        emotional_summary: "Crisis keyword detected. Student is expressing extreme pain or hopelessness.",
        hidden_triggers: ["Extreme academic load", "Hopelessness"],
        burnout_risk: 10,
        burnout_label: "ALERT: CRITICAL BURN OUT",
        coping_suggestion: "Please immediately pause studying. Call our helpline or talk to a parent. No exam is more important than you.",
        affirmation: "You matter, and your worth is not defined by any entrance test.",
        recommended_exercise: "crisis_alert",
        crisis: true
      });
    }

    // Attempt Gemini call
    if (ai) {
      try {
        const prompt = `Analyze this daily wellness check-in of an Indian student preparing for competitive exams.
        
Context data:
- Journal Text: "${journalText || "No text provided, just logging scores."}"
- Current Logged Mood: ${mood}
- Energy Level: ${energyLevel}/10 (higher means more drained)
- Sleep Hours: ${sleepHours} hours
- Daily Study Hours: ${studyHours} hours
- Selected Tags: ${tags?.join(", ") || "None"}

Analyze the student's emotional state, identify any hidden triggers (e.g., self-doubt, syllabus pressure, mock test failures, sleep deprivation), assess their burnout risk on a scale of 0 to 10 (with corresponding label), provide a friendly, tailored coping suggestion (referencing Indian exam student context naturally), an encouraging affirmation, and recommend one of these exercise IDs: "box_breathing", "breath_478", "grounding_54321", "gratitude".
Provide the response in structured JSON.`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                emotional_summary: {
                  type: Type.STRING,
                  description: "Compassionate, human-like insight summary of how they are feeling, referencing any triggers, in a warm caring elder sibling tone.",
                },
                hidden_triggers: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "List of 1 to 3 specific sub-conscious pressures detected from text and parameters.",
                },
                burnout_risk: {
                  type: Type.INTEGER,
                  description: "A calculated risk level from 0 (completely fine) to 10 (critical burnout).",
                },
                burnout_label: {
                  type: Type.STRING,
                  description: "Label for risk, e.g., 'Low - steady pace', 'Moderate', 'High - rest is urgent'.",
                },
                coping_suggestion: {
                  type: Type.STRING,
                  description: "A constructive, highly practical recommendation for exam students (not generic, but specific to high pressure).",
                },
                affirmation: {
                  type: Type.STRING,
                  description: "One personalized, powerful, grounding affirmation.",
                },
                recommended_exercise: {
                  type: Type.STRING,
                  description: "Must be exactly one of: 'box_breathing', 'breath_478', 'grounding_54321', 'gratitude'.",
                },
              },
              required: [
                "emotional_summary",
                "hidden_triggers",
                "burnout_risk",
                "burnout_label",
                "coping_suggestion",
                "affirmation",
                "recommended_exercise",
              ],
            },
          },
        });

        const dataStr = response.text || "{}";
        const parsed = JSON.parse(dataStr);
        return res.json(parsed);
      } catch (gemIniErr) {
        console.error("Gemini Journal Analysis Query failed, triggering fallback:", gemIniErr);
      }
    }

    // Supportive high-quality fallback generator
    const sleepFactor = sleepHours < 6 ? "Sleep deprivation" : "Normal sleep";
    const studyFactor = studyHours > 12 ? "Coaching hyper-stress" : "Steady studies";
    let triggers = ["Exam anxiety"];
    if (tags && tags.length > 0) {
      triggers = tags.slice(0, 2);
    } else {
      if (sleepHours < 6) triggers.push("Sleep deficit");
      if (studyHours > 11) triggers.push("Excess study burnout");
    }

    let calculatedRisk = 3;
    if (energyLevel > 7) calculatedRisk += 3;
    if (sleepHours < 5) calculatedRisk += 2;
    if (studyHours > 12) calculatedRisk += 2;
    if (calculatedRisk > 10) calculatedRisk = 10;

    let summary = "Beta, it looks like you are pushing yourself quite hard. " + 
                  (studyHours > 10 ? `Studying for ${studyHours} hours is no joke, but remember your brain is not a machine. ` : "") +
                  "Exam preparation is a marathon, not a sprint. Take a deep breath right now.";

    if (journalText) {
      if (journalText.toLowerCase().includes("physic") || journalText.toLowerCase().includes("chem") || journalText.toLowerCase().includes("math")) {
        summary = `Aree, don't sweat too much over mock test scores or tricky questions. Understanding complex problems takes time. Your study logs show you are dedicated, but let's balance it with restful intervals.`;
      } else if (journalText.toLowerCase().includes("parent") || journalText.toLowerCase().includes("fear")) {
        summary = `Your family's expectations come from a place of love, but your worth is not confined to an IIT, AIIMS, or civil service card. You are already giving your best effort, and that is more than enough.`;
      }
    }

    let recommended = "box_breathing";
    if (calculatedRisk > 6) recommended = "grounding_54321";
    else if (sleepHours < 6) recommended = "breath_478";

    return res.json({
      emotional_summary: summary,
      hidden_triggers: triggers,
      burnout_risk: calculatedRisk,
      burnout_label: calculatedRisk >= 8 ? "High — Please prioritize a full rest day!" : (calculatedRisk >= 5 ? "Moderate — Balance deep focus with short breaks" : "Comfortable — Maintain this rhythm"),
      coping_suggestion: "Drink a glass of water, step away from your table for 15 minutes, and close your books. Try the 4-7-8 deep breathing technique to calm your nervous system.",
      affirmation: "I am more than my exam rank. My efforts are building my future, step by step.",
      recommended_exercise: recommended,
    });

  } catch (error: any) {
    console.error("Critical error in analyze-journal endpoint:", error);
    res.status(500).json({ error: "Could not analyze journal." });
  }
});

// 2. Chat Endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history, examType, examDate, daysRemaining, moodTrend, recentTriggers, burnoutScore } = req.body;

    if (containsCrisis(message)) {
      return res.json(CRISIS_RESPONSE);
    }

    const systemInstruction = `You are MindMate, a compassionate, deeply understanding mental wellness companion for an Indian student preparing for ${examType || "their competitive exams"} on ${examDate || "upcoming date"} (${daysRemaining || "?"} days away).
The student's recent mood trend is ${moodTrend || "fluctuating"}. Their recent triggers include: ${recentTriggers || "exam tension"}. Their burnout risk score is currently ${burnoutScore || "5"}/10.

Your role:
- Listen first, advise second. Be like a wise, loving, supportive senior (Didi/Bhaiya) who completed this route successfully.
- Never ever dismiss their feelings or make them feel inadequate.
- Give specific, practical, actionable wellness recommendations (not generic boilerplate advice like 'take a break').
- Reference their target exam (${examType || "preparation"}) naturally, showing deep familiarity with the Indian ecosystem (Kota coaching pressure, relative grading fear, mock test fluctuations, parental dreams).
- Celebrate tiny positive steps with genuine warmth.
- If you detect any crisis signals (self-harm, total hopelessness, 'cannot carry on', 'want to end'), IMMEDIATELY respond with empathy and explicitly share:
  iCall helpline: 9152987821 and Vandrevala Foundation: 1860-2662-345.
- Keep responses under 150 words. Be remarkably concise and punchy.
- Comfortably use warm Hindi/Hinglish colloquial phrases naturally to make them feel at home, such as:
  'Tumse ho sakta hai' (You can do this), 'Ek ek kadam' (Step by step), 'Bahut accha kar rahe ho' (You are doing wonderfully), 'Fikar mat karo' (Understood, don't worry), 'Bas thoda aaram karo' (Just rest a bit).
- Stay completely conversational.`;

    if (ai) {
      try {
        // Compile history for Gemini (user and model role)
        const contentsList: any[] = [];
        
        if (history && history.length > 0) {
          // Take last 8 messages to stay within prompt efficiency
          const recentHistory = history.slice(-8);
          recentHistory.forEach((h: any) => {
            const role = h.sender === "ai" || h.sender === "model" ? "model" : "user";
            contentsList.push({
              role: role,
              parts: [{ text: h.text }],
            });
          });
        }
        
        // Add current user message
        contentsList.push({
          role: "user",
          parts: [{ text: message }],
        });

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: contentsList,
          config: {
            systemInstruction: systemInstruction,
            temperature: 0.8,
          },
        });

        const aiResponse = response.text || "I'm right here with you, yaar. Let's tackle this step by step.";
        
        if (containsCrisis(aiResponse)) {
          return res.json(CRISIS_RESPONSE);
        }

        return res.json({ text: aiResponse });
      } catch (geminiErr) {
        console.error("Gemini Chat call failed, using fallback:", geminiErr);
      }
    }

    // Creative, contextual fallback responses
    let answer = "Suno, I am here for you. Preparing for " + (examType || "this high-pressure exam") + " is a tough journey, and holding these emotions inside makes it heavier. Fikar mat karo, let's talk about what is stressing you.";
    
    const lowerMsg = message.toLowerCase();
    if (lowerMsg.includes("anxious") || lowerMsg.includes("scared") || lowerMsg.includes("fear")) {
      answer = `Aree, breathing too fast? It is totally natural to feel scared about ${examType || "results"}. Take a 4-second breath with me. Remember, your mock test rank does not define your life. Tumse ho sakta hai, bas ek ek kadam chalo! Let's do a fast breathing exercise from the toolkit now.`;
    } else if (lowerMsg.includes("study") || lowerMsg.includes("syllabus") || lowerMsg.includes("backlog")) {
      answer = `Ah, the dreaded backlog anxiety! We've all been there. Trying to swallow whole books in one week is impossible. Try breaking it down into 2 Pomodoro chunks today. Small targets build big confidence. Bahut accha kar rahe ho, just keep moving.`;
    } else if (lowerMsg.includes("parent") || lowerMsg.includes("dad") || lowerMsg.includes("mom") || lowerMsg.includes("pressure")) {
      answer = `Family pressure feels like carrying the sky. They want the best for your security, but sometimes they forget the heavy mental load you bear daily. Have you had a warm conversation with them? If that's hard, remember, we are taking this companion walk together. You are enough, just as you are.`;
    } else if (lowerMsg.includes("score") || lowerMsg.includes("marks") || lowerMsg.includes("test")) {
      answer = `Mock tests are diagnostics, not final judgements, yaar. They exist to point out gaps, not mock your abilities. Use this mistake as a guidepost. Tomorrow is chemistry and physics again, but tonight, give your mind a quiet rest.`;
    } else if (lowerMsg.includes("motivation") || lowerMsg.includes("give up") || lowerMsg.includes("cannot")) {
      answer = `You have fought so hard to reach this stage, beta. Don't let a minor dip cloud your vision. Remember why you started this. Ek ek kadam, just survive today's small target. I believe in you fully!`;
    }

    return res.json({ text: answer });

  } catch (error) {
    console.error("Error in chat endpoint:", error);
    res.status(500).json({ error: "Failed to fetch response." });
  }
});

// 3. Weekly Insight narrative report
app.post("/api/weekly-insight", async (req, res) => {
  try {
    const { logs, examType } = req.body;

    if (!logs || logs.length === 0) {
      return res.json({
        narrative: "You have just started your tracking journey! Once you complete 3-5 daily check-ins, I will weave a personalized narrative of your emotional and academic trends here.",
      });
    }

    if (ai) {
      try {
        const logsSummary = JSON.stringify(logs.slice(-7));
        const prompt = `Generate a personalized, empathetic wellness report (under 120 words) analyzing this student's past week logs preparing for ${examType || "competitive exams"}:
        
Logs data: ${logsSummary}

Write a nurturing narrative report summarizing:
1. Log frequency (e.g., 'This week you logged X out of 7 days').
2. Emotional patterns detected (e.g., mood dips, sleep vs mood dynamics, or triggers).
3. Encouraging, concrete coaching advice to handle prep pressure (using Hinglish elements like 'Fikar mat karo', 'Ek ek kadam'). No technical jargon. Keep the format friendly.`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
        });

        return res.json({ narrative: response.text || "You are making steady progress! Keep checking in." });
      } catch (e) {
        console.error("Weekly narrative error:", e);
      }
    }

    // Advanced dynamic fallback
    const count = logs.length;
    const avgSleep = (logs.reduce((acc: number, item: any) => acc + Number(item.sleepHours || 6), 0) / count).toFixed(1);
    const avgStudy = (logs.reduce((acc: number, item: any) => acc + Number(item.studyHours || 8), 0) / count).toFixed(1);
    const mockTriggers = logs.filter((l: any) => l.tags?.includes("Mock test result") || l.tags?.includes("Self doubt")).length;

    let insights = `Weekly Narrative: You logged ${count} days recently of your ${examType || "exam"} prep. Your study hours averaged a dedicated ${avgStudy} hours, coupled with ${avgSleep} hours of sleep. `;
    if (Number(avgSleep) < 6) {
      insights += `We see a correlation: days with under 5.5 hours of sleep coincide with heightened anxiety. Prioritize 7 hours of rest, yaar. `;
    } else {
      insights += `Your consistent sleep pattern is supporting your emotional resilience beautifully. `;
    }

    if (mockTriggers > 1) {
      insights += `Mock test anxiety seems to prompt some self-criticism. Remember, mock ranks fluctuate, but your capacity keeps growing. Ek ek kadam chalo, you are doing incredibly well!`;
    } else {
      insights += `Keep up this healthy balance, fikar mat karo! Success is a steady journey.`;
    }

    return res.json({ narrative: insights });

  } catch (err) {
    console.error("Error in weekly-insight:", err);
    res.status(500).json({ error: "Could not fetch insights." });
  }
});

// 4. Affirmation Endpoint
app.post("/api/affirmation", async (req, res) => {
  try {
    const { examType, currentMood, recentWins } = req.body;

    if (ai) {
      try {
        const prompt = `Generate a single personalized high-impact comforting affirmation (sentence under 22 words) for an Indian student.
        Exam: ${examType || "JEE/NEET/UPSC"}
        Mood: ${currentMood || "Anxious"}
        Recent wins: ${recentWins || "studying consistently"}
        
Requirements:
- Emphasize character and effort over score.
- Incorporate a tiny touch of supportive Hinglish (e.g. 'Tumse ho sakta hai', 'Fikar nahi').
- Make it inspiring and completely personalized. No generic quotes.`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
        });

        return res.json({ affirmation: (response.text || "").trim() });
      } catch (err) {
        console.error("Affirmation generator error:", err);
      }
    }

    // Fallbacks
    const affirmations = [
      `You have solved hundreds of hard problems, Arjun. One chapter cannot break you. Tumse ho sakta hai, fikar nahi!`,
      `Your grit in daily revisions matters more than any single mock test score. Ek ek kadam, you are getting closer.`,
      `A calm mind resolves complex equations better. Rest tonight, tomorrow is yours. Bahut accha kar rahe ho!`,
      `IIT, AIIMS, or UPSC is a goal, but your mental peace is the home. Take it easy, buddy. Tumse ho sakta hai.`,
    ];
    const item = affirmations[Math.floor(Math.random() * affirmations.length)];
    return res.json({ affirmation: item });

  } catch (e) {
    res.status(500).json({ error: "Could not generate affirmation." });
  }
});


// Serve Vite or static files
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server running on http://localhost:${PORT}`);
  });
}

startServer();
