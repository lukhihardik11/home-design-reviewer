import { useState, useMemo, useEffect } from "react";
import { Link, useSearch } from "wouter";
import { cn } from "@/lib/utils";
import { useReview } from "@/contexts/ReviewContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { getAllImages, ROOMS, STYLES, BUDGETS, MODELS } from "@/lib/data";
import type { Room, Style, Budget, Model } from "@/lib/data";
import { toast } from "sonner";
import {
  Filter, Eye, GitCompareArrows, Heart, CheckCircle2, HelpCircle,
  RotateCcw, XCircle, Clock, X, Images, ArrowRight,
} from "lucide-react";
import type { ReviewStatus } from "@/lib/types";

const STATUS_CONFIG: Record<ReviewStatus, { label: string; icon: typeof CheckCircle2; color: string; dotColor: string }> = {
  approved: { label: "Approved", icon: CheckCircle2, color: "text-emerald-500", dotColor: "bg-emerald-500" },
  maybe: { label: "Maybe", icon: HelpCircle, color: "text-amber-500", dotColor: "bg-amber-500" },
  regenerate: { label: "Regenerate", icon: RotateCcw, color: "text-orange-500", dotColor: "bg-orange-500" },
  rejected: { label: "Rejected", icon: XCircle, color: "text-red-500", dotColor: "bg-red-500" },
  pending: { label: "Not Reviewed", icon: Clock, color: "text-gray-400", dotColor: "bg-gray-400" },
};

