import React, { useState, useEffect } from "react";
import { 
  Bell, 
  Search, 
  Share2, 
  ExternalLink, 
  Clock, 
  Settings, 
  Layers, 
  History, 
  Sparkles, 
  Copy, 
  Check, 
  CheckCircle2, 
  AlertTriangle, 
  ChevronDown, 
  ChevronUp, 
  RefreshCw, 
  Sliders, 
  ShieldAlert, 
  Trash2,
  Bookmark,
  Smartphone,
  Eye,
  Info,
  Compass
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Article, TrackingReport, PushSettings } from "./types";

export default function App() {
  // State definitions
  const [reports, setReports] = useState<TrackingReport[]>([]);
  const [selectedReportId, setSelectedReportId] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<number>(0);
  const [errorMess, setErrorMess] = useState<string | null>(null);
  const [warningMess, setWarningMess] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState<boolean>(false);
  const [viewTab, setViewTab] = useState<"ui" | "text">("ui");
  const [expandedArticles, setExpandedArticles] = useState<{ [key: number]: boolean }>({});
  
  // Settings State - persisting to LocalStorage
  const [pushSettings, setPushSettings] = useState<PushSettings>(() => {
    const saved = localStorage.getItem("anduril_push_settings");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return {
      enabled: true,
      time: "09:00",
      targetEmail: "deisler07@gmail.com",
      keyword: "안두릴 인더스트리 (Anduril Industries)",
      lastSentAt: "2026-05-30 오전 09:00",
      channels: {
        mobileAlert: true,
        webBrowser: true,
        emailReport: true,
      }
    };
  });

  const [testNotification, setTestNotification] = useState<string | null>(null);
  const [timeStr, setTimeStr] = useState<string>("");

  // Save settings helper
  useEffect(() => {
    localStorage.setItem("anduril_push_settings", JSON.stringify(pushSettings));
  }, [pushSettings]);

  // Real-time Clock logic for KST/UTC Tracker
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const kstTime = new Intl.DateTimeFormat("ko-KR", {
        timeZone: "Asia/Seoul",
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      }).format(now);
      setTimeStr(`${kstTime} (KST)`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // On mount: Fetch historical reports
  useEffect(() => {
    fetchReports();
    
    // Auto-request notification permissions
    if (typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "default") {
        Notification.requestPermission();
      }
    }
  }, []);

  const fetchReports = async () => {
    try {
      const res = await fetch("/api/reports");
      if (res.ok) {
        const data = await res.json();
        setReports(data);
        if (data.length > 0) {
          setSelectedReportId(data[0].id);
        }
      }
    } catch (err) {
      console.error("Failed to load history reports:", err);
    }
  };

  // Simulating multi-step loader during military search crawl
  const steps = [
    "구글 서칭 채널 1 가동: 안두릴 공공 조달 및 조약 데이터 계약 정보 수집 중...",
    "구글 서칭 채널 2 가동: 다기능 무인체계 Ghost Shark, Roadrunner 제품군 개발 동향 식별 중...",
    "구글 서칭 채널 3 가동: 호주 방위군(ADF) 및 격전 공조국 국제 협력 데이터 스캔 중...",
    "구글 서칭 채널 4 가동: 시리즈 투자 밸류에이션 및 방산 시장 혁신 성과 수집 완료...",
    "제미나이 3.5 모델 병합: 중복 기사 필터링, 정밀 시계열 검정 및 한글 번역 핵심 분석 추출 중..."
  ];

  const handleTrackNews = async () => {
    setLoading(true);
    setLoadingStep(0);
    setErrorMess(null);
    setWarningMess(null);

    // Multi-staged text loader animation interval
    const stepInterval = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev < steps.length - 1) {
          return prev + 1;
        } else {
          clearInterval(stepInterval);
          return prev;
        }
      });
    }, 1800);

    try {
      const res = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      
      clearInterval(stepInterval);

      if (!res.ok) {
        let serverError = "";
        try {
          const errData = await res.json();
          serverError = errData.error || errData.message;
        } catch (e) {
          // fallback if not json
        }
        throw new Error(serverError || "안두릴 뉴스 서칭 중 실시간 타임아웃 또는 연동 에러가 발생했습니다.");
      }

      const result = await res.json();
      if (result.status === "success") {
        await fetchReports();
        setSelectedReportId(result.report.id);
        
        if (result.warning) {
          setWarningMess(result.warning);
        }
        
        // Push Simulator Alert
        triggerPushAlert(result.report);
      } else {
        throw new Error("서버 결함으로 정상적인 보고서를 얻을 수 없었습니다.");
      }
    } catch (err: any) {
      setErrorMess(err.message || "방산 수집 채널 가동에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const triggerPushAlert = (report: TrackingReport) => {
    const isSim = report.status === "simulated";
    const title = isSim ? "[시뮬레이션] 안두릴 최신 속보 도착" : "★ 안두릴 실시간 방산 분석 완료";
    const body = report.articles.length > 0 
      ? `안두릴 신규 뉴스 ${report.articles.length}건이 정밀 수집되었습니다.`
      : "오늘의 안두릴 신규 특이 동향이 미수집 단계입니다.";

    // 1. Browser Native Alert
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
      new Notification(title, { body: body, icon: "/favicon.ico" });
    }

    // 2. In-App Toast notification for visual impact
    setTestNotification(`${title}: ${body}`);
    setTimeout(() => setTestNotification(null), 5000);

    // Update settings last sent time
    setPushSettings(prev => ({
      ...prev,
      lastSentAt: new Date().toLocaleDateString("ko-KR", {
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      })
    }));
  };

  const handleDeleteReport = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("정말 이 보고서 아카이브를 영구 삭제하시겠습니까?")) return;
    try {
      const res = await fetch(`/api/reports/${id}`, { method: "DELETE" });
      if (res.ok) {
        const updated = reports.filter(r => r.id !== id);
        setReports(updated);
        if (selectedReportId === id) {
          setSelectedReportId(updated.length > 0 ? updated[0].id : "");
        }
      }
    } catch (err) {
      console.error("Report deletion failed:", err);
    }
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleCopySingleText = (article: Article, index: number) => {
    const textBlock = `◆${article.index}. ${article.isStarred ? "[★] " : ""}[${article.title}]
- 출처: ${article.source}
- URL: ${article.url}
- 날짜: ${article.date}
- 핵심 요점:
${article.bullets.map(b => `  - ${b}`).join("\n")}
- 안두릴 영향: ${article.impact}
- 추가 분석: ${article.analysis}`;

    navigator.clipboard.writeText(textBlock);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Helper to toggle detail view
  const toggleArticle = (index: number) => {
    setExpandedArticles(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  // Active Report computed
  const activeReport = reports.find(r => r.id === selectedReportId);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased flex flex-col md:flex-row">
      
      {/* LEFT PANEL: CONFIGURATION, TIME, AND LAUNCH CONTROLS */}
      <div className="w-full md:w-80 lg:w-96 bg-slate-900 border-b md:border-b-0 md:border-r border-slate-800 p-6 flex flex-col justify-between shrink-0">
        <div className="space-y-6">
          {/* Brand/logo with pulse */}
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="absolute -inset-1 bg-amber-500 rounded-full blur-sm opacity-40 animate-pulse"></div>
              <div className="relative w-10 h-10 bg-slate-950 border border-amber-500 rounded-full flex items-center justify-center">
                <Compass className="w-5 h-5 text-amber-500" />
              </div>
            </div>
            <div>
              <h1 className="text-lg font-display font-bold tracking-wider text-slate-100">
                ANDURIL TRACKER
              </h1>
              <p className="text-xs text-amber-500 font-mono tracking-widest uppercase">
                Tactical Intelligence Node
              </p>
            </div>
          </div>

          {/* Time Sync Engine */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col space-y-1">
            <span className="text-[10px] text-slate-400 font-mono uppercase tracking-widest flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-500" /> System Time Sync
            </span>
            <span className="text-sm text-slate-200 font-mono font-medium">KST: {timeStr || "동기화 중..."}</span>
            <span className="text-[10px] text-slate-500">Target Keyword: <span className="text-amber-500/90">Anduril Industries</span></span>
          </div>

          {/* Manual Run Section */}
          <div className="space-y-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest px-1">
              실시간 뉴스 정보 통합 온디맨드
            </p>
            
            <button
              id="btn_live_track"
              onClick={handleTrackNews}
              disabled={loading}
              className={`w-full py-4 px-5 rounded-xl font-display font-medium text-sm flex items-center justify-center space-x-2 transition-all shadow-lg active:scale-98 ${
                loading 
                ? "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50" 
                : "bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-slate-950 shadow-amber-900/10 cursor-pointer"
              }`}
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin text-slate-400" />
              ) : (
                <Search className="w-4 h-4 text-slate-950" />
              )}
              <span className={loading ? "text-slate-400" : "text-slate-950 font-semibold"}>
                {loading ? "정보 채널 수집 가동 중..." : "실시간 뉴스 트래킹 실행"}
              </span>
            </button>

            {loading && (
              <motion.div 
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-950 border border-dashed border-amber-500/20 rounded-xl p-4 flex gap-2.5 items-start mt-2"
              >
                <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-ping mt-1.5 shrink-0"></div>
                <div className="flex-1 space-y-1">
                  <p className="text-xs text-amber-500 font-mono leading-relaxed font-semibold">CRAWL_STATUS: RUNNING</p>
                  <p className="text-[11px] text-slate-400 font-sans leading-relaxed">{steps[loadingStep]}</p>
                </div>
              </motion.div>
            )}
          </div>

          {/* Push Configurations */}
          <div className="border-t border-slate-800 pt-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block px-1">
                일일 자동 푸시 위젯
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] uppercase tracking-widest font-mono font-bold ${pushSettings.enabled ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/60' : 'bg-slate-800 text-slate-500'}`}>
                {pushSettings.enabled ? "ACTIVE" : "OFF"}
              </span>
            </div>

            <div className="space-y-3 bg-slate-950 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <label className="text-xs text-slate-300 font-medium">자동 수집 예약 활성화</label>
                <button
                  id="toggle_push_enabled"
                  onClick={() => setPushSettings(prev => ({ ...prev, enabled: !prev.enabled }))}
                  className={`w-10 h-6 rounded-full transition-colors relative ${pushSettings.enabled ? "bg-amber-500" : "bg-slate-800"}`}
                >
                  <span className={`absolute top-1 left-1 w-4 h-4 bg-slate-950 rounded-full transition-transform ${pushSettings.enabled ? "transform translate-x-4" : ""}`} />
                </button>
              </div>

              {/* Push Time Selection */}
              <div className="flex items-center justify-between space-x-2">
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> 매일 푸시 시간
                </span>
                <input
                  id="input_push_time"
                  type="time"
                  value={pushSettings.time}
                  onChange={(e) => setPushSettings(prev => ({ ...prev, time: e.target.value }))}
                  className="bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200 font-mono focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              {/* Target email */}
              <div className="space-y-1.5">
                <span className="text-xs text-slate-400 block">메일 전송 대상 (Email)</span>
                <input
                  id="input_push_email"
                  type="email"
                  placeholder="name@domain.com"
                  value={pushSettings.targetEmail}
                  onChange={(e) => setPushSettings(prev => ({ ...prev, targetEmail: e.target.value }))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 font-sans focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              {/* Alert Channels checkboxes */}
              <div className="space-y-2 border-t border-slate-900 pt-2 pb-1">
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">알림 채널 패널</span>
                
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pushSettings.channels.mobileAlert}
                    onChange={(e) => setPushSettings(prev => ({
                      ...prev,
                      channels: { ...prev.channels, mobileAlert: e.target.checked }
                    }))}
                    className="rounded border-slate-800 bg-slate-900 text-amber-500 focus:ring-0 focus:ring-offset-0"
                  />
                  <span className="text-[11px] text-slate-300">iPhone 모바일 푸시 알람 (사파리)</span>
                </label>

                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pushSettings.channels.emailReport}
                    onChange={(e) => setPushSettings(prev => ({
                      ...prev,
                      channels: { ...prev.channels, emailReport: e.target.checked }
                    }))}
                    className="rounded border-slate-800 bg-slate-900 text-amber-500 focus:ring-0 focus:ring-offset-0"
                  />
                  <span className="text-[11px] text-slate-300">이메일 분석 연동 발송</span>
                </label>
              </div>

              {pushSettings.lastSentAt && (
                <div className="text-[10px] text-slate-500 font-mono text-right mt-1">
                  Last push: {pushSettings.lastSentAt}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Brand signature and installation tips */}
        <div className="mt-8 border-t border-slate-800 pt-5 space-y-3.5">
          <div className="flex gap-2.5 items-start bg-slate-950/60 rounded-xl p-3 border border-slate-900">
            <Smartphone className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div className="text-[11px] text-slate-400 leading-relaxed font-sans">
              <span className="text-slate-200 font-semibold block">iOS 사파리 사용 꿀팁</span>
              공유 버튼 탭에서 <strong>&apos;홈 화면에 추가&apos;</strong>를 진행하시면, 데스크톱 급 앱 인터페이스 단독 구동과 푸시 알림 수신이 활성화됩니다.
            </div>
          </div>
          
          <div className="text-[11px] text-slate-600 font-mono text-center">
            Security Clearance: LEVEL 4 CLASS<br />
            Powered by Gemini 3.5-flash Grounding
          </div>
        </div>
      </div>

      {/* RIGHT PANEL: MAIN ANALYTICS HUB AND HISTORIC TIMELINE */}
      <div className="flex-1 overflow-y-auto px-6 py-6 md:py-8 lg:px-10 max-w-7xl mx-auto w-full flex flex-col space-y-6">
        
        {/* TOP STATUS ROW */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase tracking-widest">
                Active Node
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs text-slate-400 font-mono">CHANNEL_UPTIME_OK</span>
            </div>
            <h2 className="text-2xl font-display font-semibold text-slate-100 tracking-tight mt-1">
              안두릴 인더스트리 인텔리전스 센터
            </h2>
          </div>

          {/* Tab switches */}
          <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 shrink-0 select-none self-start sm:self-center">
            <button
              onClick={() => setViewTab("ui")}
              className={`px-4 py-2 rounded-lg text-xs font-sans font-medium flex items-center space-x-2 transition-all cursor-pointer ${
                viewTab === "ui" 
                  ? "bg-slate-800 text-slate-100 shadow-sm border border-slate-700/50" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>정밀 분석 브리핑 카드</span>
            </button>
            <button
              onClick={() => setViewTab("text")}
              className={`px-4 py-2 rounded-lg text-xs font-sans font-medium flex items-center space-x-2 transition-all cursor-pointer ${
                viewTab === "text" 
                  ? "bg-slate-800 text-slate-100 shadow-sm border border-slate-700/50" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Copy className="w-3.5 h-3.5" />
              <span>원문 복사용 텍스트 리포트</span>
            </button>
          </div>
        </div>

        {/* Global Floating Toast Alert */}
        <AnimatePresence>
          {testNotification && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="bg-slate-900 border-l-4 border-amber-500 text-slate-200 px-4 py-3 rounded-xl shadow-2xl flex items-center justify-between"
            >
              <div className="flex items-center space-x-3">
                <Bell className="w-4 h-4 text-amber-500 animate-bounce" />
                <span className="text-xs font-sans">{testNotification}</span>
              </div>
              <button 
                onClick={() => setTestNotification(null)}
                className="text-slate-500 hover:text-slate-300 text-xs font-bold pl-3"
              >
                닫기
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {errorMess && (
          <div className="bg-rose-950/40 border border-rose-900 text-rose-200 p-4 rounded-xl flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="text-xs font-bold uppercase tracking-wider block font-mono text-rose-400">MISSION_ERROR_CRITICAL</span>
              <p className="text-xs leading-relaxed mt-0.5">{errorMess}</p>
            </div>
          </div>
        )}

        {warningMess && (
          <div className="bg-amber-950/40 border border-amber-900/60 text-amber-200 p-4 rounded-xl flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="text-xs font-bold uppercase tracking-wider block font-mono text-amber-400">SYSTEM_WARNING_RECOVERY</span>
              <p className="text-xs leading-relaxed mt-0.5">{warningMess}</p>
            </div>
          </div>
        )}

        {/* ARCHIVE HISTORY TIMELINE SHIFT CAROUSEL */}
        {reports.length > 0 && (
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1 flex items-center gap-1.5 font-mono">
              <History className="w-3.5 h-3.5 text-slate-500" /> Intelligence Archive Shelf ({reports.length} Reports Saved)
            </span>
            <div className="flex space-x-2.5 overflow-x-auto pb-2 scrollbar-thin scroll-smooth">
              {reports.map((r) => {
                const isSelected = r.id === selectedReportId;
                const isSim = r.status === "simulated";
                const totalStarred = r.articles.filter(a => a.isStarred).length;
                
                return (
                  <div
                    key={r.id}
                    onClick={() => setSelectedReportId(r.id)}
                    className={`flex-none w-48 text-left rounded-xl p-3 transition-all relative border cursor-pointer select-none ${
                      isSelected 
                        ? "bg-slate-900 border-amber-500/60 shadow-lg shadow-amber-950/20" 
                        : "bg-slate-900/40 border-slate-800 hover:bg-slate-900 hover:border-slate-700/60"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span>{r.date}</span>
                      {isSim && (
                        <span className="bg-amber-950 text-amber-400 border border-amber-900 px-1 rounded scale-90">SIM</span>
                      )}
                    </div>
                    <div className="text-xs font-sans font-semibold text-slate-100 truncate mt-1.5 flex items-center gap-1">
                      {totalStarred > 0 && <span className="text-amber-500">★{totalStarred}</span>}
                      <span>{r.articles.length > 0 ? `기사 ${r.articles.length}건 수집` : "수집 기사 없음"}</span>
                    </div>
                    
                    {/* Tiny delete icon */}
                    <button
                      title="보고서 기록 삭제"
                      onClick={(e) => handleDeleteReport(r.id, e)}
                      className="absolute bottom-2.5 right-2.5 opacity-0 hover:opacity-100 focus:opacity-100 hover:text-rose-400 text-slate-500 transition-opacity p-1 rounded"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                    
                    <div className="text-[10px] text-slate-500 mt-2 font-mono truncate">ID: {r.id.substring(0, 10)}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* CORE REPORT DISPLAY SCREEN */}
        <AnimatePresence mode="wait">
          {!activeReport ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-slate-900/35 border border-dashed border-slate-800 rounded-3xl p-16 flex flex-col items-center justify-center text-center space-y-4"
            >
              <div className="w-16 h-16 bg-slate-950 border border-slate-800 rounded-full flex items-center justify-center text-slate-500">
                <Bookmark className="w-6 h-6 text-slate-600 animate-pulse" />
              </div>
              <div className="max-w-md space-y-2">
                <p className="text-slate-200 font-display font-medium text-base">보고서 장부가 완전히 비어있습니다</p>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  측면의 <strong>&apos;실시간 뉴스 트래킹 실행&apos;</strong> 버튼을 통해 구글 서치 그라운딩 AI를 연동하거나 첫 수집 장부를 생성하십시오.
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={activeReport.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-5"
            >
              
              {/* REPORT CARD HEADER DETAILS banner */}
              <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-5 md:p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
                <div className="absolute right-0 top-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div>
                <div className="space-y-1.5 z-10">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-medium text-amber-500 tracking-wider">HARVEST_REPORT</span>
                    <span className="text-slate-600 font-mono">|</span>
                    <span className="text-xs text-slate-400 font-sans">{new Date(activeReport.timestamp).toLocaleString("ko-KR")} 수집 인쇄됨</span>
                  </div>
                  <h3 className="text-xl font-display font-bold text-slate-100 flex items-center gap-2">
                    ◆ {activeReport.date} 안두릴 뉴스 트래킹 브리핑 보고서
                  </h3>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-950 text-slate-300 border border-slate-800">
                      총 수집 기사: {activeReport.articles.length}건
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-950 text-amber-400 border border-amber-900/50">
                      우선 분석: {activeReport.articles.filter(a => a.isStarred).length}건
                    </span>
                    {activeReport.status === "simulated" && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-950 text-amber-400 border border-amber-900/50">
                        SIMULATOR ACTIVE
                      </span>
                    )}
                  </div>
                </div>

                {/* Quick actions for copying complete text report */}
                <div className="flex items-center space-x-2.5 z-10 self-stretch md:self-auto border-t border-slate-800 md:border-t-0 pt-3 md:pt-0">
                  <button
                    onClick={() => handleCopyText(activeReport.rawText)}
                    className="flex-1 md:flex-initial bg-slate-950 hover:bg-slate-850 text-slate-200 border border-slate-800 rounded-xl px-4 py-2.5 text-xs font-sans font-medium hover:text-slate-150 flex items-center justify-center space-x-2 transition-all active:scale-98 cursor-pointer"
                  >
                    {copiedAll ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-amber-500" />
                    )}
                    <span>{copiedAll ? "정체 복사 완료!" : "전체 보고서 텍스트 복사"}</span>
                  </button>
                </div>
              </div>

              {/* REPORT VIEW WRAPPER */}
              {viewTab === "text" ? (
                // RAW TEXT REPORT VIEW
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 relative">
                  <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-3 mb-4">
                    <span className="flex items-center gap-1.5 font-mono"><Info className="w-3.5 h-3.5 text-slate-500" /> RAW_TEXT_OUTPUT_CLEARANCE</span>
                    <span className="font-mono text-[10px]">CHARACTER_STRICT_ADHERENCE</span>
                  </div>
                  <textarea
                    readOnly
                    value={activeReport.rawText}
                    onClick={(e) => (e.target as HTMLTextAreaElement).select()}
                    className="w-full h-96 bg-slate-950 text-slate-300 rounded-xl p-4 font-mono text-xs leading-relaxed focus:outline-none border border-slate-800 focus:border-slate-800 select-all font-mono resize-y"
                  />
                  <div className="text-right text-[10px] text-slate-500 font-mono mt-2">
                    * 위 화면을 연속 클릭하거나 우측 복사 단추를 사용하세요. 괄호와 문형이 유지됩니다.
                  </div>
                </div>
              ) : (
                // RICH DECORATED BROAD BRIEFING CARD UI VIEW
                <div className="space-y-4">
                  {activeReport.articles.length === 0 ? (
                    <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 space-y-2">
                      <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
                      <p className="text-sm font-semibold">{activeReport.rawText}</p>
                      <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                        추진할 안두릴 뉴스가 72시간 이내에 발생되지 않았습니다. 예약 시간을 변경하거나 잠시 후 다시 검색을 수행해 주십시오.
                      </p>
                    </div>
                  ) : (
                    activeReport.articles.map((article, i) => {
                      const isExpanded = !!expandedArticles[article.index];
                      return (
                        <motion.div
                          key={`${activeReport.id}_a_${article.index}`}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className={`bg-slate-900 border rounded-2xl transition-all overflow-hidden ${
                            article.isStarred 
                              ? "border-amber-500/20 shadow-lg shadow-amber-950/5 hover:border-amber-500/40" 
                              : "border-slate-850 hover:border-slate-700/80"
                          }`}
                        >
                          {/* Card Main Info Bar */}
                          <div 
                            onClick={() => toggleArticle(article.index)}
                            className="p-5 md:p-6 flex items-start gap-4 cursor-pointer select-none"
                          >
                            <div className="mt-1 shrink-0">
                              <span className="w-7 h-7 bg-slate-950 rounded-lg flex items-center justify-center font-mono text-xs font-bold text-slate-400 border border-slate-800">
                                {article.index}
                              </span>
                            </div>

                            <div className="flex-1 space-y-1 text-left min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs text-amber-500 font-medium">
                                  {article.source}
                                </span>
                                <span className="text-slate-700 text-xs">•</span>
                                <span className="text-[11px] font-mono text-slate-400">{article.date}</span>
                                
                                {article.isStarred && (
                                  <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold uppercase tracking-wider">
                                    ★ 투자 핵심 요약
                                  </span>
                                )}
                              </div>
                              <h4 className="text-base font-sans font-semibold text-slate-100 leading-snug hover:text-amber-500/90 transition-colors">
                                {article.title}
                              </h4>
                            </div>

                            {/* Chevron and individual copy buttons */}
                            <div className="flex items-center space-x-2 shrink-0 ml-2 self-center">
                              <button
                                title="이 뉴스 텍스트 클립복사"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCopySingleText(article, article.index);
                                }}
                                className="w-8 h-8 rounded-lg bg-slate-950 hover:bg-slate-850 text-slate-400 hover:text-slate-200 transition-colors flex items-center justify-center border border-slate-800/80 cursor-pointer"
                              >
                                {copiedIndex === article.index ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4 text-slate-400" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-slate-400" />
                              )}
                            </div>
                          </div>

                          {/* Takeaways and Impact Sections - Explodes down when clicked */}
                          <AnimatePresence initial={false}>
                            {(isExpanded || true) && ( // Hold open by default or collapsible. Let's make it ALWAYS open but showing clear card details for premium reading!
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                className="border-t border-slate-850 bg-slate-925/55 p-5 md:p-6 space-y-4"
                              >
                                {/* Key Takeaways list */}
                                <div className="space-y-2">
                                  <span className="text-xs font-mono text-slate-350 font-semibold flex items-center gap-1">
                                    <Sparkles className="w-3.5 h-3.5 text-amber-500" /> 핵심 요점 정리:
                                  </span>
                                  <ul className="space-y-1.5 pl-2 font-sans">
                                    {article.bullets.map((bullet, idx) => (
                                      <li key={idx} className="text-xs text-slate-310 leading-relaxed flex items-start gap-2.5">
                                        <span className="text-amber-500 font-mono mt-0.5 shrink-0">•</span>
                                        <span>{bullet}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>

                                {/* Anduril Business Impact */}
                                {article.impact && (
                                  <div className="bg-amber-955/15 border border-amber-550/15 rounded-xl p-4 space-y-1.5">
                                    <span className="text-xs font-bold text-amber-400 flex items-center gap-1 font-mono uppercase tracking-wider">
                                      ◆ Anduril Strategic Impact
                                    </span>
                                    <p className="text-xs text-slate-250 leading-relaxed font-sans">{article.impact}</p>
                                  </div>
                                )}

                                {/* Market Analysis */}
                                {article.analysis && (
                                  <div className="bg-emerald-955/10 border border-emerald-550/10 rounded-xl p-4 space-y-1.5">
                                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 font-mono uppercase tracking-wider">
                                      ◆ Market &amp; Tech Insight
                                    </span>
                                    <p className="text-xs text-slate-255 leading-relaxed font-sans">{article.analysis}</p>
                                  </div>
                                )}

                                {/* Real URL link out */}
                                {article.url && (
                                  <div className="flex items-center justify-between border-t border-slate-850 pt-3 text-[11px] font-mono text-slate-400">
                                    <div className="flex items-center space-x-1.5 truncate pr-4">
                                      <span className="text-slate-500">Source Link:</span>
                                      <span className="text-slate-400 truncate hover:underline">{article.url}</span>
                                    </div>
                                    <a
                                      href={article.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-xs text-amber-500 hover:text-amber-400 font-medium shrink-0 font-sans cursor-pointer"
                                    >
                                      <span>기사 보러가기</span>
                                      <ExternalLink className="w-3" />
                                    </a>
                                  </div>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.div>
                      );
                    })
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
