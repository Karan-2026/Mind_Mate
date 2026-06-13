import { MoodLogEntry, ChatMessage, UserProfile } from "./types";

export function getDemoProfile(): UserProfile {
  // Target exam Jee Advanced: 47 days from 2026-06-13 is July 30, 2026
  return {
    name: "Arjun",
    examType: "JEE Advanced",
    examDate: "2026-07-30",
    initialStressLevel: 7,
    welcomeMessage: "Aree Arjun, swagat hai! I know JEE Advanced preparation feels like scaling Mount Everest, but remember—you are a warrior, and every single day brings you closer. Fikar mat karo, I'm right here in your corner. Let's do this, ek ek kadam!"
  };
}

export function getDemoHistory(): ChatMessage[] {
  return [
    {
      id: "m1",
      sender: "student",
      text: "Didi, chemistry mechanics and thermodynamics syllabus is so vast. I scored really low in last week's mock test and I feel like I'm letting everyone down. My friend got under 500 rank and I feel invisible.",
      timestamp: "09:30 PM",
      moodIndicator: "😔"
    },
    {
      id: "m2",
      sender: "ai",
      text: "Aree Arjun, suno. First, take a deep breath. IIT seats are scarce, yes, but they do not measure your heart, your brilliance, or your future. Your friend's path is theirs; your race is with your yesterday. Thermodynamics equation struggles are part of the process, not a final stamp. You spent hours studying today, which is a massive victory in itself. Tumse ho sakta hai, fikar nahi. Why don't we try a small breathing break, then pick up just one small topic? I am right here with you.",
      timestamp: "09:31 PM"
    },
    {
      id: "m3",
      sender: "student",
      text: "Thanks, that actually makes me feel lighter. My father worked hard for Kota coaching fees, so the fear of failing keeps me awake.",
      timestamp: "09:33 PM",
      moodIndicator: "😐"
    },
    {
      id: "m4",
      sender: "ai",
      text: "Your father's hard work is proof of how much he believes in your potential, Arjun. But he wants a happy, healthy son first, not just an IIT roll number. When pressure keeps you awake, it steals your concentration. Sleep is your superpower for JEE! Tonight, close the coaching sheets by 11:00 PM. Let's clear the mind. Bahut accha kar rahe ho, trust yourself.",
      timestamp: "09:34 PM"
    }
  ];
}

