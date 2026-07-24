import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import { useWishlist } from "@/contexts/WishlistContext";
import { PRODUCT_DATA, type ProductGroup, type Product } from "@/lib/products";
import { ROOMS, STYLES, BUDGETS } from "@/lib/data";
import type { Room, Style, Budget } from "@/lib/data";
import { toast } from "sonner";
import {
  Search, Filter, Grid3X3, List, Heart, ExternalLink,
  ShoppingBag, X, ChevronDown, ChevronUp, Package,
} from "lucide-react";

export default function ItemLibrary() {
  const { addItem, isInWishlist } = useWishlist();

  const [searchQuery, setSearchQuery] = useState("");
  const [roomFilter, setRoomFilter] = useState<string>("all");
  const [styleFilter, setStyleFilter] = useState<string>("all");
  const [budgetFilter, setBudgetFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"card" | "table">("card");
  const [showFilters, setShowFilters] = useState(false);

  // Flatten all products
  const allProducts = useMemo(() => {
    const products: Array<{
      name: string;
      store: string;
      price: number;
      url: string;
      room: string;
      style: string;
      budget: string;
      category: string;
      groupName: string;
    }> = [];
    PRODUCT_DATA.forEach((group: ProductGroup) => {
      group.products.forEach((item: Product) => {
        products.push({
          name: item.name,
          store: item.store,
          price: item.price,
          url: item.url,
          room: group.room,
          style: group.style,
          budget: group.budget,
          category: item.name.split(" ")[0] || "General",
          groupName: `${group.room}_${group.style}_${group.budget}`,
        });
      });
    });
    return products;
  }, []);

  // Get unique categories
  const categories = useMemo(() => {
    const cats = new Set(allProducts.map(p => p.category));
    return Array.from(cats).sort();
  }, [allProducts]);

  // Filter products
  const filteredProducts = useMemo(() => {
    let result = allProducts;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.store.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.groupName.toLowerCase().includes(q)
      );
    }
    if (roomFilter !== "all") result = result.filter(p => p.room === roomFilter);
    if (styleFilter !== "all") result = result.filter(p => p.style === styleFilter);
    if (budgetFilter !== "all") result = result.filter(p => p.budget === budgetFilter);
    if (categoryFilter !== "all") result = result.filter(p => p.category === categoryFilter);
    return result;
  }, [allProducts, searchQuery, roomFilter, styleFilter, budgetFilter, categoryFilter]);

  const totalValue = useMemo(() => filteredProducts.reduce((sum, p) => sum + p.price, 0), [filteredProducts]);

  const clearFilters = () => {
    setRoomFilter("all"); setStyleFilter("all"); setBudgetFilter("all");
    setCategoryFilter("all"); setSearchQuery("");
  };

  const hasFilters = roomFilter !== "all" || styleFilter !== "all" || budgetFilter !== "all" || categoryFilter !== "all" || searchQuery !== "";

  const handleAddToWishlist = (product: typeof allProducts[0]) => {
    addItem({
      productId: `${product.room}_${product.style}_${product.budget}_${product.name}`,
      name: product.name,
      store: product.store,
      price: product.price,
      url: product.url,
      room: product.room,
      style: product.style,
      budget: product.budget,
      category: product.category,
      isSmart: false,
    });
    toast.success(`${product.name} added to wishlist`);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-serif text-foreground">Item Library</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {filteredProducts.length} of {allProducts.length} products · Total: ${totalValue.toLocaleString()}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode("card")}
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-lg transition-colors",
              viewMode === "card" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"
            )}
          >
            <Grid3X3 className="h-4 w-4" />
          </button>
          <button
            onClick={() => setViewMode("table")}
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-lg transition-colors",
              viewMode === "table" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"
            )}
          >
            <List className="h-4 w-4" />
          </button>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm transition-colors",
              showFilters || hasFilters
                ? "border-primary bg-primary/5 text-primary"
                : "border-border hover:bg-muted text-muted-foreground"
            )}
          >
            <Filter className="h-4 w-4" />
            <span className="hidden sm:inline">Filters</span>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search products by name, store, or category..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-card text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="rounded-xl border border-border bg-card p-4 shadow-warm-sm animate-in slide-in-from-top-2 duration-200">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Room</label>
              <select value={roomFilter} onChange={e => setRoomFilter(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
                <option value="all">All Rooms</option>
                {(Object.entries(ROOMS) as [Room, { label: string }][]).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Style</label>
              <select value={styleFilter} onChange={e => setStyleFilter(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
                <option value="all">All Styles</option>
                {(Object.entries(STYLES) as [Style, { label: string; short: string }][]).map(([k, v]) => (
                  <option key={k} value={k}>{v.short}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Budget</label>
              <select value={budgetFilter} onChange={e => setBudgetFilter(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
                <option value="all">All Budgets</option>
                {(Object.entries(BUDGETS) as [Budget, { label: string }][]).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Category</label>
              <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
                <option value="all">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
          {hasFilters && (
            <button onClick={clearFilters} className="mt-3 text-xs text-primary hover:underline flex items-center gap-1">
              <X className="h-3 w-3" /> Clear all filters
            </button>
          )}
        </div>
      )}

      {/* Results */}
      {filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
            <Package className="h-7 w-7 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground">No products match your search</p>
          <button onClick={clearFilters} className="mt-3 text-sm text-primary hover:underline">Clear filters</button>
        </div>
      ) : viewMode === "card" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filteredProducts.slice(0, 100).map((product, i) => {
            const pid = `${product.room}_${product.style}_${product.budget}_${product.name}`;
            const inWishlist = isInWishlist(pid);
            return (
              <div key={`${pid}_${i}`} className="rounded-xl border border-border bg-card p-4 hover:shadow-warm-md transition-shadow">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground truncate">{product.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{product.store}</p>
                  </div>
                  <span className="text-sm font-semibold text-foreground shrink-0">
                    ${product.price}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground">
                    {ROOMS[product.room as Room]?.label || product.room}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground">
                    {product.category}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-border">
                  <button
                    onClick={() => handleAddToWishlist(product)}
                    className={cn(
                      "flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs transition-colors",
                      inWishlist
                        ? "bg-red-50 text-red-600 border border-red-200"
                        : "bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Heart className={cn("h-3 w-3", inWishlist && "fill-current")} />
                    {inWishlist ? "Added" : "Wishlist"}
                  </button>
                  {product.url && (
                    <a
                      href={product.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-muted hover:bg-muted/80 text-xs text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <ExternalLink className="h-3 w-3" /> Shop
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Product</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Store</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Room</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Category</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">Price</th>
                  <th className="text-center px-4 py-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.slice(0, 100).map((product, i) => {
                  const pid = `${product.room}_${product.style}_${product.budget}_${product.name}`;
                  const inWishlist = isInWishlist(pid);
                  return (
                    <tr key={`${pid}_${i}`} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">{product.name}</p>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{product.store}</td>
                      <td className="px-4 py-3 text-muted-foreground">{ROOMS[product.room as Room]?.label || product.room}</td>
                      <td className="px-4 py-3 text-muted-foreground">{product.category}</td>
                      <td className="px-4 py-3 text-right font-medium">${product.price}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleAddToWishlist(product)}
                            className={cn(
                              "flex h-7 w-7 items-center justify-center rounded-md transition-colors",
                              inWishlist ? "text-red-500" : "text-muted-foreground hover:text-red-500 hover:bg-muted"
                            )}
                          >
                            <Heart className={cn("h-3.5 w-3.5", inWishlist && "fill-current")} />
                          </button>
                          {product.url && (
                            <a
                              href={product.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filteredProducts.length > 100 && (
            <div className="px-4 py-3 border-t border-border bg-muted/30 text-center">
              <p className="text-xs text-muted-foreground">Showing first 100 of {filteredProducts.length} products. Use filters to narrow results.</p>
            </div>
          )}
        </div>
      )}

      {filteredProducts.length > 100 && viewMode === "card" && (
        <div className="text-center py-4">
          <p className="text-xs text-muted-foreground">Showing first 100 of {filteredProducts.length} products. Use filters to narrow results.</p>
        </div>
      )}
    </div>
  );
}