export default function Gallery() {
  const search = useSearch();
  const { getReview } = useReview();
  const { addItem, items: wishlistItems } = useWishlist();

  const [roomFilter, setRoomFilter] = useState<string>("all");
  const [styleFilter, setStyleFilter] = useState<string>("all");
  const [budgetFilter, setBudgetFilter] = useState<string>("all");
  const [modelFilter, setModelFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);

  // Sync URL params
  useEffect(() => {
    const p = new URLSearchParams(search);
    if (p.get("room")) setRoomFilter(p.get("room")!);
    if (p.get("style")) setStyleFilter(p.get("style")!);
    if (p.get("budget")) setBudgetFilter(p.get("budget")!);
    if (p.get("model")) setModelFilter(p.get("model")!);
    if (p.get("status")) setStatusFilter(p.get("status")!);
  }, [search]);

  const allImages = useMemo(() => getAllImages(), []);

  const filteredImages = useMemo(() => {
    let result = allImages;
    if (roomFilter !== "all") result = result.filter(i => i.room === roomFilter);
    if (styleFilter !== "all") result = result.filter(i => i.style === styleFilter);
    if (budgetFilter !== "all") result = result.filter(i => i.budget === budgetFilter);
    if (modelFilter !== "all") result = result.filter(i => i.model === modelFilter);
    if (statusFilter !== "all") {
      result = result.filter(i => {
        const id = `${i.room}_${i.style}_${i.budget}_${i.model}`;
        return getReview(id).status === statusFilter;
      });
    }
    return result;
  }, [allImages, roomFilter, styleFilter, budgetFilter, modelFilter, statusFilter, getReview]);

  // Review progress
  const reviewProgress = useMemo(() => {
    let reviewed = 0;
    allImages.forEach(img => {
      const id = `${img.room}_${img.style}_${img.budget}_${img.model}`;
      if (getReview(id).status !== "pending") reviewed++;
    });
    return { total: allImages.length, reviewed, percent: Math.round((reviewed / allImages.length) * 100) };
  }, [allImages, getReview]);

  const clearFilters = () => {
    setRoomFilter("all"); setStyleFilter("all"); setBudgetFilter("all");
    setModelFilter("all"); setStatusFilter("all");
  };

  const hasFilters = roomFilter !== "all" || styleFilter !== "all" || budgetFilter !== "all" || modelFilter !== "all" || statusFilter !== "all";
  const activeFilterCount = [roomFilter, styleFilter, budgetFilter, modelFilter, statusFilter].filter(f => f !== "all").length;

  // Find next unreviewed
  const nextUnreviewed = useMemo(() => {
    return allImages.find(img => {
      const id = `${img.room}_${img.style}_${img.budget}_${img.model}`;
      return getReview(id).status === "pending";
    });
  }, [allImages, getReview]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-serif text-foreground">Design Gallery</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {filteredImages.length} of {allImages.length} designs · {reviewProgress.reviewed} reviewed ({reviewProgress.percent}%)
          </p>
        </div>
        <div className="flex items-center gap-2">
          {nextUnreviewed && (
            <Link href={`/image/${nextUnreviewed.room}_${nextUnreviewed.style}_${nextUnreviewed.budget}_${nextUnreviewed.model}`}>
              <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
                Next Unreviewed
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </Link>
          )}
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
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-primary text-[10px] font-bold flex items-center justify-center text-primary-foreground">
                {activeFilterCount}
              </span>
            )}
          </button>
          {hasFilters && (
            <button onClick={clearFilters} className="flex items-center gap-1 px-2 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-muted">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-primary/70 to-primary transition-all duration-500"
          style={{ width: `${reviewProgress.percent}%` }}
        />
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="rounded-xl border border-border bg-card p-4 shadow-warm-sm animate-in slide-in-from-top-2 duration-200">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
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
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Model</label>
              <select value={modelFilter} onChange={e => setModelFilter(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
                <option value="all">All Models</option>
                {(Object.entries(MODELS) as [Model, { label: string; short: string }][]).map(([k, v]) => (
                  <option key={k} value={k}>{v.short}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Status</label>
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
                <option value="all">All Status</option>
                <option value="pending">Not Reviewed</option>
                <option value="approved">Approved</option>
                <option value="maybe">Maybe</option>
                <option value="regenerate">Regenerate</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Gallery Grid */}
      {filteredImages.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
            <Images className="h-7 w-7 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground">No images match your filters</p>
          <p className="text-xs text-muted-foreground mt-1">Try adjusting your filter criteria</p>
          <button onClick={clearFilters} className="mt-3 text-sm text-primary hover:underline">Clear all filters</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredImages.map((img) => {
            const imageId = `${img.room}_${img.style}_${img.budget}_${img.model}`;
            const review = getReview(imageId);
            const statusConf = STATUS_CONFIG[review.status];
            const isInWishlist = wishlistItems.some(w => w.productId === imageId);

            return (
              <div
                key={imageId}
                className="group rounded-xl border border-border bg-card overflow-hidden shadow-warm-sm hover:shadow-warm-md transition-all duration-200"
              >
                {/* Image - entire area is tappable link to /image/[id] */}
                <Link href={`/image/${imageId}`}>
                  <div className="relative aspect-[4/3] overflow-hidden cursor-pointer">
                    <img
                      src={img.path}
                      alt={`${ROOMS[img.room].label} - ${STYLES[img.style].short} - ${BUDGETS[img.budget].label}`}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      loading="lazy"
                    />
                    {/* Status indicator */}
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <div className={cn("w-2.5 h-2.5 rounded-full shadow-sm", statusConf.dotColor)} />
                      <span className="text-[10px] font-medium text-white bg-black/50 backdrop-blur-sm px-1.5 py-0.5 rounded">
                        {statusConf.label}
                      </span>
                    </div>

                    {/* Badges */}
                    <div className="absolute bottom-2.5 left-2.5 flex flex-wrap gap-1">
                      <span className="text-[10px] font-medium text-white bg-black/50 backdrop-blur-sm px-1.5 py-0.5 rounded">
                        {STYLES[img.style].short}
                      </span>
                      <span className="text-[10px] font-medium text-white bg-black/50 backdrop-blur-sm px-1.5 py-0.5 rounded">
                        {BUDGETS[img.budget].label}
                      </span>
                      <span className="text-[10px] font-medium text-white bg-black/50 backdrop-blur-sm px-1.5 py-0.5 rounded">
                        {MODELS[img.model].short}
                      </span>
                    </div>
                  </div>
                </Link>

                {/* Card Footer - ALWAYS VISIBLE action buttons (no hover dependency) */}
                <div className="p-3 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {ROOMS[img.room].label}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {STYLES[img.style].short} · {BUDGETS[img.budget].label}
                    </p>
                  </div>
                  {/* Always-visible action buttons for mobile */}
                  <div className="flex items-center gap-0.5 shrink-0">
                    <Link href={`/image/${imageId}`}>
                      <button
                        className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-primary"
                        title="Review"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </Link>
                    <Link href={`/compare?image=${imageId}`}>
                      <button
                        className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-primary"
                        title="Compare"
                      >
                        <GitCompareArrows className="h-4 w-4" />
                      </button>
                    </Link>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        addItem({
                          productId: imageId,
                          name: `${ROOMS[img.room].label} - ${STYLES[img.style].short}`,
                          store: MODELS[img.model].short,
                          price: 0,
                          url: "",
                          room: img.room,
                          style: img.style,
                          budget: img.budget,
                          category: "design",
                          isSmart: false,
                        });
                        toast.success("Added to wishlist");
                      }}
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted transition-colors",
                        isInWishlist ? "text-red-500" : "text-muted-foreground hover:text-red-500"
                      )}
                      title="Wishlist"
                    >
                      <Heart className={cn("h-4 w-4", isInWishlist && "fill-current")} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
