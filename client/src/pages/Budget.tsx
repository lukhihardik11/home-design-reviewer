import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calculator, Check, Minus, DollarSign, ShoppingCart } from "lucide-react";
import { PRODUCT_DATA, type ProductGroup } from "@/lib/products";
import { ROOMS, STYLES, BUDGETS, type Room, type Style, type Budget } from "@/lib/data";
import { Link } from "wouter";

export default function BudgetCalculator() {
  const [selectedGroups, setSelectedGroups] = useState<Set<string>>(new Set());

  const toggleGroup = (key: string) => {
    setSelectedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const selectAll = () => {
    setSelectedGroups(new Set(PRODUCT_DATA.map((g) => `${g.room}_${g.style}_${g.budget}`)));
  };

  const clearAll = () => {
    setSelectedGroups(new Set());
  };

  const totalCost = useMemo(() => {
    let sum = 0;
    for (const group of PRODUCT_DATA) {
      const key = `${group.room}_${group.style}_${group.budget}`;
      if (selectedGroups.has(key)) {
        sum += group.products.reduce((acc, p) => acc + p.price, 0);
      }
    }
    return sum;
  }, [selectedGroups]);

  const selectedCount = selectedGroups.size;

  // Group by room for organized display
  const groupedByRoom = useMemo(() => {
    const map = new Map<string, ProductGroup[]>();
    for (const group of PRODUCT_DATA) {
      const roomKey = group.room;
      if (!map.has(roomKey)) map.set(roomKey, []);
      map.get(roomKey)!.push(group);
    }
    return map;
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="container py-8 md:py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-serif text-3xl md:text-4xl text-foreground">Budget Calculator</h1>
        <p className="text-muted-foreground mt-2">
          Select room configurations to build your total redesign budget
        </p>
      </div>

      {/* Sticky Total Bar */}
      <div className="sticky top-16 z-40 mb-8">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border/60 rounded-2xl p-5 shadow-lg shadow-black/5 backdrop-blur-xl"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Calculator className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Running Total</p>
                <p className="font-mono text-3xl font-bold text-foreground">
                  {formatCurrency(totalCost)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">
                {selectedCount} of {PRODUCT_DATA.length} configurations selected
              </span>
              <div className="flex gap-2">
                <button
                  onClick={selectAll}
                  className="px-3 py-1.5 rounded-full text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                >
                  Select All
                </button>
                <button
                  onClick={clearAll}
                  className="px-3 py-1.5 rounded-full text-xs font-medium bg-muted text-muted-foreground hover:bg-muted/80 transition-colors"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>

          {/* Budget breakdown by room */}
          {selectedCount > 0 && (
            <div className="mt-4 pt-4 border-t border-border/40">
              <div className="flex flex-wrap gap-2">
                {Array.from(groupedByRoom.entries()).map(([roomKey, groups]) => {
                  const roomTotal = groups
                    .filter((g) => selectedGroups.has(`${g.room}_${g.style}_${g.budget}`))
                    .reduce((acc, g) => acc + g.products.reduce((s, p) => s + p.price, 0), 0);
                  if (roomTotal === 0) return null;
                  return (
                    <span
                      key={roomKey}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted text-xs font-medium"
                    >
                      <span className="text-foreground">{ROOMS[roomKey as Room]?.label}</span>
                      <span className="text-muted-foreground font-mono">{formatCurrency(roomTotal)}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Room Sections */}
      <div className="space-y-10">
        {Array.from(groupedByRoom.entries()).map(([roomKey, groups]) => {
          const roomLabel = ROOMS[roomKey as Room]?.label || roomKey;
          const allSelected = groups.every((g) => selectedGroups.has(`${g.room}_${g.style}_${g.budget}`));
          const someSelected = groups.some((g) => selectedGroups.has(`${g.room}_${g.style}_${g.budget}`));

          return (
            <div key={roomKey}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-serif text-xl text-foreground">{roomLabel}</h2>
                <button
                  onClick={() => {
                    if (allSelected) {
                      // Deselect all in this room
                      setSelectedGroups((prev) => {
                        const next = new Set(prev);
                        groups.forEach((g) => next.delete(`${g.room}_${g.style}_${g.budget}`));
                        return next;
                      });
                    } else {
                      // Select all in this room
                      setSelectedGroups((prev) => {
                        const next = new Set(prev);
                        groups.forEach((g) => next.add(`${g.room}_${g.style}_${g.budget}`));
                        return next;
                      });
                    }
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    allSelected
                      ? "bg-primary text-primary-foreground"
                      : someSelected
                      ? "bg-primary/20 text-primary"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {allSelected ? <Check className="w-3 h-3" /> : someSelected ? <Minus className="w-3 h-3" /> : null}
                  {allSelected ? "All selected" : "Select all"}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {groups.map((group) => {
                  const key = `${group.room}_${group.style}_${group.budget}`;
                  const isSelected = selectedGroups.has(key);
                  const groupTotal = group.products.reduce((acc, p) => acc + p.price, 0);

                  return (
                    <motion.button
                      key={key}
                      onClick={() => toggleGroup(key)}
                      whileTap={{ scale: 0.98 }}
                      className={`relative text-left p-4 rounded-xl border-2 transition-all duration-150 ${
                        isSelected
                          ? "border-primary bg-primary/5 shadow-sm"
                          : "border-border/60 bg-card hover:border-primary/30"
                      }`}
                    >
                      {/* Checkbox indicator */}
                      <div
                        className={`absolute top-3 right-3 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors ${
                          isSelected
                            ? "bg-primary border-primary"
                            : "border-border bg-background"
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 text-primary-foreground" />}
                      </div>

                      <div className="flex flex-wrap gap-1.5 mb-2 pr-6">
                        <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-medium">
                          {STYLES[group.style as Style]?.short}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-accent/10 text-accent-foreground text-[10px] font-medium">
                          {BUDGETS[group.budget as Budget]?.range}
                        </span>
                      </div>

                      <div className="flex items-baseline justify-between mt-2">
                        <span className="font-mono text-lg font-semibold text-foreground">
                          {formatCurrency(groupTotal)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {group.products.length} items
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom CTA */}
      {selectedCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-12 text-center"
        >
          <Link href="/products">
            <span className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors">
              <ShoppingCart className="w-4 h-4" />
              View Full Shopping Lists
            </span>
          </Link>
        </motion.div>
      )}
    </div>
  );
}
