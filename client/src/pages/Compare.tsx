import { useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { useComparison } from "@/contexts/ComparisonContext";
import { ROOMS, STYLES, BUDGETS, getImagePath, type Room, type Style, type Budget } from "@/lib/data";
import { COMPARISON_CRITERIA, type CriteriaKey } from "@/lib/types";
import { Info, Columns2, SlidersHorizontal, BarChart3, Award, Trophy, Save } from "lucide-react";
import { toast } from "sonner";

type Tab = "side-by-side" | "slider" | "scorecard" | "verdict";

const TABS: Array<{ id: Tab; label: string; icon: typeof Columns2 }> = [
  { id: "side-by-side", label: "Side by Side", icon: Columns2 },
  { id: "slider", label: "Slider", icon: SlidersHorizontal },
  { id: "scorecard", label: "Scorecard", icon: BarChart3 },
  { id: "verdict", label: "Verdict", icon: Award },
];

export default function Compare() {
  const [room, setRoom] = useState<Room>("lr");
  const [style, setStyle] = useState<Style>("mi");
  const [budget, setBudget] = useState<Budget>("mb");
  const [activeTab, setActiveTab] = useState<Tab>("side-by-side");

  const compKey = `${room}_${style}_${budget}`;
  const { getComparison, setScore, setWinner, setNotes: setCompNotes } = useComparison();
  const comparison = getComparison(compKey);

  const gptPath = getImagePath(room, style, budget, "gpt");
  const bpPath = getImagePath(room, style, budget, "bp");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-serif text-foreground">Model Comparison</h1>
        <p className="text-sm text-muted-foreground mt-1">Compare GPT-4o vs Banana Pro outputs side by side</p>
      </div>

      {/* Selectors */}
      <div className="flex flex-wrap gap-3">
        <select value={room} onChange={e => setRoom(e.target.value as Room)}
          className="text-sm bg-card border border-border rounded-lg px-3 py-2 text-foreground">
          {Object.entries(ROOMS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <select value={style} onChange={e => setStyle(e.target.value as Style)}
          className="text-sm bg-card border border-border rounded-lg px-3 py-2 text-foreground">
          {Object.entries(STYLES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <select value={budget} onChange={e => setBudget(e.target.value as Budget)}
          className="text-sm bg-card border border-border rounded-lg px-3 py-2 text-foreground">
          {Object.entries(BUDGETS).map(([k, v]) => <option key={k} value={k}>{v.label} ({v.range})</option>)}
        </select>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-secondary/50 p-1 rounded-lg w-fit">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? "bg-card text-foreground shadow-warm-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Quick Room Thumbnails */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {(Object.entries(ROOMS) as [Room, typeof ROOMS.lr][]).map(([key, r]) => (
          <button
            key={key}
            onClick={() => setRoom(key)}
            className={`relative rounded-lg overflow-hidden w-14 h-14 shrink-0 border-2 transition-all ${
              room === key ? "border-primary shadow-md" : "border-transparent hover:border-border"
            }`}
          >
            <img src={r.originalPhoto} alt={r.label} className="w-full h-full object-cover" loading="lazy" />
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "side-by-side" && (
        <SideBySideView gptPath={gptPath} bpPath={bpPath} />
      )}
      {activeTab === "slider" && (
        <SliderView gptPath={gptPath} bpPath={bpPath} />
      )}
      {activeTab === "scorecard" && (
        <ScorecardView compKey={compKey} comparison={comparison} setScore={setScore} />
      )}
      {activeTab === "verdict" && (
        <VerdictView compKey={compKey} comparison={comparison} setWinner={setWinner} setCompNotes={setCompNotes} />
      )}
    </div>
  );
}

function SideBySideView({ gptPath, bpPath }: { gptPath: string; bpPath: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="p-3 border-b border-border flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-emerald-500" />
          <span className="text-sm font-medium text-foreground">GPT-4o</span>
        </div>
        <img src={gptPath} alt="GPT-4o render" className="w-full aspect-[4/3] object-cover" />
      </div>
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="p-3 border-b border-border flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-purple-500" />
          <span className="text-sm font-medium text-foreground">Banana Pro</span>
        </div>
        <img src={bpPath} alt="Banana Pro render" className="w-full aspect-[4/3] object-cover" />
      </div>
    </motion.div>
  );
}

function SliderView({ gptPath, bpPath }: { gptPath: string; bpPath: string }) {
  const [sliderPos, setSliderPos] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    setSliderPos(Math.max(2, Math.min(98, (x / rect.width) * 100)));
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    isDragging.current = true;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    handleMove(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isDragging.current) handleMove(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isDragging.current = false;
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <div className="flex items-start gap-2.5 p-3 rounded-xl bg-blue-50 border border-blue-200/60 mb-4">
        <Info className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
        <p className="text-xs text-blue-800">Drag the slider to compare GPT-4o (left) vs Banana Pro (right).</p>
      </div>
      <div
        ref={containerRef}
        className="relative rounded-xl overflow-hidden aspect-[16/10] bg-muted select-none touch-none border border-border"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <img src={bpPath} alt="Banana Pro" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
        <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}>
          <img src={gptPath} alt="GPT-4o" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
        </div>
        <div className="absolute top-0 bottom-0 w-[3px] bg-white/90 shadow-lg z-10 pointer-events-none" style={{ left: `${sliderPos}%`, transform: "translateX(-50%)" }}>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white shadow-xl flex items-center justify-center border-2 border-primary/60">
            <SlidersHorizontal className="w-4 h-4 text-primary" />
          </div>
        </div>
        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-emerald-600/90 text-white text-xs font-medium pointer-events-none">GPT-4o</div>
        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-purple-600/90 text-white text-xs font-medium pointer-events-none">Banana Pro</div>
      </div>
    </motion.div>
  );
}

function ScorecardView({ compKey, comparison, setScore }: {
  compKey: string;
  comparison: any;
  setScore: (key: string, criteria: CriteriaKey, model: "gpt" | "bp", score: number) => void;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl border border-border overflow-hidden">
      <div className="p-4 border-b border-border">
        <h3 className="text-sm font-medium text-foreground">Score each model (1–10)</h3>
        <p className="text-xs text-muted-foreground mt-0.5">Click the score segments to rate</p>
      </div>
      <div className="divide-y divide-border">
        {COMPARISON_CRITERIA.map((criteria) => {
          const k = criteria.key as CriteriaKey;
          const gptScore = comparison.scores[k]?.gpt || 0;
          const bpScore = comparison.scores[k]?.bp || 0;
          return (
            <div key={k} className="p-4">
              <p className="text-sm font-medium text-foreground mb-2">{criteria.label}</p>
              <div className="grid grid-cols-2 gap-4">
                <ScoreBar label="GPT-4o" score={gptScore} color="bg-emerald-500" onChange={(s) => setScore(compKey, k, "gpt", s)} />
                <ScoreBar label="Banana Pro" score={bpScore} color="bg-purple-500" onChange={(s) => setScore(compKey, k, "bp", s)} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="p-4 bg-secondary/30 border-t border-border">
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <p className="text-xs text-muted-foreground">GPT-4o Total</p>
            <p className="text-lg font-semibold text-emerald-600">
              {Object.values(comparison.scores).reduce((sum: number, s: any) => sum + (s?.gpt || 0), 0)}/70
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Banana Pro Total</p>
            <p className="text-lg font-semibold text-purple-600">
              {Object.values(comparison.scores).reduce((sum: number, s: any) => sum + (s?.bp || 0), 0)}/70
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function ScoreBar({ label, score, color, onChange }: { label: string; score: number; color: string; onChange: (s: number) => void }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="text-xs font-medium text-foreground">{score}/10</span>
      </div>
      <div className="flex gap-0.5">
        {Array.from({ length: 10 }, (_, i) => (
          <button
            key={i}
            onClick={() => onChange(i + 1)}
            className={`flex-1 h-3 rounded-sm transition-colors ${i < score ? color : "bg-secondary"} hover:opacity-80`}
          />
        ))}
      </div>
    </div>
  );
}

function VerdictView({ compKey, comparison, setWinner, setCompNotes }: {
  compKey: string;
  comparison: any;
  setWinner: (key: string, winner: any) => void;
  setCompNotes: (key: string, notes: string) => void;
}) {
  const [notes, setNotes] = useState(comparison.notes);

  const winners = [
    { value: "gpt", label: "GPT-4o Wins", color: "border-emerald-500 bg-emerald-50 text-emerald-700" },
    { value: "bp", label: "Banana Pro Wins", color: "border-purple-500 bg-purple-50 text-purple-700" },
    { value: "neither", label: "Neither / Tie", color: "border-gray-400 bg-gray-50 text-gray-700" },
    { value: "gpt_layout_bp_style", label: "GPT Layout + BP Style", color: "border-blue-500 bg-blue-50 text-blue-700" },
    { value: "bp_layout_gpt_colors", label: "BP Layout + GPT Colors", color: "border-amber-500 bg-amber-50 text-amber-700" },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="bg-card rounded-xl border border-border p-4">
        <h3 className="text-sm font-medium text-foreground mb-3">Select Winner</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {winners.map(w => (
            <button
              key={w.value}
              onClick={() => setWinner(compKey, w.value)}
              className={`p-3 rounded-lg border-2 text-sm font-medium transition-all text-left ${
                comparison.winner === w.value
                  ? w.color + " ring-2 ring-offset-1"
                  : "border-border bg-card text-foreground hover:border-primary/30"
              }`}
            >
              <Trophy className={`w-4 h-4 mb-1 ${comparison.winner === w.value ? "" : "text-muted-foreground"}`} />
              {w.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border p-4">
        <h3 className="text-sm font-medium text-foreground mb-2">Verdict Notes</h3>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="Why did you choose this winner? What stood out?"
          className="w-full h-32 bg-secondary/30 border border-border rounded-lg p-3 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-1 focus:ring-primary"
        />
        <button
          onClick={() => { setCompNotes(compKey, notes); toast.success("Verdict saved"); }}
          className="mt-3 flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <Save className="w-4 h-4" /> Save Verdict
        </button>
      </div>

      <div className="bg-card rounded-xl border border-border p-4">
        <h3 className="text-sm font-medium text-foreground mb-3">Score Summary</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 rounded-lg bg-emerald-50 border border-emerald-200">
            <p className="text-2xl font-bold text-emerald-700">
              {Object.values(comparison.scores).reduce((sum: number, s: any) => sum + (s?.gpt || 0), 0)}
            </p>
            <p className="text-xs text-emerald-600 mt-1">GPT-4o / 70</p>
          </div>
          <div className="text-center p-4 rounded-lg bg-purple-50 border border-purple-200">
            <p className="text-2xl font-bold text-purple-700">
              {Object.values(comparison.scores).reduce((sum: number, s: any) => sum + (s?.bp || 0), 0)}
            </p>
            <p className="text-xs text-purple-600 mt-1">Banana Pro / 70</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