export function generateDemoLogs(): MoodLogEntry[] {
  const currentDate = new Date("2026-06-13");
  const logs: MoodLogEntry[] = [];

  const emojiList = ["😔", "😟", "😐", "🙂", "😊"];
  const moodLabels = ["Struggling", "Anxious", "Okay", "Good", "Great"];

  const contentTemplates = [
    {
      daysAgo: 14,
      emoji: "😊",
      moodScore: 5,
      energyLevel: 3,
      sleepHours: 7.5,
      studyHours: 9.0,
      feeling: ["Focused", "Motivated"],
      trigger: [],
      subject: ["Physics"],
      journalText: "Started thermodynamics revision today. Solved 30 advanced level problems on system and surroundings. Met my targets today! Feeling confident about mechanics too.",
      analysis: {
        emotional_summary: "Arjun is displaying excellent drive and starting thermodynamics revision with steady focus. Study sleep balances perfectly.",
        hidden_triggers: ["None detected"],
        burnout_risk: 2,
        burnout_label: "Low — steady pace",
        coping_suggestion: "Keep this stable balance. Allocate 30 minutes for light walk after study.",
        affirmation: "My daily efforts are placing me exactly where I need to be.",
        recommended_exercise: "box_breathing"
      }
    },
    {
      daysAgo: 13,
      emoji: "🙂",
      moodScore: 4,
      energyLevel: 4,
      sleepHours: 7.0,
      studyHours: 10.0,
      feeling: ["Focused", "Hopeful"],
      trigger: [],
      subject: ["Maths"],
      journalText: "Solved 25 Advanced mock problems in permutation and combination. Trigonometry backlog is slowly clearing up. Feels great to sit for 4 hours constant.",
      analysis: {
        emotional_summary: "Calculative focus is high. Cleared complex mathematical permutations without feeling stuck.",
        hidden_triggers: ["Subconscious syllabus pressure"],
        burnout_risk: 3,
        burnout_label: "Low — looking good",
        coping_suggestion: "Divide long 4-hour sessions into Pomodoro blocks to save eye strain.",
        affirmation: "Complex formulas can be mastered step by step.",
        recommended_exercise: "gratitude"
      }
    },
    {
      daysAgo: 12,
      emoji: "😐",
      moodScore: 3,
      energyLevel: 5,
      sleepHours: 6.5,
      studyHours: 11.0,
      feeling: ["Focused", "Exhausted"],
      trigger: ["Coaching class"],
      subject: ["Chemistry", "Maths"],
      journalText: "Kinetics chemistry chemical equilibrium formula is complex. Exhausted from 6 hours of straight coaching lectures, but still solved homework sheets.",
      analysis: {
        emotional_summary: "Physical exhaustion is creeping in from extended lectures, but focus remains persistent. Chemical formula strain is present.",
        hidden_triggers: ["Syllabus load", "Fatigue accumulation"],
        burnout_risk: 4,
        burnout_label: "Moderate — steady pace",
        coping_suggestion: "Give yourself 10 min break every hour to stretch.",
        affirmation: "I can study deeply and rest fully without guilt.",
        recommended_exercise: "box_breathing"
      }
    },
    {
      daysAgo: 11,
      emoji: "🙂",
      moodScore: 4,
      energyLevel: 4,
      sleepHours: 7.0,
      studyHours: 10.0,
      feeling: ["Hopeful", "Motivated"],
      trigger: [],
      subject: ["Chemistry"],
      journalText: "Mentoring class helped clear chemical kinetics doubts. Solved formulas with direct support. Feeling much better and back on track.",
      analysis: {
        emotional_summary: "Arjun feels motivated after doubt clearance. Positive reinforcement from mentor reduced anxiety.",
        hidden_triggers: ["Dependency on quick verification"],
        burnout_risk: 3,
        burnout_label: "Low — steady pace",
        coping_suggestion: "Keep building confidence on self-resolution of chemistry kinetics.",
        affirmation: "I am fully capable of cracking difficult questions on my own.",
        recommended_exercise: "gratitude"
      }
    },
    {
      daysAgo: 10,
      emoji: "😐",
      moodScore: 3,
      energyLevel: 6,
      sleepHours: 6.0,
      studyHours: 11.5,
      feeling: ["Lonely", "Exhausted"],
      trigger: ["Peer comparison"],
      subject: ["Chemistry"],
      journalText: "Coaching organic chemical mock test details were discussed. Peer results are incredibly high, Sharmaji's son got near full marks in Chemistry. Feels lonely.",
      analysis: {
        emotional_summary: "Social comparison is starting to cloud self-esteem. Feeling isolated inside competitive hostel circles.",
        hidden_triggers: ["Peer comparison culture", "Fear of falling behind"],
        burnout_risk: 5,
        burnout_label: "Moderate — balance focus",
        coping_suggestion: "Turn off social updates about friends' scores. Focus on your workbook.",
        affirmation: "My growth card is separate and unique. I compare myself only to my previous self.",
        recommended_exercise: "grounding_54321"
      }
    },
    {
      daysAgo: 9,
      emoji: "😐",
      moodScore: 3,
      energyLevel: 6.5,
      sleepHours: 5.8,
      studyHours: 12.0,
      feeling: ["Anxious"],
      trigger: ["Syllabus pending"],
      subject: ["Physics"],
      journalText: "JEE Advanced mock test is scheduled for tomorrow. Backlogs in rotational mechanics make me very anxious. Studying late tonight to complete syllabus.",
      analysis: {
        emotional_summary: "Anxiety is mounting due to tomorrow's test. Rotational mechanics backlog causing high tension. Sleep hours are starting to drop.",
        hidden_triggers: ["Syllabus load", "Sleep deprivation pattern"],
        burnout_risk: 6,
        burnout_label: "Moderate-High",
        coping_suggestion: "Late-night cramming damages exam presence. Get 6+ hours of sleep before the test.",
        affirmation: "I have prepared widely. I will attempt tomorrow's questions with calm composure.",
        recommended_exercise: "breath_478"
      }
    },
    {
      daysAgo: 8,
      emoji: "😟",
      moodScore: 2,
      energyLevel: 8,
      sleepHours: 5.0,
      studyHours: 13.0,
      feeling: ["Anxious", "Burnt out"],
      trigger: ["Mock test result", "Syllabus pending"],
      subject: ["Chemistry", "Physics"],
      journalText: "Rotational mechanics section was brutal. Solved barely 5 problems correctly. Chemistry was also extremely hard. Worn out and slept too late last night.",
      analysis: {
        emotional_summary: "Post-test disappointment is heavy. Harsh self-evaluations are draining his emotional energy.",
        hidden_triggers: ["Exam grade attachment", "Exhaustion backlog"],
        burnout_risk: 7,
        burnout_label: "High — rest today",
        coping_suggestion: "Close the books for the evening. Take a long warm shower or listen to music.",
        affirmation: "One mock test is just a checklist of errors, not a metric of my capability.",
        recommended_exercise: "grounding_54321"
      }
    },
    {
      daysAgo: 7,
      emoji: "😔",
      moodScore: 1,
      energyLevel: 9,
      sleepHours: 4.5,
      studyHours: 14.0,
      feeling: ["Overwhelmed", "Burnt out", "Lonely"],
      trigger: ["Mock test result", "Parent pressure", "Peer comparison"],
      subject: ["Physics"],
      journalText: "Scores came out. Rank dropped to bottom 20%. Sachin scored top 5, he easily got into IIT level. Parents spent so much money in Kota and here I am failing. I feel absolutely overwhelmed, like I can't do this anymore. Exhausted.",
      analysis: {
        emotional_summary: "Severe pressure and guilt about coaching fees combined with heavy peer-comparison. Burnout risk is critically high.",
        hidden_triggers: ["Financial guilt", "IIT obsession", "Complete burnout"],
        burnout_risk: 9,
        burnout_label: "Critical — PLEASE REST NOW",
        coping_suggestion: "Stop studying for 24 hours. Your parents love you, not just an IIT card. Connect with a school counselor or friend.",
        affirmation: "My life is worth infinitely more than any entrance rank.",
        recommended_exercise: "grounding_54321"
      }
    },
    {
      daysAgo: 6,
      emoji: "😔",
      moodScore: 1,
      energyLevel: 9,
      sleepHours: 5.0,
      studyHours: 12.0,
      feeling: ["Exhausted", "Anxious", "Confused"],
      trigger: ["Parent pressure", "Self doubt"],
      subject: ["Physics"],
      journalText: "Rotational mechanics formulas are a blur. Parents called and asked are you preparing mock tests. Lied that I got good ranks. Guilt is killing me.",
      analysis: {
        emotional_summary: "Guilt about lying to parental phone calls causing severe mental lock. Stress has frozen academic retention.",
        hidden_triggers: ["Parent communication gap", "Impostor syndrome"],
        burnout_risk: 8,
        burnout_label: "High — please rest today",
        coping_suggestion: "Tell them truth about fatigue. Or write down your feelings without filtering.",
        affirmation: "Speaking my truth lightens my shoulders. I am worthy of patience and care.",
        recommended_exercise: "breath_478"
      }
    },
    {
      daysAgo: 5,
      emoji: "😟",
      moodScore: 2,
      energyLevel: 8,
      sleepHours: 6.0,
      studyHours: 10.0,
      feeling: ["Confused", "Exhausted"],
      trigger: ["Self doubt"],
      subject: ["Chemistry"],
      journalText: "Spoke with my senior bhaiya. He was so supportive, told me mock test swings are normal for JEE. Told me about his own backlog in organic chemistry. Feeling slightly less isolated today.",
      analysis: {
        emotional_summary: "Slight emotional relief after senior contact. Re-establishing safety and understanding that swings are common.",
        hidden_triggers: ["Fear of isolation"],
        burnout_risk: 7,
        burnout_label: "High — rest and adjust",
        coping_suggestion: "Normalize talking to seniors who went through this. It is a shared pressure.",
        affirmation: "I am not alone in this journey. Thousands have cleared this path starting from zero.",
        recommended_exercise: "gratitude"
      }
    },
    {
      daysAgo: 4,
      emoji: "😐",
      moodScore: 3,
      energyLevel: 7,
      sleepHours: 6.5,
      studyHours: 11.0,
      feeling: ["Focused", "Hopeful"],
      trigger: ["Self doubt"],
      subject: ["Physics"],
      journalText: "Restarted solving basic rotational mechanical laws. No advanced pressure, just standard formulas. Feeling much better when handling basic mechanics.",
      analysis: {
        emotional_summary: "Arjun is taking a healthy step of starting with basics. Confidence is reviving gradually.",
        hidden_triggers: ["Core conceptual gaps"],
        burnout_risk: 6,
        burnout_label: "Moderate-High",
        coping_suggestion: "Stay on core formula templates for 2 days. Don't rush into full complex mocks.",
        affirmation: "I master the big concepts by perfecting the tiny blocks first.",
        recommended_exercise: "box_breathing"
      }
    },
    {
      daysAgo: 3,
      emoji: "😐",
      moodScore: 3,
      energyLevel: 6,
      sleepHours: 6.8,
      studyHours: 9.5,
      feeling: ["Focused", "Hopeful"],
      trigger: ["Coaching class"],
      subject: ["Chemistry"],
      journalText: "Sleep was sound today. Decided to focus only on my own table. Let Sachin discuss his ranks, I won't ask anymore. Solved physical chemistry questions successfully.",
      analysis: {
        emotional_summary: "Walled off external noise and Sachin's rankings. Major positive boundary setting. Normalizing sleep to 6.8 hours.",
        hidden_triggers: ["Social comparisons and notifications"],
        burnout_risk: 5,
        burnout_label: "Moderate — steady pace",
        coping_suggestion: "Perfect! Guard this boundary fiercely. Your focus belongs to you.",
        affirmation: "I run my race on my own terms. My focus is my shield.",
        recommended_exercise: "gratitude"
      }
    },
    {
      daysAgo: 2,
      emoji: "🙂",
      moodScore: 4,
      energyLevel: 5,
      sleepHours: 7.0,
      studyHours: 10.0,
      feeling: ["Focused", "Motivated", "Hopeful"],
      trigger: [],
      subject: ["Physics", "Maths"],
      journalText: "Good study flows. Solved 15 JEE Advanced Physics pyqs correctly on my own. Prayed for 5 minutes. Realized I solved tougher problems before in winter.",
      analysis: {
        emotional_summary: "Great emotional recovery! Strong belief is returning. Finding solid grounding in past academic successes.",
        hidden_triggers: ["Performance attachment"],
        burnout_risk: 4,
        burnout_label: "Moderate — steady pace",
        coping_suggestion: "Acknowledge this beautiful recovery. Write down the 15 successfully solved problems in your win-journal.",
        affirmation: "I have solved tough formulas before, and I can master them again. I am resilient.",
        recommended_exercise: "gratitude"
      }
    },
    {
      daysAgo: 1,
      emoji: "🙂",
      moodScore: 4,
      energyLevel: 5,
      sleepHours: 7.2,
      studyHours: 10.5,
      feeling: ["Confident", "Focused"],
      trigger: [],
      subject: ["Chemistry"],
      journalText: "Yesterday revised physical chemistry formulas. Backlogs are decreasing! Slept comfortably around midnight. Confident about upcoming topics.",
      analysis: {
        emotional_summary: "Maintaining a peaceful, focused streak. High confidence with backlog resolution. Sleeping comfortably over 7 hours.",
        hidden_triggers: ["Subconscious pre-exam test tension"],
        burnout_risk: 3,
        burnout_label: "Low — steady pace",
        coping_suggestion: "Keep this stable sleeping and study balance going into the test weeks.",
        affirmation: "My peace of mind and effort-quality are working hand-in-hand.",
        recommended_exercise: "box_breathing"
      }
    }
  ];

  contentTemplates.forEach((template) => {
    const logDate = new Date();
    logDate.setDate(currentDate.getDate() - template.daysAgo);
    
    // Formatting date as YYYY-MM-DD
    const yyyy = logDate.getFullYear();
    const mm = String(logDate.getMonth() + 1).padStart(2, "0");
    const dd = String(logDate.getDate()).padStart(2, "0");
    const dateStr = `${yyyy}-${mm}-${dd}`;

    logs.push({
      id: `log-${template.daysAgo}`,
      date: dateStr,
      emoji: template.emoji,
      moodLabel: moodLabels[template.moodScore - 1],
      moodScore: template.moodScore,
      energyLevel: template.energyLevel,
      sleepHours: template.sleepHours,
      studyHours: template.studyHours,
      tags: {
        feeling: template.feeling,
        trigger: template.trigger,
        subject: template.subject
      },
      journalText: template.journalText,
      aiAnalysis: template.analysis as any
    });
  });

  return logs;
}
