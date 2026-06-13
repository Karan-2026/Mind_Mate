export interface UserProfile {
  name: string;
  examType: string;
  examDate: string;
  initialStressLevel: number;
  welcomeMessage?: string;
}

export interface JournalAnalysis {
  emotional_summary: string;
  hidden_triggers: string[];
  burnout_risk: number;
  burnout_label: string;
  coping_suggestion: string;
  affirmation: string;
  recommended_exercise: string;
  crisis?: boolean;
}

export interface MoodLogEntry {
  id: string;
  date: string; // "YYYY-MM-DD"
  emoji: string; // 😔 😟 😐 🙂 😊
  moodLabel: string; // Struggling, Anxious, Okay, Good, Great
  moodScore: number; // 1-5
  energyLevel: number; // 1-10 (How drained do you feel)
  sleepHours: number;
  studyHours: number;
  tags: {
    feeling: string[];
    trigger: string[];
    subject: string[];
  };
  journalText: string;
  aiAnalysis?: JournalAnalysis;
}

export interface ChatMessage {
  id: string;
  sender: "student" | "ai";
  text: string;
  timestamp: string; // "HH:MM AM"
  moodIndicator?: string; // Emoji at time of message
}
