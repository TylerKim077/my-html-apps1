export interface Article {
  index: number;
  isStarred: boolean;
  title: string;
  source: string;
  url: string;
  date: string;
  bullets: string[];
  impact: string;
  analysis: string;
}

export interface TrackingReport {
  id: string;
  timestamp: string;
  date: string;
  status: "success" | "simulated" | "empty" | "error";
  rawText: string;
  articles: Article[];
}

export interface PushSettings {
  enabled: boolean;
  time: string; // e.g. "09:00"
  targetEmail: string;
  keyword: string; // e.g. "안두릴 인더스트리 (Anduril)"
  lastSentAt: string | null;
  channels: {
    mobileAlert: boolean;
    webBrowser: boolean;
    emailReport: boolean;
  };
}
