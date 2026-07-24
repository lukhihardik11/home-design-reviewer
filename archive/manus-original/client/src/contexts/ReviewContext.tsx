import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import type { ReviewStatus } from "@/lib/types";

interface ReviewData {
  status: ReviewStatus;
  notes: string;
  updatedAt: number;
}

interface ReviewContextType {
  getReview: (imageId: string) => ReviewData;
  setStatus: (imageId: string, status: ReviewStatus) => void;
  setNotes: (imageId: string, notes: string) => void;
  getStatusCounts: () => Record<ReviewStatus, number>;
  getAllReviews: () => Record<string, ReviewData>;
}

const ReviewContext = createContext<ReviewContextType | null>(null);

const STORAGE_KEY = "crain-rd-reviews-v2";

const DEFAULT_REVIEW: ReviewData = { status: "pending", notes: "", updatedAt: 0 };

export function ReviewProvider({ children }: { children: ReactNode }) {
  const [reviews, setReviews] = useState<Record<string, ReviewData>>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch { return {}; }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
  }, [reviews]);

  const getReview = useCallback((imageId: string): ReviewData => {
    return reviews[imageId] || DEFAULT_REVIEW;
  }, [reviews]);

  const setStatus = useCallback((imageId: string, status: ReviewStatus) => {
    setReviews(prev => ({
      ...prev,
      [imageId]: { ...(prev[imageId] || DEFAULT_REVIEW), status, updatedAt: Date.now() }
    }));
  }, []);

  const setNotes = useCallback((imageId: string, notes: string) => {
    setReviews(prev => ({
      ...prev,
      [imageId]: { ...(prev[imageId] || DEFAULT_REVIEW), notes, updatedAt: Date.now() }
    }));
  }, []);

  const getStatusCounts = useCallback((): Record<ReviewStatus, number> => {
    const counts: Record<ReviewStatus, number> = { pending: 0, approved: 0, maybe: 0, regenerate: 0, rejected: 0 };
    // Count 144 total images, those not in reviews are pending
    const reviewedCount = Object.values(reviews).length;
    Object.values(reviews).forEach(r => { counts[r.status]++; });
    counts.pending = 144 - reviewedCount + (counts.pending || 0);
    return counts;
  }, [reviews]);

  const getAllReviews = useCallback(() => reviews, [reviews]);

  return (
    <ReviewContext.Provider value={{ getReview, setStatus, setNotes, getStatusCounts, getAllReviews }}>
      {children}
    </ReviewContext.Provider>
  );
}

export function useReview() {
  const ctx = useContext(ReviewContext);
  if (!ctx) throw new Error("useReview must be used within ReviewProvider");
  return ctx;
}
