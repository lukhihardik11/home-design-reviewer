import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import type { ImageVariant, VariantChange, Model } from "@/lib/types";

interface VariantsContextType {
  variants: ImageVariant[];
  addVariant: (variant: Omit<ImageVariant, "variantId" | "createdAt">) => string;
  getVariantsForImage: (sourceImageId: string) => ImageVariant[];
  getVariant: (variantId: string) => ImageVariant | null;
  updateVariantStatus: (variantId: string, status: ImageVariant["status"]) => void;
  deleteVariant: (variantId: string) => void;
  getVariantCount: () => number;
}

const VariantsContext = createContext<VariantsContextType | null>(null);
const STORAGE_KEY = "crain-rd-variants-v1";

export function VariantsProvider({ children }: { children: ReactNode }) {
  const [variants, setVariants] = useState<ImageVariant[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(variants));
  }, [variants]);

  const addVariant = useCallback((variant: Omit<ImageVariant, "variantId" | "createdAt">): string => {
    const variantId = `var_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const newVariant: ImageVariant = {
      ...variant,
      variantId,
      createdAt: Date.now(),
    };
    setVariants(prev => [...prev, newVariant]);
    return variantId;
  }, []);

  const getVariantsForImage = useCallback((sourceImageId: string): ImageVariant[] => {
    return variants.filter(v => v.sourceImageId === sourceImageId);
  }, [variants]);

  const getVariant = useCallback((variantId: string): ImageVariant | null => {
    return variants.find(v => v.variantId === variantId) || null;
  }, [variants]);

  const updateVariantStatus = useCallback((variantId: string, status: ImageVariant["status"]) => {
    setVariants(prev => prev.map(v => v.variantId === variantId ? { ...v, status } : v));
  }, []);

  const deleteVariant = useCallback((variantId: string) => {
    setVariants(prev => prev.filter(v => v.variantId !== variantId));
  }, []);

  const getVariantCount = useCallback(() => variants.length, [variants]);

  return (
    <VariantsContext.Provider value={{ variants, addVariant, getVariantsForImage, getVariant, updateVariantStatus, deleteVariant, getVariantCount }}>
      {children}
    </VariantsContext.Provider>
  );
}

export function useVariants() {
  const ctx = useContext(VariantsContext);
  if (!ctx) throw new Error("useVariants must be used within VariantsProvider");
  return ctx;
}
