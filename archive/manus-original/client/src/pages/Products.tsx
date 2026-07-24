import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PRODUCT_DATA, type ProductGroup } from "@/lib/products";
import { ROOMS, STYLES, BUDGETS, type Room, type Style, type Budget } from "@/lib/data";
import { useWishlist } from "@/contexts/WishlistContext";
import {
  ShoppingBag, Filter, X, ChevronDown, ChevronRight, ExternalLink,
  Heart, CheckCircle2, Search
} from "lucide-react";
import { toast } from "sonner";

export default function Products() {
  const [roomFilter, setRoomFilter] = useState<string>("all");
  const [styleFilter, setStyleFilter] = useState<string>("all");
  const [budgetFilter, setBudgetFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedGroup, setExpandedGroup] = useState<number | null>(null);
  const { addItem, isInWishlist } = useWishlist();

  const filtered = useMemo(() => {
    let result = PRODUCT_DATA;
    if (roomFilter !== "all") result = result.filter(g => g.room === roomFilter);
    if (styleFilter !== "all") result = result.filter(g => g.style === styleFilter);
    if (budgetFilter !== "all") result = result.filter(g => g.budget === budgetFilter);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(g =>
        g.products.some(p => p.name.toLowerCase().includes(q) || p.store.toLowerCase().includes(q))
      );
    }
    return result;
  }, [roomFilter, styleFilter, budgetFilter, searchQuery]);

  const totalProducts = filtered.reduce((s, g) => s + g.products.length, 0);

  const handleAddProduct = (product: ProductGroup["products"][0], group: ProductGroup) => {
    const productId = `${group.room}_${group.style}_${group.budget}_${product.name.slice(0, 20)}`;
    addItem({
      productId,
      name: product.name,
      store: product.store,
      url: product.url,
      price: product.price,
      room: group.room,
      style: group.style,
      budget: group.budget,
      category: "furniture",
      isSmart: false,
    });
    toast.success(`Added to wishlist`);
  };

  const clearFilters = () => {
    setRoomFilter("all");
    setStyleFilter("all");
    setBudgetFilter("all");
    setSearchQuery("");
  };

  const hasFilters = roomFilter !== "all" || styleFilter !== "all" || budgetFilter !== "all" || searchQuery.trim();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-serif text-foreground">Products & Shopping</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {totalProducts} products across {filtered.length} design configurations
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-card border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <select value={roomFilter} onChange={e => setRoomFilter(e.target.value)}
          className="text-sm bg-card border border-border rounded-lg px-3 py-2 text-foreground">
          <option value="all">All Rooms</option>
          {Object.entries(ROOMS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <select value={styleFilter} onChange={e => setStyleFilter(e.target.value)}
          className="text-sm bg-card border border-border rounded-lg px-3 py-2 text-foreground">
          <option value="all">All Styles</option>
          {Object.entries(STYLES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <select value={budgetFilter} onChange={e => setBudgetFilter(e.target.value)}
          className="text-sm bg-card border border-border rounded-lg px-3 py-2 text-foreground">
          <option value="all">All Budgets</option>
          {Object.entries(BUDGETS).map(([k, v]) => <option key={k} value={k}>{v.label} ({v.range})</option>)}
        </select>
        {hasFilters && (
          <button onClick={clearFilters} className="text-xs text-destructive flex items-center gap-1 px-2 py-1">
            <X className="w-3 h-3" /> Clear
          </button>
        )}
      </div>

      {/* Product Groups */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {filtered.map((group, idx) => {
            const isExpanded = expandedGroup === idx;
            const roomLabel = ROOMS[group.room as Room]?.label || group.room;
            const styleLabel = STYLES[group.style as Style]?.short || group.style;
            const budgetLabel = BUDGETS[group.budget as Budget]?.range || group.budget;

            return (
              <motion.div
                key={`${group.room}_${group.style}_${group.budget}`}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="bg-card rounded-xl border border-border overflow-hidden"
              >
                {/* Group Header */}
                <button
                  onClick={() => setExpandedGroup(isExpanded ? null : idx)}
                  className="w-full p-4 flex items-center gap-3 text-left hover:bg-secondary/30 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
                        {roomLabel}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-secondary text-foreground text-xs font-medium">
                        {styleLabel}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-xs">
                        {budgetLabel}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {group.products.length} products
                    </p>
                  </div>
                  <span className="text-sm font-mono font-medium text-foreground">{group.totalCost}</span>
                  {isExpanded ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
                </button>

                {/* Expanded Products */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-border divide-y divide-border">
                        {group.products.map((product, pIdx) => {
                          const productId = `${group.room}_${group.style}_${group.budget}_${product.name.slice(0, 20)}`;
                          const inWishlist = isInWishlist(productId);
                          return (
                            <div key={pIdx} className="p-4 flex items-center gap-3 hover:bg-secondary/20 transition-colors">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <p className="text-sm text-foreground truncate">{product.name}</p>
                                  {product.url && (
                                    <a href={product.url} target="_blank" rel="noopener noreferrer" className="shrink-0 text-muted-foreground hover:text-primary">
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground mt-0.5">{product.store}</p>
                              </div>
                              <span className="text-sm font-mono font-medium text-foreground">${product.price.toFixed(0)}</span>
                              <button
                                onClick={() => handleAddProduct(product, group)}
                                disabled={inWishlist}
                                className={`p-1.5 rounded-md transition-colors ${
                                  inWishlist
                                    ? "text-emerald-500"
                                    : "text-muted-foreground hover:text-primary hover:bg-primary/10"
                                }`}
                              >
                                {inWishlist ? <CheckCircle2 className="w-4 h-4" /> : <Heart className="w-4 h-4" />}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 bg-card rounded-xl border border-border">
          <ShoppingBag className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">No products match your filters.</p>
          <button onClick={clearFilters} className="text-sm text-primary mt-2 hover:underline">Clear all filters</button>
        </div>
      )}
    </div>
  );
}
