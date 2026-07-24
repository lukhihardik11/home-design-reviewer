import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import type { ProductStatus, BuyTiming } from "@/lib/types";

export interface WishlistItem {
  productId: string;
  name: string;
  store: string;
  url: string;
  price: number;
  room: string;
  style: string;
  budget: string;
  category: string;
  status: ProductStatus;
  buyTiming: BuyTiming;
  priority: number;
  targetPrice: number | null;
  notes: string;
  addedAt: number;
  isSmart: boolean;
}

interface WishlistContextType {
  items: WishlistItem[];
  addItem: (item: Omit<WishlistItem, "addedAt" | "status" | "buyTiming" | "priority" | "targetPrice" | "notes">) => void;
  removeItem: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  updateStatus: (productId: string, status: ProductStatus) => void;
  updatePriority: (productId: string, priority: number) => void;
  updateTargetPrice: (productId: string, price: number | null) => void;
  updateNotes: (productId: string, notes: string) => void;
  updateBuyTiming: (productId: string, timing: BuyTiming) => void;
  clearAll: () => void;
  exportCSV: () => string;
  exportJSON: () => string;
  totalBudget: number;
  budgetByRoom: Record<string, number>;
}

const WishlistContext = createContext<WishlistContextType | null>(null);

const STORAGE_KEY = "crain-rd-wishlist-v2";

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = useCallback((item: Omit<WishlistItem, "addedAt" | "status" | "buyTiming" | "priority" | "targetPrice" | "notes">) => {
    setItems(prev => {
      if (prev.find(i => i.productId === item.productId)) return prev;
      return [...prev, {
        ...item,
        status: "want" as ProductStatus,
        buyTiming: "before_move" as BuyTiming,
        priority: 3,
        targetPrice: null,
        notes: "",
        addedAt: Date.now(),
      }];
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems(prev => prev.filter(i => i.productId !== productId));
  }, []);

  const isInWishlist = useCallback((productId: string) => {
    return items.some(i => i.productId === productId);
  }, [items]);

  const updateStatus = useCallback((productId: string, status: ProductStatus) => {
    setItems(prev => prev.map(i => i.productId === productId ? { ...i, status } : i));
  }, []);

  const updatePriority = useCallback((productId: string, priority: number) => {
    setItems(prev => prev.map(i => i.productId === productId ? { ...i, priority } : i));
  }, []);

  const updateTargetPrice = useCallback((productId: string, price: number | null) => {
    setItems(prev => prev.map(i => i.productId === productId ? { ...i, targetPrice: price } : i));
  }, []);

  const updateNotes = useCallback((productId: string, notes: string) => {
    setItems(prev => prev.map(i => i.productId === productId ? { ...i, notes } : i));
  }, []);

  const updateBuyTiming = useCallback((productId: string, timing: BuyTiming) => {
    setItems(prev => prev.map(i => i.productId === productId ? { ...i, buyTiming: timing } : i));
  }, []);

  const clearAll = useCallback(() => setItems([]), []);

  const totalBudget = items.reduce((sum, i) => sum + (i.status !== "avoid" ? i.price : 0), 0);

  const budgetByRoom = items.reduce((acc, i) => {
    if (i.status !== "avoid") {
      acc[i.room] = (acc[i.room] || 0) + i.price;
    }
    return acc;
  }, {} as Record<string, number>);

  const exportCSV = useCallback(() => {
    const headers = "Name,Store,Price,Room,Category,Status,Priority,Target Price,Buy Timing,Notes,URL\n";
    const rows = items.map(i =>
      `"${i.name}","${i.store}",${i.price},"${i.room}","${i.category}","${i.status}",${i.priority},${i.targetPrice || ""},"${i.buyTiming}","${(i.notes || "").replace(/"/g, '""')}","${i.url}"`
    ).join("\n");
    return headers + rows;
  }, [items]);

  const exportJSON = useCallback(() => {
    return JSON.stringify(items, null, 2);
  }, [items]);

  return (
    <WishlistContext.Provider value={{
      items, addItem, removeItem, isInWishlist,
      updateStatus, updatePriority, updateTargetPrice, updateNotes, updateBuyTiming,
      clearAll, exportCSV, exportJSON, totalBudget, budgetByRoom
    }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}
