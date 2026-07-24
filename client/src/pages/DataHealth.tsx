import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { getAllImages, getImagePath, ROOMS, STYLES, BUDGETS } from "@/lib/data";
import type { Room, Style, Budget, Model } from "@/lib/data";
import { PRODUCT_DATA } from "@/lib/products";
import { getMarkersForImage } from "@/lib/markers";
import { SMART_HOME_DATA } from "@/lib/smart-home";
import { useReview } from "@/contexts/ReviewContext";
import { useWishlist } from "@/contexts/WishlistContext";
import {
  Activity, CheckCircle2, AlertTriangle, XCircle, Database,
  Image as ImageIcon, Package, Tag, Wifi, BarChart3,
} from "lucide-react";

function getImageId(img: { room: Room; style: Style; budget: Budget; model: string }) {
  return `${img.room}_${img.style}_${img.budget}_${img.model}`;
}

interface HealthMetric {
  label: string;
  value: number;
  total: number;
  status: "good" | "warning" | "error";
  icon: typeof Activity;
  detail: string;
}

export default function DataHealth() {
  const { getAllReviews, getStatusCounts } = useReview();
  const { items: wishlistItems } = useWishlist();

  const metrics = useMemo(() => {
    const allImages = getAllImages();
    const allReviews = getAllReviews();
    const counts = getStatusCounts();

    // Images indexed
    const imagesIndexed = allImages.length;
    const expectedImages = 144; // 8 rooms × 3 styles × 3 budgets × 2 models

    // Images with markers
    const imagesWithMarkers = allImages.filter(img => {
      const id = getImageId(img);
      const markers = getMarkersForImage(id);
      return markers.length > 0;
    }).length;

    // Products indexed
    const totalProducts = PRODUCT_DATA.reduce((sum, g) => sum + g.products.length, 0);

    // Smart home items
    const smartHomeCount = SMART_HOME_DATA.length;

    // Review progress
    const reviewed = counts.approved + counts.maybe + counts.regenerate + counts.rejected;

    // Wishlist items
    const wishlistCount = wishlistItems.length;

    const results: HealthMetric[] = [
      {
        label: "Images Indexed",
        value: imagesIndexed,
        total: expectedImages,
        status: imagesIndexed >= expectedImages ? "good" : imagesIndexed >= 100 ? "warning" : "error",
        icon: ImageIcon,
        detail: `${imagesIndexed}/${expectedImages} expected (8 rooms × 3 styles × 3 budgets × 2 models)`,
      },
      {
        label: "Images with Markers",
        value: imagesWithMarkers,
        total: imagesIndexed,
        status: imagesWithMarkers >= imagesIndexed * 0.8 ? "good" : imagesWithMarkers >= imagesIndexed * 0.5 ? "warning" : "error",
        icon: Tag,
        detail: `${imagesWithMarkers}/${imagesIndexed} images have product markers placed`,
      },
      {
        label: "Products Indexed",
        value: totalProducts,
        total: 486,
        status: totalProducts >= 400 ? "good" : totalProducts >= 200 ? "warning" : "error",
        icon: Package,
        detail: `${totalProducts} products across ${PRODUCT_DATA.length} groups with real shopping links`,
      },
      {
        label: "Smart Home Items",
        value: smartHomeCount,
        total: 47,
        status: smartHomeCount >= 40 ? "good" : smartHomeCount >= 20 ? "warning" : "error",
        icon: Wifi,
        detail: `${smartHomeCount} items planned across Apple HomeKit ecosystem`,
      },
      {
        label: "Review Progress",
        value: reviewed,
        total: imagesIndexed,
        status: reviewed >= imagesIndexed * 0.8 ? "good" : reviewed >= imagesIndexed * 0.3 ? "warning" : "error",
        icon: CheckCircle2,
        detail: `${reviewed}/${imagesIndexed} images reviewed (${Math.round((reviewed / imagesIndexed) * 100)}%)`,
      },
      {
        label: "Wishlist Items",
        value: wishlistCount,
        total: totalProducts,
        status: "good",
        icon: Database,
        detail: `${wishlistCount} items added to shopping list`,
      },
    ];

    return results;
  }, [getAllReviews, getStatusCounts, wishlistItems]);

  const overallHealth = useMemo(() => {
    const errors = metrics.filter(m => m.status === "error").length;
    const warnings = metrics.filter(m => m.status === "warning").length;
    if (errors > 0) return { label: "Needs Attention", color: "text-red-600", bg: "bg-red-50" };
    if (warnings > 0) return { label: "Good with Warnings", color: "text-amber-600", bg: "bg-amber-50" };
    return { label: "Excellent", color: "text-emerald-600", bg: "bg-emerald-50" };
  }, [metrics]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-serif text-foreground">Data Health</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Monitor data completeness and quality across the redesign project
          </p>
        </div>
        <div className={cn("px-3 py-1.5 rounded-full text-sm font-medium border", overallHealth.bg, overallHealth.color)}>
          <span className="flex items-center gap-1.5">
            <Activity className="h-3.5 w-3.5" />
            {overallHealth.label}
          </span>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map(metric => {
          const Icon = metric.icon;
          const pct = Math.round((metric.value / metric.total) * 100);
          const StatusIcon = metric.status === "good" ? CheckCircle2 : metric.status === "warning" ? AlertTriangle : XCircle;
          const statusColor = metric.status === "good" ? "text-emerald-500" : metric.status === "warning" ? "text-amber-500" : "text-red-500";

          return (
            <div key={metric.label} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{metric.label}</p>
                  </div>
                </div>
                <StatusIcon className={cn("h-4 w-4", statusColor)} />
              </div>
              <div className="flex items-end justify-between mb-2">
                <span className="text-2xl font-bold text-foreground">{metric.value}</span>
                <span className="text-xs text-muted-foreground">/ {metric.total}</span>
              </div>
              <div className="h-1.5 rounded-full bg-muted overflow-hidden mb-2">
                <div
                  className={cn(
                    "h-full rounded-full transition-all",
                    metric.status === "good" ? "bg-emerald-500" :
                    metric.status === "warning" ? "bg-amber-500" : "bg-red-500"
                  )}
                  style={{ width: `${Math.min(pct, 100)}%` }}
                />
              </div>
              <p className="text-[11px] text-muted-foreground">{metric.detail}</p>
            </div>
          );
        })}
      </div>

      {/* Data Coverage Matrix */}
      <div className="rounded-xl border border-border bg-card p-4">
        <h3 className="text-sm font-medium text-foreground mb-3">Room × Style Coverage</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-3 py-2 font-medium text-muted-foreground">Room</th>
                {(Object.entries(STYLES) as [Style, { short: string }][]).map(([key, val]) => (
                  <th key={key} className="text-center px-3 py-2 font-medium text-muted-foreground">{val.short}</th>
                ))}
                <th className="text-center px-3 py-2 font-medium text-muted-foreground">Total</th>
              </tr>
            </thead>
            <tbody>
              {(Object.entries(ROOMS) as [Room, { label: string }][]).map(([room, roomData]) => {
                const allImages = getAllImages();
                const roomImages = allImages.filter(img => img.room === room);
                return (
                  <tr key={room} className="border-b border-border last:border-0">
                    <td className="px-3 py-2 font-medium text-foreground">{roomData.label}</td>
                    {(Object.keys(STYLES) as Style[]).map(style => {
                      const count = roomImages.filter(img => img.style === style).length;
                      return (
                        <td key={style} className="text-center px-3 py-2">
                          <span className={cn(
                            "inline-flex items-center justify-center w-6 h-6 rounded-full text-[10px] font-medium",
                            count >= 6 ? "bg-emerald-100 text-emerald-700" :
                            count >= 3 ? "bg-amber-100 text-amber-700" :
                            count > 0 ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-400"
                          )}>
                            {count}
                          </span>
                        </td>
                      );
                    })}
                    <td className="text-center px-3 py-2 font-medium">{roomImages.length}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
