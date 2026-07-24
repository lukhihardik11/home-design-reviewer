import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import type { CriteriaKey } from "@/lib/types";

type Winner = "gpt" | "bp" | "neither" | "gpt_layout_bp_style" | "bp_layout_gpt_colors" | null;

interface ComparisonData {
  scores: Record<CriteriaKey, { gpt: number; bp: number }>;
  winner: Winner;
  notes: string;
  updatedAt: number;
}

interface ComparisonContextType {
  getComparison: (key: string) => ComparisonData;
  setScore: (key: string, criteria: CriteriaKey, model: "gpt" | "bp", score: number) => void;
  setWinner: (key: string, winner: Winner) => void;
  setNotes: (key: string, notes: string) => void;
  getAllComparisons: () => Record<string, ComparisonData>;
}

const ComparisonContext = createContext<ComparisonContextType | null>(null);

const STORAGE_KEY = "crain-rd-comparisons-v2";

const DEFAULT_SCORES: Record<CriteriaKey, { gpt: number; bp: number }> = {
  room_accuracy: { gpt: 0, bp: 0 },
  feature_preservation: { gpt: 0, bp: 0 },
  budget_realism: { gpt: 0, bp: 0 },
  theme_consistency: { gpt: 0, bp: 0 },
  item_placement: { gpt: 0, bp: 0 },
  smart_item_visibility: { gpt: 0, bp: 0 },
  shopping_usefulness: { gpt: 0, bp: 0 },
};

const DEFAULT_COMPARISON: ComparisonData = {
  scores: DEFAULT_SCORES,
  winner: null,
  notes: "",
  updatedAt: 0,
};

export function ComparisonProvider({ children }: { children: ReactNode }) {
  const [comparisons, setComparisons] = useState<Record<string, ComparisonData>>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch { return {}; }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(comparisons));
  }, [comparisons]);

  const getComparison = useCallback((key: string): ComparisonData => {
    return comparisons[key] || DEFAULT_COMPARISON;
  }, [comparisons]);

  const setScore = useCallback((key: string, criteria: CriteriaKey, model: "gpt" | "bp", score: number) => {
    setComparisons(prev => {
      const existing = prev[key] || DEFAULT_COMPARISON;
      return {
        ...prev,
        [key]: {
          ...existing,
          scores: {
            ...existing.scores,
            [criteria]: { ...existing.scores[criteria], [model]: score }
          },
          updatedAt: Date.now(),
        }
      };
    });
  }, []);

  const setWinner = useCallback((key: string, winner: Winner) => {
    setComparisons(prev => ({
      ...prev,
      [key]: { ...(prev[key] || DEFAULT_COMPARISON), winner, updatedAt: Date.now() }
    }));
  }, []);

  const setNotes = useCallback((key: string, notes: string) => {
    setComparisons(prev => ({
      ...prev,
      [key]: { ...(prev[key] || DEFAULT_COMPARISON), notes, updatedAt: Date.now() }
    }));
  }, []);

  const getAllComparisons = useCallback(() => comparisons, [comparisons]);

  return (
    <ComparisonContext.Provider value={{ getComparison, setScore, setWinner, setNotes, getAllComparisons }}>
      {children}
    </ComparisonContext.Provider>
  );
}

export function useComparison() {
  const ctx = useContext(ComparisonContext);
  if (!ctx) throw new Error("useComparison must be used within ComparisonProvider");
  return ctx;
}
