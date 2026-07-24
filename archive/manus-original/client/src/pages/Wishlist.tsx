import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useWishlist } from "@/contexts/WishlistContext";
import { ROOMS, type Room } from "@/lib/data";
import {
  Heart, Download, Printer, Trash2, Star, X, Filter, ExternalLink
} from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";
import type { ProductStatus, BuyTiming } from "@/lib/types";

const STATUS_OPTIONS: Array<{ value: ProductStatus; label: string; color: string }> = [
  { value: "want", label: "Want", color: "text-emerald-600" },
  { value: "wait_for_sale", label: "Wait for Sale", color: "text-amber-600" },
  { value: "buy_after_measurement", label: "After Measure", color: "text-blue-600" },
  { value: "bought", label: "Bought", color: "text-green-700" },
  { value: "avoid", label: "Avoid", color: "text-red-600" },
];

const TIMING_OPTIONS: Array<{ value: BuyTiming; label: string }> = [
  { value: "before_move", label: "Before Move" },
  { value: "week_1", label: "Week 1" },
  { value: "month_1", label: "Month 1" },
  { value: "month_3", label: "Month 3" },
  { value: "later", label: "Later" },
];

export default function Wishlist() {
  const {
    items, removeItem, updateStatus, updatePriority, updateBuyTiming,
    clearAll, exportCSV, exportJSON, totalBudget, budgetByRoom
  } = useWishlist();
  const [roomFilter, setRoomFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    let result = items;
    if (roomFilter !== "all") result = result.filter(i => i.room === roomFilter);
    if (statusFilter !== "all") result = result.filter(i => i.status === statusFilter);
    return result;
  }, [items, roomFilter, statusFilter]);

  const handleExportCSV = () => {
    const csv = exportCSV();
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `124-crain-wishlist-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported");
  };

  const handleExportJSON = () => {
    const json = exportJSON();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `124-crain-wishlist-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("JSON exported");
  };

  if (items.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-serif text-foreground">Wishlist & Shopping List</h1>
          <p className="text-sm text-muted-foreground mt-1">Your saved products for the redesign</p>
        </div>
        <div className="text-center py-20 bg-card rounded-xl border border-border">
          <Heart className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
          <p className="text-muted-foreground">No items in your wishlist yet.</p>
          <p className="text-sm text-muted-foreground/70 mt-1">
            Add products from the Gallery review or Products page.
          </p>
          <Link href="/products">
            <span className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 transition-colors">
              Browse Products
            </span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-serif text-foreground">Wishlist & Shopping List</h1>
          <p className="text-sm text-muted-foreground mt-1">{items.length} products saved</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={handleExportCSV} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-card border border-border text-sm font-medium text-foreground hover:bg-secondary transition-colors">
            <Download className="w-4 h-4" /> CSV
          </button>
          <button onClick={handleExportJSON} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-card border border-border text-sm font-medium text-foreground hover:bg-secondary transition-colors">
            <Download className="w-4 h-4" /> JSON
          </button>
          <button onClick={() => window.print()} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-card border border-border text-sm font-medium text-foreground hover:bg-secondary transition-colors">
            <Printer className="w-4 h-4" /> Print
          </button>
          <button onClick={() => { clearAll(); toast("Wishlist cleared"); }} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors">
            <Trash2 className="w-4 h-4" /> Clear
          </button>
        </div>
      </div>

      {/* Budget Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-card rounded-xl border border-border p-4">
          <p className="text-2xl font-semibold text-foreground">{items.length}</p>
          <p className="text-xs text-muted-foreground mt-0.5">Total Products</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4">
          <p className="text-2xl font-semibold text-primary font-mono">
            ${totalBudget.toLocaleString("en-US", { maximumFractionDigits: 0 })}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">Total Budget</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4">
          <p className="text-2xl font-semibold text-emerald-600">
            {items.filter(i => i.status === "want").length}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">Want to Buy</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4">
          <p className="text-2xl font-semibold text-amber-600">
            {items.filter(i => i.status === "wait_for_sale").length}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">Waiting for Sale</p>
        </div>
      </div>

      {/* Budget by Room */}
      {Object.keys(budgetByRoom).length > 0 && (
        <div className="bg-card rounded-xl border border-border p-4">
          <h3 className="text-sm font-medium text-foreground mb-3">Budget by Room</h3>
          <div className="space-y-2">
            {Object.entries(budgetByRoom).map(([room, amount]) => (
              <div key={room} className="flex items-center justify-between">
                <span className="text-sm text-foreground">{ROOMS[room as Room]?.label || room}</span>
                <div className="flex items-center gap-3">
                  <div className="w-32 h-2 bg-secondary rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${(amount / totalBudget) * 100}%` }} />
                  </div>
                  <span className="text-xs font-mono text-muted-foreground w-16 text-right">
                    ${amount.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <Filter className="w-4 h-4 text-muted-foreground" />
        <select value={roomFilter} onChange={e => setRoomFilter(e.target.value)}
          className="text-xs bg-card border border-border rounded-md px-2 py-1.5 text-foreground">
          <option value="all">All Rooms</option>
          {Object.entries(ROOMS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="text-xs bg-card border border-border rounded-md px-2 py-1.5 text-foreground">
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        {(roomFilter !== "all" || statusFilter !== "all") && (
          <button onClick={() => { setRoomFilter("all"); setStatusFilter("all"); }} className="text-xs text-destructive flex items-center gap-1">
            <X className="w-3 h-3" /> Clear Filters
          </button>
        )}
      </div>

      {/* Items Table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="text-left p-3 font-medium text-muted-foreground">Product</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Store</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Price</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Room</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Timing</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Priority</th>
                <th className="text-left p-3 font-medium text-muted-foreground"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <AnimatePresence mode="popLayout">
                {filtered.map((item) => (
                  <motion.tr
                    key={item.productId}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="hover:bg-secondary/20 transition-colors"
                  >
                    <td className="p-3">
                      <div className="flex items-center gap-2 max-w-[200px]">
                        <span className="text-foreground truncate text-xs">{item.name}</span>
                        {item.url && (
                          <a href={item.url} target="_blank" rel="noopener noreferrer" className="shrink-0 text-muted-foreground hover:text-primary">
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="p-3 text-xs text-muted-foreground">{item.store}</td>
                    <td className="p-3 text-xs font-mono text-foreground">${item.price.toFixed(0)}</td>
                    <td className="p-3 text-xs text-foreground">{ROOMS[item.room as Room]?.label || item.room}</td>
                    <td className="p-3">
                      <select
                        value={item.status}
                        onChange={e => updateStatus(item.productId, e.target.value as ProductStatus)}
                        className="text-xs bg-secondary border border-border rounded px-2 py-1 text-foreground"
                      >
                        {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                    </td>
                    <td className="p-3">
                      <select
                        value={item.buyTiming}
                        onChange={e => updateBuyTiming(item.productId, e.target.value as BuyTiming)}
                        className="text-xs bg-secondary border border-border rounded px-2 py-1 text-foreground"
                      >
                        {TIMING_OPTIONS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                      </select>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map(star => (
                          <button
                            key={star}
                            onClick={() => updatePriority(item.productId, star)}
                            className="p-0"
                          >
                            <Star className={`w-3.5 h-3.5 ${
                              star <= item.priority
                                ? "text-amber-400 fill-amber-400"
                                : "text-gray-300"
                            }`} />
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => { removeItem(item.productId); toast("Removed from wishlist"); }}
                        className="p-1.5 rounded-md hover:bg-red-50 text-muted-foreground hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      {/* Print styles */}
      <style>{`
        @media print {
          nav, .sidebar, button { display: none !important; }
          table { font-size: 10px; }
        }
      `}</style>
    </div>
  );
}
