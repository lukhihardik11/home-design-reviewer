import { useMemo } from "react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { useReview } from "@/contexts/ReviewContext";
import { getAllImages, getImagePath, ROOMS, STYLES, BUDGETS } from "@/lib/data";
import type { Room, Style, Budget, Model } from "@/lib/data";
import { CheckCircle2, HelpCircle, XCircle, RefreshCw, Clock, BarChart3 } from "lucide-react";

function getImageId(img: { room: Room; style: Style; budget: Budget; model: string }) {
  return `${img.room}_${img.style}_${img.budget}_${img.model}`;
}

const STATUS_CONFIG = {
  approved: { label: "Approved", icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-200" },
  maybe: { label: "Maybe", icon: HelpCircle, color: "text-amber-600", bg: "bg-amber-50 border-amber-200" },
  regenerate: { label: "Regenerate", icon: RefreshCw, color: "text-blue-600", bg: "bg-blue-50 border-blue-200" },
  rejected: { label: "Rejected", icon: XCircle, color: "text-red-600", bg: "bg-red-50 border-red-200" },
  pending: { label: "Pending", icon: Clock, color: "text-gray-500", bg: "bg-gray-50 border-gray-200" },
};

export default function DecisionBoard() {
  const { getAllReviews, getStatusCounts } = useReview();
  const counts = getStatusCounts();

  const roomDecisions = useMemo(() => {
    const allImages = getAllImages();
    const allReviews = getAllReviews();
    const byRoom: Record<string, { total: number; approved: number; maybe: number; regenerate: number; rejected: number; pending: number }> = {};

    allImages.forEach(img => {
      const id = getImageId(img);
      const status = allReviews[id]?.status || "pending";
      if (!byRoom[img.room]) {
        byRoom[img.room] = { total: 0, approved: 0, maybe: 0, regenerate: 0, rejected: 0, pending: 0 };
      }
      byRoom[img.room].total++;
      byRoom[img.room][status]++;
    });

    return byRoom;
  }, [getAllReviews]);

  const totalReviewed = counts.approved + counts.maybe + counts.regenerate + counts.rejected;
  const totalImages = 144;
  const progressPercent = Math.round((totalReviewed / totalImages) * 100);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold font-serif text-foreground">Decision Board</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Track your review progress and decisions across all rooms
        </p>
      </div>

      {/* Overall Progress */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-foreground">Overall Progress</h3>
          <span className="text-sm font-semibold text-primary">{progressPercent}%</span>
        </div>
        <div className="h-2 rounded-full bg-muted overflow-hidden mb-4">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-primary/70 transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {(Object.entries(STATUS_CONFIG) as [keyof typeof STATUS_CONFIG, typeof STATUS_CONFIG[keyof typeof STATUS_CONFIG]][]).map(([key, config]) => {
            const Icon = config.icon;
            return (
              <div key={key} className={cn("rounded-lg border p-3 text-center", config.bg)}>
                <Icon className={cn("h-4 w-4 mx-auto mb-1", config.color)} />
                <p className="text-lg font-bold text-foreground">{counts[key]}</p>
                <p className="text-[10px] text-muted-foreground">{config.label}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Per-Room Breakdown */}
      <div>
        <h3 className="text-sm font-medium text-foreground mb-3">Room Breakdown</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {Object.entries(roomDecisions).map(([room, data]) => {
            const reviewed = data.total - data.pending;
            const pct = Math.round((reviewed / data.total) * 100);
            return (
              <Link
                key={room}
                href={`/gallery?room=${room}`}
                className="rounded-xl border border-border bg-card p-4 hover:shadow-warm-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-foreground">
                    {ROOMS[room as Room]?.label || room}
                  </p>
                  <span className="text-xs text-muted-foreground">{pct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden mb-3">
                  <div
                    className="h-full rounded-full bg-primary/70 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex items-center gap-2 text-[10px]">
                  <span className="text-emerald-600">{data.approved} ✓</span>
                  <span className="text-amber-600">{data.maybe} ?</span>
                  <span className="text-blue-600">{data.regenerate} ↻</span>
                  <span className="text-red-600">{data.rejected} ✗</span>
                  <span className="text-gray-400 ml-auto">{data.pending} left</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="rounded-xl border border-border bg-card p-4">
        <h3 className="text-sm font-medium text-foreground mb-3">Quick Actions</h3>
        <div className="flex flex-wrap gap-2">
          <Link href="/gallery" className="px-3 py-2 rounded-lg bg-primary/10 text-primary text-sm font-medium hover:bg-primary/20 transition-colors">
            Continue Reviewing
          </Link>
          <Link href="/regeneration-queue" className="px-3 py-2 rounded-lg bg-amber-50 text-amber-700 text-sm font-medium hover:bg-amber-100 transition-colors border border-amber-200">
            View Regen Queue ({counts.regenerate})
          </Link>
          <Link href="/wishlist" className="px-3 py-2 rounded-lg bg-muted text-muted-foreground text-sm font-medium hover:bg-muted/80 transition-colors">
            Shopping List
          </Link>
        </div>
      </div>
    </div>
  );
}
