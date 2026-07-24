import { useMemo } from "react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { useReview } from "@/contexts/ReviewContext";
import { getAllImages, getImagePath, ROOMS, STYLES, BUDGETS } from "@/lib/data";
import type { Room, Style, Budget } from "@/lib/data";
import { RefreshCw, ArrowRight } from "lucide-react";

function getImageId(img: { room: Room; style: Style; budget: Budget; model: string }) {
  return `${img.room}_${img.style}_${img.budget}_${img.model}`;
}

export default function RegenQueue() {
  const { getAllReviews, getReview } = useReview();

  const regenImages = useMemo(() => {
    const allImages = getAllImages();
    const allReviews = getAllReviews();
    return allImages.filter(img => {
      const id = getImageId(img);
      return allReviews[id]?.status === "regenerate";
    });
  }, [getAllReviews]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold font-serif text-foreground">Regeneration Queue</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {regenImages.length} images marked for regeneration
        </p>
      </div>

      {/* Explanation */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm text-amber-800">
          Images marked "Regenerate" during review appear here. Use this list to track which designs
          need a new AI pass with updated prompts or different parameters.
        </p>
      </div>

      {/* Queue */}
      {regenImages.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
            <RefreshCw className="h-7 w-7 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground">Queue is empty</p>
          <p className="text-xs text-muted-foreground mt-1">
            Mark images as "Regenerate" during review to add them here
          </p>
          <Link href="/gallery" className="mt-3 text-sm text-primary hover:underline flex items-center gap-1">
            Go to Gallery <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {regenImages.map(img => {
            const id = getImageId(img);
            const review = getReview(id);
            return (
              <Link
                key={id}
                href={`/image/${id}`}
                className="group rounded-xl border border-border bg-card overflow-hidden hover:shadow-warm-md transition-shadow"
              >
                <div className="aspect-video relative overflow-hidden">
                  <img
                    src={getImagePath(img.room, img.style, img.budget as any, img.model as any)}
                    alt={id}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                  <div className="absolute top-2 left-2">
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-amber-500 text-white text-[10px] font-medium">
                      <RefreshCw className="h-3 w-3" /> Regenerate
                    </span>
                  </div>
                </div>
                <div className="p-3">
                  <p className="text-sm font-medium text-foreground">
                    {ROOMS[img.room]?.label} — {STYLES[img.style]?.short}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {BUDGETS[img.budget]?.label} · {img.model === "bp" ? "Banana Pro" : "GPT"}
                  </p>
                  {review?.notes && (
                    <p className="text-xs text-muted-foreground mt-2 italic line-clamp-2">
                      "{review.notes}"
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
