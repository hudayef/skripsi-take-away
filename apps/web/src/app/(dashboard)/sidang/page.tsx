"use client";

/**
 * =========================================
 * Skripizee — Simulasi Sidang Page
 * -----------------------------------------
 * Defense simulation with AI-generated
 * questions, scoring, and interactive
 * roleplay via backend API.
 * =========================================
 */

import { useState, useEffect } from "react";
import {
  Presentation,
  Sparkles,
  Play,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  Award,
  Brain,
  Target,
  RefreshCw,
  Send,
  ArrowRight,
  Trophy,
  RotateCcw,
} from "lucide-react";
import { DIFFICULTY_LABELS } from "@/lib/constants";
import { aiApi, DefenseQuestion, DefenseScoreResponse } from "@/lib/api/ai";
import { apiClient } from "@/lib/axios";
import { useActiveThesis } from "@/lib/use-active-thesis";
import { toast } from "sonner";

interface SimulationState {
  currentQuestionIndex: number;
  userAnswer: string;
  isScoring: boolean;
  scores: DefenseScoreResponse[];
  completed: boolean;
}

export default function SidangPage() {
  const { thesis } = useActiveThesis();
  const [mode, setMode] = useState<"questions" | "simulation">("questions");
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [answerLevel, setAnswerLevel] = useState<"short" | "standard" | "professional" | "academic">("standard");
  const [isGenerating, setIsGenerating] = useState(false);
  const [questions, setQuestions] = useState<DefenseQuestion[]>([]);
  const [thesisTitle, setThesisTitle] = useState("");

  // Simulation state
  const [sim, setSim] = useState<SimulationState>({
    currentQuestionIndex: 0,
    userAnswer: "",
    isScoring: false,
    scores: [],
    completed: false,
  });
  const [simQuestions, setSimQuestions] = useState<DefenseQuestion[]>([]);
  const [simStarted, setSimStarted] = useState(false);
  const [isLoadingSimQuestions, setIsLoadingSimQuestions] = useState(false);
  const [defenseSessionId, setDefenseSessionId] = useState<string | null>(null);
  const [simSessionId, setSimSessionId] = useState<string | null>(null);
  const [simDbIds, setSimDbIds] = useState<string[]>([]);

  // Prefill the thesis title once the active thesis is loaded
  useEffect(() => {
    if (thesis?.title) {
      setThesisTitle(thesis.title);
    }
  }, [thesis]);

  const handleGenerate = async () => {
    if (!thesisTitle.trim()) {
      toast.error("Masukkan judul skripsi terlebih dahulu");
      return;
    }
    setIsGenerating(true);
    setQuestions([]);
    try {
      const res = await aiApi.generateDefenseQuestions({ thesisTitle });
      if (res.success && res.data) {
        const q = res.data.questions || [];
        setQuestions(q);
        if (thesis) {
          try {
            const sessionRes = await apiClient.post(`/thesis/${thesis.id}/defenses`, { questions: q });
            setDefenseSessionId(sessionRes.data?.data?.id ?? null);
            toast.success(`${q.length} pertanyaan berhasil di-generate & disimpan!`);
          } catch (saveError: any) {
            toast.success(`${q.length} pertanyaan berhasil di-generate!`);
            toast.error("Gagal menyimpan sesi pertanyaan", {
              description: saveError.response?.data?.error || saveError.message || "Server tidak tersedia",
            });
          }
        } else {
          toast.success(`${q.length} pertanyaan berhasil di-generate!`);
        }
      } else {
        toast.error("Gagal generate pertanyaan", { description: res.error });
      }
    } catch (error: any) {
      toast.error("Gagal generate pertanyaan", { description: error.response?.data?.error || error.message });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStartSimulation = async () => {
    if (!thesisTitle.trim()) {
      toast.error("Masukkan judul skripsi terlebih dahulu");
      return;
    }
    if (!thesis) {
      toast.error("Skripsi belum dimuat");
      return;
    }
    setIsLoadingSimQuestions(true);
    try {
      const res = await aiApi.generateDefenseQuestions({ thesisTitle });
      if (res.success && res.data) {
        const q = res.data.questions?.slice(0, 5) || [];
        setSimQuestions(q);
        setSim({ currentQuestionIndex: 0, userAnswer: "", isScoring: false, scores: [], completed: false });
        setSimStarted(true);
        setSimSessionId(null);
        setSimDbIds([]);
        try {
          const sessionRes = await apiClient.post(`/thesis/${thesis.id}/defenses`, { questions: q });
          setSimSessionId(sessionRes.data?.data?.id ?? null);
          setSimDbIds((sessionRes.data?.data?.questions ?? []).map((question: any) => question.id));
        } catch {
          // Session saving is best-effort; the simulation still works
        }
        toast.success("Simulasi sidang dimulai! 🎓");
      }
    } catch (error: any) {
      toast.error("Gagal memulai simulasi", { description: error.response?.data?.error || error.message });
    } finally {
      setIsLoadingSimQuestions(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!sim.userAnswer.trim()) return;
    const currentQ = simQuestions[sim.currentQuestionIndex];
    if (!currentQ) return;

    setSim((prev) => ({ ...prev, isScoring: true }));
    try {
      const res = await aiApi.scoreDefenseAnswer({
        question: currentQ.question,
        answer: sim.userAnswer,
        chapter: currentQ.chapter,
      });

      if (res.success && res.data) {
        const newScores = [...sim.scores, res.data];
        const isLast = sim.currentQuestionIndex >= simQuestions.length - 1;
        setSim({
          currentQuestionIndex: sim.currentQuestionIndex,
          userAnswer: "",
          isScoring: false,
          scores: newScores,
          completed: isLast,
        });
        if (!isLast) {
          toast.success(`Skor: ${res.data.grade}`, { description: res.data.feedback });
        }

        // Persist the answer & score to the saved session (best-effort)
        if (simSessionId && simDbIds[sim.currentQuestionIndex] && thesis) {
          const dbId = simDbIds[sim.currentQuestionIndex];
          const aiScore = Math.round(
            (res.data.scores.knowledge + res.data.scores.communication +
              res.data.scores.logic + res.data.scores.argumentation) / 4
          );
          apiClient
            .put(`/thesis/${thesis.id}/defenses/${simSessionId}/questions/${dbId}`, {
              userAnswer: sim.userAnswer,
              aiScore,
              aiFeedback: res.data.feedback,
            })
            .catch(() => undefined);

          if (isLast) {
            const avgTotal = Math.round(
              newScores.reduce(
                (s, r) => s + r.scores.knowledge + r.scores.communication + r.scores.logic + r.scores.argumentation,
                0
              ) / (newScores.length * 4)
            );
            apiClient
              .put(`/thesis/${thesis.id}/defenses/${simSessionId}`, {
                score: avgTotal,
                feedback: `Simulasi selesai — skor akhir ${avgTotal}`,
              })
              .catch(() => undefined);
          }
        }
      }
    } catch (error: any) {
      toast.error("Gagal menskoring jawaban");
      setSim((prev) => ({ ...prev, isScoring: false }));
    }
  };

  const handleNextQuestion = () => {
    setSim((prev) => ({
      ...prev,
      currentQuestionIndex: prev.currentQuestionIndex + 1,
      userAnswer: "",
    }));
  };

  const handleResetSimulation = () => {
    setSim({ currentQuestionIndex: 0, userAnswer: "", isScoring: false, scores: [], completed: false });
    setSimStarted(false);
    setSimQuestions([]);
    setSimSessionId(null);
    setSimDbIds([]);
  };

  const getAverageScore = () => {
    if (sim.scores.length === 0) return { knowledge: 0, communication: 0, logic: 0, argumentation: 0, total: 0 };
    const avg = {
      knowledge: Math.round(sim.scores.reduce((s, r) => s + r.scores.knowledge, 0) / sim.scores.length),
      communication: Math.round(sim.scores.reduce((s, r) => s + r.scores.communication, 0) / sim.scores.length),
      logic: Math.round(sim.scores.reduce((s, r) => s + r.scores.logic, 0) / sim.scores.length),
      argumentation: Math.round(sim.scores.reduce((s, r) => s + r.scores.argumentation, 0) / sim.scores.length),
      total: 0,
    };
    avg.total = Math.round((avg.knowledge + avg.communication + avg.logic + avg.argumentation) / 4);
    return avg;
  };

  const getGradeLabel = (score: number) => {
    if (score >= 85) return { label: "Sangat Baik", color: "#15803D" };
    if (score >= 70) return { label: "Baik", color: "#2563EB" };
    if (score >= 55) return { label: "Cukup", color: "#D97706" };
    return { label: "Perlu Perbaikan", color: "#DC2626" };
  };

  const diffColors: Record<string, { bg: string; text: string }> = {
    EASY: { bg: "var(--success-light)", text: "#15803D" },
    MEDIUM: { bg: "var(--warning-light)", text: "#92400E" },
    HARD: { bg: "var(--error-light)", text: "#B91C1C" },
    VERY_HARD: { bg: "#FEE2E2", text: "#991B1B" },
  };

  const currentSimQ = simQuestions[sim.currentQuestionIndex];
  const latestScore = sim.scores[sim.scores.length - 1];
  const showFeedback = latestScore && sim.scores.length > sim.currentQuestionIndex;

  return (
    <div>
      {/* Page header */}
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
          <Presentation size={20} style={{ color: "#F97316" }} />
          <p style={{ fontSize: "0.875rem", color: "var(--primary)", fontWeight: 500 }}>Sidang</p>
        </div>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 700 }}>Persiapan & Simulasi Sidang</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem", marginTop: "0.25rem" }}>
          Generate pertanyaan penguji dan latihan simulasi sidang dengan AI
        </p>
      </div>

      {/* Thesis title input */}
      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <label className="label">Judul Skripsi</label>
        <input
          className="input"
          placeholder="Masukkan judul skripsi Anda..."
          value={thesisTitle}
          onChange={(e) => setThesisTitle(e.target.value)}
        />
      </div>

      {/* Mode tabs */}
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}>
        {[
          { key: "questions", label: "Pertanyaan & Jawaban", icon: MessageCircle },
          { key: "simulation", label: "Simulasi Sidang", icon: Play },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setMode(key as "questions" | "simulation")}
            className={`btn ${mode === key ? "btn-primary" : "btn-secondary"}`}
          >
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      {/* ========== TAB: PERTANYAAN & JAWABAN ========== */}
      {mode === "questions" && (
        <>
          {questions.length === 0 && (
            <div className="card animate-fadeInUp" style={{ textAlign: "center", padding: "3rem 2rem" }}>
              <div style={{ width: "80px", height: "80px", borderRadius: "50%", background: "#F9731615", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1.5rem" }}>
                <Presentation size={36} style={{ color: "#F97316" }} />
              </div>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: "0.5rem" }}>Generate Pertanyaan Sidang</h3>
              <p style={{ color: "var(--text-muted)", marginBottom: "2rem", maxWidth: "480px", margin: "0 auto 2rem" }}>
                AI akan menghasilkan pertanyaan dari Bab 1-5 dengan berbagai tingkat kesulitan, lengkap dengan jawaban.
              </p>
              <button className="btn btn-primary btn-lg" onClick={handleGenerate} disabled={isGenerating || !thesisTitle.trim()}>
                {isGenerating ? (
                  <><RefreshCw size={18} style={{ animation: "spin-slow 1s linear infinite" }} /> Generating...</>
                ) : (
                  <><Sparkles size={18} /> Generate Pertanyaan</>
                )}
              </button>
            </div>
          )}

          {isGenerating && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {[1, 2, 3].map((i) => (
                <div key={i} className="skeleton" style={{ height: "80px", borderRadius: "var(--radius-lg)" }} />
              ))}
            </div>
          )}

          {questions.length > 0 && !isGenerating && (
            <div className="animate-fadeInUp">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
                <p style={{ fontWeight: 500 }}>{questions.length} pertanyaan</p>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  {(["short", "standard", "professional", "academic"] as const).map((level) => (
                    <button
                      key={level}
                      onClick={() => setAnswerLevel(level)}
                      className={`btn btn-sm ${answerLevel === level ? "btn-primary" : "btn-ghost"}`}
                      style={{ borderRadius: "var(--radius-full)", fontSize: "0.75rem", textTransform: "capitalize" }}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {questions.map((q) => {
                  const isExpanded = expandedId === q.id;
                  const dc = diffColors[q.difficulty] || diffColors.EASY;
                  return (
                    <div key={q.id} className="card" style={{ padding: 0, overflow: "hidden" }}>
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : q.id)}
                        style={{ width: "100%", padding: "1rem 1.25rem", display: "flex", alignItems: "center", gap: "0.75rem", border: "none", background: "transparent", cursor: "pointer", textAlign: "left" }}
                      >
                        <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-light)", minWidth: "24px" }}>{q.id}.</span>
                        <span className="badge" style={{ background: dc.bg, color: dc.text, flexShrink: 0 }}>
                          {DIFFICULTY_LABELS[q.difficulty]?.label || q.difficulty}
                        </span>
                        <span className="badge badge-primary" style={{ flexShrink: 0 }}>Bab {q.chapter}</span>
                        <span style={{ flex: 1, fontSize: "0.875rem", fontWeight: 500, color: "var(--text-dark)" }}>{q.question}</span>
                        {isExpanded ? <ChevronUp size={16} style={{ color: "var(--text-light)" }} /> : <ChevronDown size={16} style={{ color: "var(--text-light)" }} />}
                      </button>
                      {isExpanded && (
                        <div style={{ padding: "0 1.25rem 1.25rem", paddingLeft: "3.5rem", animation: "fadeIn 0.2s ease" }}>
                          <div style={{ padding: "1rem", background: "var(--bg-soft)", borderRadius: "var(--radius-md)", borderLeft: "3px solid var(--primary)" }}>
                            <p style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--primary)", marginBottom: "0.5rem", textTransform: "capitalize" }}>
                              Jawaban {answerLevel}
                            </p>
                            <p style={{ fontSize: "0.875rem", lineHeight: 1.7, color: "var(--text-dark)" }}>
                              {q.answers[answerLevel]}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* ========== TAB: SIMULASI SIDANG ========== */}
      {mode === "simulation" && (
        <>
          {!simStarted && !sim.completed && (
            <div className="card animate-fadeInUp" style={{ textAlign: "center", padding: "3rem 2rem" }}>
              <div style={{ width: "80px", height: "80px", borderRadius: "50%", background: "var(--primary-light)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1.5rem" }}>
                <Brain size={36} style={{ color: "var(--primary)" }} />
              </div>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: "0.5rem" }}>Simulasi Sidang Interaktif</h3>
              <p style={{ color: "var(--text-muted)", marginBottom: "1.5rem", maxWidth: "480px", margin: "0 auto 1.5rem" }}>
                AI akan berperan sebagai dosen penguji. Jawab 5 pertanyaan dan dapatkan skor berdasarkan penguasaan materi, komunikasi, logika, dan argumentasi.
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem", maxWidth: "500px", margin: "0 auto 2rem" }}>
                {[
                  { icon: Brain, label: "Penguasaan Materi", color: "#8B5CF6" },
                  { icon: MessageCircle, label: "Komunikasi", color: "#3B82F6" },
                  { icon: Target, label: "Logika", color: "#22C55E" },
                  { icon: Award, label: "Argumentasi", color: "#F59E0B" },
                ].map(({ icon: Icon, label, color }) => (
                  <div key={label} style={{ textAlign: "center" }}>
                    <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: `${color}15`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 0.5rem", color }}>
                      <Icon size={22} />
                    </div>
                    <p style={{ fontSize: "0.6875rem", color: "var(--text-muted)" }}>{label}</p>
                  </div>
                ))}
              </div>
              <button
                className="btn btn-primary btn-lg"
                onClick={handleStartSimulation}
                disabled={isLoadingSimQuestions || !thesisTitle.trim()}
              >
                {isLoadingSimQuestions ? (
                  <><RefreshCw size={18} style={{ animation: "spin-slow 1s linear infinite" }} /> Menyiapkan...</>
                ) : (
                  <><Play size={18} /> Mulai Simulasi Sidang</>
                )}
              </button>
            </div>
          )}

          {/* Active simulation */}
          {simStarted && !sim.completed && currentSimQ && (
            <div className="animate-fadeInUp">
              {/* Progress */}
              <div className="card" style={{ marginBottom: "1rem", padding: "1rem 1.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                  <span style={{ fontSize: "0.8125rem", fontWeight: 500 }}>Pertanyaan {sim.currentQuestionIndex + 1} / {simQuestions.length}</span>
                  <span className="badge" style={{ background: diffColors[currentSimQ.difficulty]?.bg, color: diffColors[currentSimQ.difficulty]?.text }}>
                    {DIFFICULTY_LABELS[currentSimQ.difficulty]?.label || currentSimQ.difficulty}
                  </span>
                </div>
                <div className="progress-bar">
                  <div className="progress-bar-fill" style={{ width: `${((sim.currentQuestionIndex + 1) / simQuestions.length) * 100}%`, transition: "width 0.5s ease" }} />
                </div>
              </div>

              {/* Question card */}
              <div className="card" style={{ marginBottom: "1rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
                  <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "linear-gradient(135deg, #F97316, #EA580C)", display: "flex", alignItems: "center", justifyContent: "center", color: "white" }}>
                    <Presentation size={18} />
                  </div>
                  <div>
                    <p style={{ fontSize: "0.75rem", color: "var(--text-light)" }}>Dosen Penguji • Bab {currentSimQ.chapter}</p>
                    <p style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--text-dark)" }}>Pertanyaan</p>
                  </div>
                </div>
                <p style={{ fontSize: "1rem", lineHeight: 1.7, color: "var(--text-dark)", fontWeight: 500 }}>
                  {currentSimQ.question}
                </p>
              </div>

              {/* Feedback from previous answer */}
              {showFeedback && (
                <div className="card" style={{ marginBottom: "1rem", borderLeft: "3px solid var(--primary)", animation: "fadeInUp 0.3s ease" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                    <Award size={16} style={{ color: "var(--primary)" }} />
                    <span style={{ fontWeight: 600, fontSize: "0.875rem" }}>Hasil Skor: {latestScore.grade}</span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.75rem", marginBottom: "0.75rem" }}>
                    {[
                      { label: "Materi", score: latestScore.scores.knowledge, color: "#8B5CF6" },
                      { label: "Komunikasi", score: latestScore.scores.communication, color: "#3B82F6" },
                      { label: "Logika", score: latestScore.scores.logic, color: "#22C55E" },
                      { label: "Argumentasi", score: latestScore.scores.argumentation, color: "#F59E0B" },
                    ].map(({ label, score, color }) => (
                      <div key={label} style={{ textAlign: "center" }}>
                        <div style={{ fontSize: "1.25rem", fontWeight: 700, color }}>{score}</div>
                        <div style={{ fontSize: "0.6875rem", color: "var(--text-light)" }}>{label}</div>
                        <div style={{ height: "4px", borderRadius: "2px", background: `${color}20`, marginTop: "4px" }}>
                          <div style={{ height: "100%", borderRadius: "2px", background: color, width: `${score}%`, transition: "width 0.8s ease" }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)", lineHeight: 1.6 }}>{latestScore.feedback}</p>
                  <button className="btn btn-primary btn-sm" onClick={handleNextQuestion} style={{ marginTop: "0.75rem" }}>
                    Pertanyaan Berikutnya <ArrowRight size={14} />
                  </button>
                </div>
              )}

              {/* Answer input */}
              {!showFeedback && (
                <div className="card">
                  <label className="label">Jawaban Anda</label>
                  <textarea
                    className="input textarea"
                    rows={5}
                    placeholder="Ketik jawaban Anda di sini..."
                    value={sim.userAnswer}
                    onChange={(e) => setSim((prev) => ({ ...prev, userAnswer: e.target.value }))}
                    disabled={sim.isScoring}
                    style={{ marginBottom: "1rem" }}
                  />
                  <button
                    className="btn btn-primary"
                    onClick={handleSubmitAnswer}
                    disabled={!sim.userAnswer.trim() || sim.isScoring}
                  >
                    {sim.isScoring ? (
                      <><RefreshCw size={16} style={{ animation: "spin-slow 1s linear infinite" }} /> Menskoring...</>
                    ) : (
                      <><Send size={16} /> Kirim Jawaban</>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Simulation complete */}
          {sim.completed && (
            <div className="card animate-fadeInUp" style={{ textAlign: "center", padding: "2.5rem 2rem" }}>
              <div style={{ width: "80px", height: "80px", borderRadius: "50%", background: "#F59E0B15", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1.5rem" }}>
                <Trophy size={36} style={{ color: "#F59E0B" }} />
              </div>
              <h3 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.5rem" }}>Simulasi Selesai! 🎉</h3>
              {(() => {
                const avg = getAverageScore();
                const grade = getGradeLabel(avg.total);
                return (
                  <>
                    <p style={{ fontSize: "2.5rem", fontWeight: 800, color: grade.color, margin: "1rem 0 0.25rem" }}>{avg.total}</p>
                    <p style={{ fontSize: "1rem", fontWeight: 600, color: grade.color, marginBottom: "1.5rem" }}>{grade.label}</p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem", maxWidth: "500px", margin: "0 auto 2rem" }}>
                      {[
                        { label: "Materi", score: avg.knowledge, color: "#8B5CF6" },
                        { label: "Komunikasi", score: avg.communication, color: "#3B82F6" },
                        { label: "Logika", score: avg.logic, color: "#22C55E" },
                        { label: "Argumentasi", score: avg.argumentation, color: "#F59E0B" },
                      ].map(({ label, score, color }) => (
                        <div key={label} style={{ padding: "1rem", background: `${color}08`, borderRadius: "var(--radius-md)", border: `1px solid ${color}20` }}>
                          <div style={{ fontSize: "1.5rem", fontWeight: 700, color }}>{score}</div>
                          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{label}</div>
                        </div>
                      ))}
                    </div>
                  </>
                );
              })()}
              <button className="btn btn-primary btn-lg" onClick={handleResetSimulation}>
                <RotateCcw size={16} /> Ulangi Simulasi
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
