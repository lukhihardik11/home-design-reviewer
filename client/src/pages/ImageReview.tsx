import { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft, ChevronRight, X, MapPin, ShoppingBag, StickyNote,
  CheckCircle2, HelpCircle, RotateCcw, XCircle, Zap, Heart,
  ExternalLink, ArrowLeftRight, Sparkles, Layers, Info,
  AlertTriangle, Shield, Eye, EyeOff, ChevronDown, Package
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getAllImages, getImagePath, ROOMS, STYLES, BUDGETS, MODELS } from "@/lib/data";
import type { Room, Style, Budget, Model } from "@/lib/data";
import { getMarkersForImage } from "@/lib/markers";
import type { ImageMarker, ValidationStatus, Confidence } from "@/lib/types";
import { useReview } from "@/contexts/ReviewContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { toast } from "sonner";

type ReviewStatus = "pending" | "approved" | "maybe" | "regenerate" | "rejected";

function parseImageId(imageId: string) {
  const parts = imageId.split("_");
  return {
    room: parts[0] as Room,
    style: parts[1] as Style,
    budget: parts[2] as Budget,
    model: parts[3] as Model,
  };
}

// Validation badge component
function ValidationBadge({ status }: { status: ValidationStatus }) {
  const config: Record<ValidationStatus, { label: string; color: string; icon: typeof Shield }> = {
    verified: { label: "Verified", color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30", icon: Shield },
    estimated: { label: "Estimated", color: "bg-amber-500/20 text-amber-300 border-amber-500/30", icon: AlertTriangle },
    placeholder: { label: "Placeholder", color: "bg-red-500/20 text-red-300 border-red-500/30", icon: AlertTriangle },
    needs_replacement: { label: "Replace", color: "bg-purple-500/20 text-purple-300 border-purple-500/30", icon: ArrowLeftRight },
  };
  const c = config[status];
  const Icon = c.icon;
  return (
    <span className={cn("inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-medium border", c.color)}>
      <Icon className="h-2.5 w-2.5" />
      {c.label}
    </span>
  );
}

// Confidence indicator
function ConfidenceDot({ confidence }: { confidence: Confidence }) {
  const colors: Record<Confidence, string> = {
    high: "bg-emerald-400",
    medium: "bg-amber-400",
    low: "bg-red-400",
  };
  return <span className={cn("h-1.5 w-1.5 rounded-full", colors[confidence])} title={`${confidence} confidence`} />;
}

export default function ImageReview() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const imageId = id || "";
  const parsed = parseImageId(imageId);

  const allImages = useMemo(() => getAllImages(), []);
  const getImageId = (img: { room: Room; style: Style; budget: Budget; model: Model }) => `${img.room}_${img.style}_${img.budget}_${img.model}`;
  const currentIndex = useMemo(() => allImages.findIndex((img) => getImageId(img) === imageId), [allImages, imageId]);
  const imagePath = useMemo(() => getImagePath(parsed.room, parsed.style, parsed.budget, parsed.model), [parsed]);
  const markers = useMemo(() => getMarkersForImage(imageId), [imageId]);

  const { getReview, setStatus: setReviewStatus, setNotes: setReviewNotes } = useReview();
  const { addItem } = useWishlist();
  const review = getReview(imageId);

  // UI State
  const [showMarkers, setShowMarkers] = useState(true);
  const [showProductRail, setShowProductRail] = useState(true);
  const [showNotes, setShowNotes] = useState(false);
  const [activeMarker, setActiveMarker] = useState<ImageMarker | null>(null);
  const [noteText, setNoteText] = useState(review.notes || "");
  const [replaceMode, setReplaceMode] = useState(false);
  const [mobilePanel, setMobilePanel] = useState<"none" | "products" | "notes" | "info">("none");

  // Sync notes when image changes
  useEffect(() => {
    setNoteText(review.notes || "");
    setActiveMarker(null);
    setReplaceMode(false);
    setMobilePanel("none");
  }, [imageId]);

  // Navigation
  const navigatePrev = useCallback(() => {
    if (currentIndex > 0) navigate(`/image/${getImageId(allImages[currentIndex - 1])}`);
  }, [currentIndex, allImages, navigate]);

  const navigateNext = useCallback(() => {
    if (currentIndex < allImages.length - 1) navigate(`/image/${getImageId(allImages[currentIndex + 1])}`);
  }, [currentIndex, allImages, navigate]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;
      switch (e.key) {
        case "ArrowLeft": navigatePrev(); break;
        case "ArrowRight": navigateNext(); break;
        case "m": case "M": setShowMarkers(p => !p); break;
        case "p": case "P": setShowProductRail(p => !p); break;
        case "n": case "N": setShowNotes(p => !p); break;
        case "r": case "R": setReplaceMode(p => !p); break;
        case "1": handleSetStatus("approved"); break;
        case "2": handleSetStatus("maybe"); break;
        case "3": handleSetStatus("regenerate"); break;
        case "4": handleSetStatus("rejected"); break;
        case "Escape": navigate("/gallery"); break;
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [navigatePrev, navigateNext]);

  const handleSetStatus = (s: ReviewStatus) => {
    setReviewStatus(imageId, s);
    toast.success(`Marked as ${s}`);
  };

  const handleSaveNotes = () => {
    setReviewNotes(imageId, noteText);
    toast.success("Notes saved");
  };

  // Status button configs
  const statusButtons = [
    { status: "approved" as ReviewStatus, icon: CheckCircle2, label: "Approve", color: "emerald", key: "1" },
    { status: "maybe" as ReviewStatus, icon: HelpCircle, label: "Maybe", color: "amber", key: "2" },
    { status: "regenerate" as ReviewStatus, icon: RotateCcw, label: "Regen", color: "orange", key: "3" },
    { status: "rejected" as ReviewStatus, icon: XCircle, label: "Reject", color: "red", key: "4" },
  ];

  const colorMap: Record<string, string> = {
    emerald: "text-emerald-400 hover:bg-emerald-500/20",
    amber: "text-amber-400 hover:bg-amber-500/20",
    orange: "text-orange-400 hover:bg-orange-500/20",
    red: "text-red-400 hover:bg-red-500/20",
  };

  const activeColorMap: Record<string, string> = {
    emerald: "text-emerald-400 bg-emerald-500/20 ring-1 ring-emerald-500/40",
    amber: "text-amber-400 bg-amber-500/20 ring-1 ring-amber-500/40",
    orange: "text-orange-400 bg-orange-500/20 ring-1 ring-orange-500/40",
    red: "text-red-400 bg-red-500/20 ring-1 ring-red-500/40",
  };

  // Count verified vs placeholder markers
  const verifiedCount = markers.filter(m => m.validationStatus === "verified").length;
  const estimatedCount = markers.filter(m => m.validationStatus === "estimated").length;
  const placeholderCount = markers.filter(m => m.validationStatus === "placeholder").length;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#0f0f0f]">
      {/* Top Bar */}
      <div className="shrink-0 flex items-center justify-between px-3 sm:px-5 py-2.5 bg-[#1a1a1a]/95 backdrop-blur-xl border-b border-white/[0.06]">
        {/* Left: Back + Image Info */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => navigate("/gallery")}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-white/50 hover:text-white hover:bg-white/[0.06] transition-all"
          >
            <ChevronLeft className="h-4.5 w-4.5" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-semibold text-white truncate">
                {ROOMS[parsed.room]?.label}
              </h1>
              <span className="hidden sm:inline-flex px-2 py-0.5 rounded-md bg-white/[0.06] text-[10px] font-medium text-white/60">
                {STYLES[parsed.style]?.label}
              </span>
              <span className="hidden sm:inline-flex px-2 py-0.5 rounded-md bg-white/[0.06] text-[10px] font-medium text-white/60">
                {BUDGETS[parsed.budget]?.label}
              </span>
              <span className="hidden sm:inline-flex px-2 py-0.5 rounded-md bg-white/[0.06] text-[10px] font-medium text-white/60">
                {MODELS[parsed.model]?.label}
              </span>
            </div>
            <p className="text-[11px] text-white/40 mt-0.5 hidden sm:block">
              {currentIndex + 1} of {allImages.length}
            </p>
          </div>
        </div>

        {/* Center: Status Buttons */}
        <div className="hidden md:flex items-center gap-1 bg-white/[0.04] rounded-xl px-2 py-1.5">
          {statusButtons.map(({ status, icon: Icon, label, color, key }) => (
            <button
              key={status}
              onClick={() => handleSetStatus(status)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150",
                review.status === status ? activeColorMap[color] : `text-white/50 ${colorMap[color]}`
              )}
              title={`${label} (${key})`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">{label}</span>
            </button>
          ))}
        </div>

        {/* Right: Tool Buttons */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setReplaceMode(!replaceMode)}
            className={cn(
              "hidden sm:flex h-8 items-center gap-1.5 px-2.5 rounded-lg text-xs font-medium transition-all",
              replaceMode
                ? "bg-purple-500/20 text-purple-300 ring-1 ring-purple-500/40"
                : "text-white/50 hover:text-white hover:bg-white/[0.06]"
            )}
            title="Replace Mode (R)"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Replace</span>
          </button>
          <button
            onClick={() => setShowMarkers(!showMarkers)}
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-lg transition-all",
              showMarkers ? "bg-white/[0.08] text-white" : "text-white/40 hover:text-white hover:bg-white/[0.06]"
            )}
            title="Toggle markers (M)"
          >
            <MapPin className="h-4 w-4" />
          </button>
          <button
            onClick={() => setShowProductRail(!showProductRail)}
            className={cn(
              "hidden sm:flex h-8 w-8 items-center justify-center rounded-lg transition-all",
              showProductRail ? "bg-white/[0.08] text-white" : "text-white/40 hover:text-white hover:bg-white/[0.06]"
            )}
            title="Products (P)"
          >
            <Package className="h-4 w-4" />
          </button>
          <button
            onClick={() => setShowNotes(!showNotes)}
            className={cn(
              "hidden sm:flex h-8 w-8 items-center justify-center rounded-lg transition-all",
              showNotes ? "bg-white/[0.08] text-white" : "text-white/40 hover:text-white hover:bg-white/[0.06]"
            )}
            title="Notes (N)"
          >
            <StickyNote className="h-4 w-4" />
          </button>
          <div className="w-px h-5 bg-white/10 mx-1 hidden sm:block" />
          <button
            onClick={() => navigate("/gallery")}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-white/40 hover:text-white hover:bg-white/[0.06] transition-all"
            title="Close (Esc)"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Image Area */}
        <div className="flex-1 relative flex items-center justify-center p-2 sm:p-6">
          {/* Navigation arrows */}
          {currentIndex > 0 && (
            <button
              onClick={navigatePrev}
              className="absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 z-10 flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-black/40 hover:bg-black/60 text-white/70 hover:text-white transition-all backdrop-blur-md border border-white/[0.06]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
          {currentIndex < allImages.length - 1 && (
            <button
              onClick={navigateNext}
              className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 z-10 flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-black/40 hover:bg-black/60 text-white/70 hover:text-white transition-all backdrop-blur-md border border-white/[0.06]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}

          {/* Image with markers */}
          <div className="relative max-w-full max-h-full group">
            <img
              src={imagePath}
              alt={`${ROOMS[parsed.room]?.label} - ${STYLES[parsed.style]?.label}`}
              className="max-w-full max-h-[calc(100vh-7rem)] object-contain rounded-xl shadow-2xl"
            />

            {/* Replace mode overlay */}
            {replaceMode && (
              <div className="absolute inset-0 rounded-xl border-2 border-purple-500/50 pointer-events-none">
                <div className="absolute top-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-purple-500/90 text-white text-xs font-medium backdrop-blur-sm">
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  Replace Mode — Click a marker to swap
                </div>
              </div>
            )}

            {/* Markers overlay */}
            {showMarkers && markers.length > 0 && (
              <div className="absolute inset-0">
                {markers.map((marker) => {
                  const isActive = activeMarker?.id === marker.id;
                  const isPlaceholder = marker.validationStatus === "placeholder";
                  const isSmart = marker.isSmartItem;

                  return (
                    <button
                      key={marker.id}
                      onClick={() => setActiveMarker(isActive ? null : marker)}
                      className={cn(
                        "absolute flex items-center justify-center rounded-full transition-all duration-200 z-10",
                        "w-7 h-7 sm:w-7 sm:h-7 text-[10px] font-bold shadow-lg",
                        isActive
                          ? "scale-125 ring-2 ring-white/60"
                          : "hover:scale-110",
                        // Color based on state
                        isPlaceholder
                          ? "bg-red-500/90 border-2 border-red-300/60 text-white"
                          : isSmart
                          ? "bg-blue-500/90 border-2 border-blue-300/60 text-white"
                          : replaceMode
                          ? "bg-purple-500/90 border-2 border-purple-300/60 text-white animate-pulse"
                          : "bg-amber-500/90 border-2 border-amber-300/60 text-white"
                      )}
                      style={{
                        left: `${marker.xPercent}%`,
                        top: `${marker.yPercent}%`,
                        transform: `translate(-50%, -50%)${isActive ? " scale(1.25)" : ""}`,
                      }}
                      title={marker.label}
                    >
                      {marker.markerNumber}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Active marker detail card - Desktop */}
          <AnimatePresence>
            {activeMarker && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="hidden sm:block absolute bottom-6 left-1/2 -translate-x-1/2 w-[380px] bg-[#1e1e1e]/95 backdrop-blur-xl border border-white/[0.08] rounded-2xl shadow-2xl z-20 overflow-hidden"
              >
                {/* Header */}
                <div className="flex items-start justify-between p-4 pb-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className={cn(
                      "flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-white shrink-0",
                      activeMarker.isSmartItem ? "bg-blue-500" : activeMarker.validationStatus === "placeholder" ? "bg-red-500" : "bg-amber-500"
                    )}>
                      {activeMarker.markerNumber}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{activeMarker.label}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[11px] text-white/50">{activeMarker.category}</span>
                        <ConfidenceDot confidence={activeMarker.confidence} />
                        <ValidationBadge status={activeMarker.validationStatus} />
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveMarker(null)}
                    className="flex h-6 w-6 items-center justify-center rounded-md hover:bg-white/10 text-white/40 transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Price section */}
                <div className="px-4 pb-3">
                  {activeMarker.validationStatus === "verified" && activeMarker.price ? (
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-bold text-emerald-400">${activeMarker.price}</span>
                      {activeMarker.retailer && (
                        <span className="text-xs text-white/40">at {activeMarker.retailer}</span>
                      )}
                    </div>
                  ) : activeMarker.estimatedPriceRange ? (
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-medium text-amber-400">
                        {activeMarker.estimatedPriceRange}
                      </span>
                      <span className="text-[10px] text-white/40 italic">estimated range</span>
                    </div>
                  ) : (
                    <span className="text-xs text-white/40 italic">Price not verified</span>
                  )}
                </div>

                {/* Smart item badge */}
                {activeMarker.isSmartItem && (
                  <div className="mx-4 mb-3 flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
                    <Zap className="h-3.5 w-3.5 text-blue-400" />
                    <span className="text-[11px] text-blue-300 font-medium">Smart Home Item — HomeKit Compatible</span>
                  </div>
                )}

                {/* Note if present */}
                {activeMarker.note && (
                  <div className="mx-4 mb-3 px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.06]">
                    <p className="text-[11px] text-white/60 italic">{activeMarker.note}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2 p-4 pt-3 border-t border-white/[0.06]">
                  <button
                    onClick={() => {
                      addItem({
                        productId: activeMarker.productId || activeMarker.id,
                        name: activeMarker.label,
                        store: activeMarker.retailer || "",
                        price: activeMarker.price || 0,
                        url: "",
                        room: parsed.room,
                        style: parsed.style,
                        budget: parsed.budget,
                        category: activeMarker.category,
                        isSmart: activeMarker.isSmartItem,
                      });
                      toast.success("Added to wishlist");
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-white text-xs font-medium transition-all"
                  >
                    <Heart className="h-3.5 w-3.5" /> Wishlist
                  </button>
                  {replaceMode && (
                    <button
                      onClick={() => toast.info("Replace workflow coming soon — will show alternatives for this slot")}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 text-xs font-medium transition-all border border-purple-500/30"
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5" /> Replace
                    </button>
                  )}
                  <button
                    onClick={() => toast.info("Generate variant coming soon")}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-white text-xs font-medium transition-all"
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Generate
                  </button>
                  {activeMarker.productId && (
                    <button
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-white text-xs font-medium transition-all ml-auto"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> View
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Active marker - Mobile Bottom Sheet */}
          <AnimatePresence>
            {activeMarker && (
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="sm:hidden fixed bottom-0 left-0 right-0 bg-[#1e1e1e] border-t border-white/[0.08] rounded-t-2xl z-30 max-h-[60vh] overflow-y-auto"
              >
                <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mt-3" />
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    <span className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white shrink-0",
                      activeMarker.isSmartItem ? "bg-blue-500" : "bg-amber-500"
                    )}>
                      {activeMarker.markerNumber}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-base font-semibold text-white">{activeMarker.label}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-white/50">{activeMarker.category}</span>
                        <ValidationBadge status={activeMarker.validationStatus} />
                      </div>
                      {activeMarker.price && activeMarker.validationStatus === "verified" ? (
                        <p className="text-lg font-bold text-emerald-400 mt-2">${activeMarker.price}</p>
                      ) : activeMarker.estimatedPriceRange ? (
                        <p className="text-sm font-medium text-amber-400 mt-2">
                          {activeMarker.estimatedPriceRange}
                          <span className="text-[10px] text-white/40 ml-2">estimated</span>
                        </p>
                      ) : null}
                      {activeMarker.retailer && (
                        <p className="text-xs text-white/40 mt-0.5">{activeMarker.retailer}</p>
                      )}
                    </div>
                    <button onClick={() => setActiveMarker(null)} className="text-white/40 p-1">
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  {activeMarker.isSmartItem && (
                    <div className="flex items-center gap-2 mt-3 px-3 py-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
                      <Zap className="h-4 w-4 text-blue-400" />
                      <span className="text-xs text-blue-300 font-medium">Smart Home Item</span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2 mt-4">
                    <button
                      onClick={() => {
                        addItem({
                          productId: activeMarker.productId || activeMarker.id,
                          name: activeMarker.label,
                          store: activeMarker.retailer || "",
                          price: activeMarker.price || 0,
                          url: "",
                          room: parsed.room,
                          style: parsed.style,
                          budget: parsed.budget,
                          category: activeMarker.category,
                          isSmart: activeMarker.isSmartItem,
                        });
                        toast.success("Added to wishlist");
                      }}
                      className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/[0.08] text-white text-sm font-medium"
                    >
                      <Heart className="h-4 w-4" /> Wishlist
                    </button>
                    <button
                      onClick={() => toast.info("Replace workflow coming soon")}
                      className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-purple-500/20 text-purple-300 text-sm font-medium border border-purple-500/30"
                    >
                      <ArrowLeftRight className="h-4 w-4" /> Replace
                    </button>
                    <button
                      onClick={() => toast.info("Generate variant coming soon")}
                      className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/[0.08] text-white text-sm font-medium"
                    >
                      <Sparkles className="h-4 w-4" /> Generate
                    </button>
                    <button className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/[0.08] text-white text-sm font-medium">
                      <ExternalLink className="h-4 w-4" /> View
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Product Rail - Desktop */}
        <AnimatePresence>
          {showProductRail && markers.length > 0 && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="hidden sm:flex flex-col border-l border-white/[0.06] bg-[#161616] overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-white/[0.06] shrink-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-white">Products ({markers.length})</p>
                  <div className="flex items-center gap-1.5 text-[10px]">
                    <span className="text-emerald-400">{verifiedCount} verified</span>
                    <span className="text-white/30">·</span>
                    <span className="text-amber-400">{estimatedCount} est.</span>
                    {placeholderCount > 0 && (
                      <>
                        <span className="text-white/30">·</span>
                        <span className="text-red-400">{placeholderCount} placeholder</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {markers.map((marker) => (
                  <button
                    key={marker.id}
                    onClick={() => setActiveMarker(activeMarker?.id === marker.id ? null : marker)}
                    className={cn(
                      "w-full text-left p-3 rounded-xl border transition-all duration-150",
                      activeMarker?.id === marker.id
                        ? "border-primary/40 bg-primary/[0.08] shadow-sm"
                        : "border-transparent bg-white/[0.03] hover:bg-white/[0.06]"
                    )}
                  >
                    <div className="flex items-start gap-2.5">
                      <span className={cn(
                        "flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white shrink-0 mt-0.5",
                        marker.isSmartItem ? "bg-blue-500" : marker.validationStatus === "placeholder" ? "bg-red-500" : "bg-amber-500"
                      )}>
                        {marker.markerNumber}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-medium text-white truncate">{marker.label}</p>
                          <ConfidenceDot confidence={marker.confidence} />
                        </div>
                        <p className="text-[10px] text-white/40 mt-0.5">{marker.category}</p>
                        <div className="flex items-center justify-between mt-1.5">
                          {marker.validationStatus === "verified" && marker.price ? (
                            <span className="text-xs font-semibold text-emerald-400">${marker.price}</span>
                          ) : marker.estimatedPriceRange ? (
                            <span className="text-[10px] text-amber-400">
                              {marker.estimatedPriceRange}
                            </span>
                          ) : (
                            <span className="text-[10px] text-white/30 italic">no price</span>
                          )}
                          <div className="flex items-center gap-1">
                            {marker.isSmartItem && <Zap className="h-3 w-3 text-blue-400" />}
                            {marker.isReplaceable && <ArrowLeftRight className="h-3 w-3 text-purple-400" />}
                          </div>
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Notes Panel - Desktop */}
        <AnimatePresence>
          {showNotes && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="hidden sm:flex flex-col border-l border-white/[0.06] bg-[#161616] overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-white/[0.06] shrink-0">
                <p className="text-sm font-semibold text-white">Notes</p>
              </div>
              <div className="flex-1 p-3 flex flex-col">
                <textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Add notes about this design..."
                  className="flex-1 bg-white/[0.04] border border-white/[0.08] rounded-xl p-3 text-sm text-white placeholder:text-white/30 resize-none focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
                />
                <button
                  onClick={handleSaveNotes}
                  className="mt-3 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                  Save Notes
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Bottom Action Bar */}
      <div className="sm:hidden shrink-0 flex items-center justify-between px-3 py-2.5 bg-[#1a1a1a] border-t border-white/[0.06]">
        <div className="flex items-center gap-0.5">
          {statusButtons.map(({ status, icon: Icon, color }) => (
            <button
              key={status}
              onClick={() => handleSetStatus(status)}
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl transition-all",
                review.status === status ? activeColorMap[color] : `text-white/40`
              )}
            >
              <Icon className="h-5 w-5" />
            </button>
          ))}
        </div>
        <div className="flex items-center gap-0.5">
          <button
            onClick={() => setMobilePanel(mobilePanel === "products" ? "none" : "products")}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-xl transition-all",
              mobilePanel === "products" ? "bg-white/[0.08] text-white" : "text-white/40"
            )}
          >
            <Package className="h-5 w-5" />
          </button>
          <button
            onClick={() => setMobilePanel(mobilePanel === "notes" ? "none" : "notes")}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-xl transition-all",
              mobilePanel === "notes" ? "bg-white/[0.08] text-white" : "text-white/40"
            )}
          >
            <StickyNote className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Mobile Product Rail Bottom Sheet */}
      <AnimatePresence>
        {mobilePanel === "products" && markers.length > 0 && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="sm:hidden fixed bottom-[52px] left-0 right-0 max-h-[50vh] bg-[#1a1a1a] border-t border-white/[0.08] rounded-t-2xl overflow-hidden z-20"
          >
            <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mt-3" />
            <div className="flex items-center justify-between px-4 py-2">
              <p className="text-sm font-semibold text-white">Products ({markers.length})</p>
              <button onClick={() => setMobilePanel("none")} className="text-white/40 p-1">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="overflow-y-auto max-h-[calc(50vh-4rem)] p-3 space-y-2">
              {markers.map((marker) => (
                <button
                  key={marker.id}
                  onClick={() => { setActiveMarker(marker); setMobilePanel("none"); }}
                  className="w-full text-left p-3 rounded-xl border border-white/[0.06] bg-white/[0.03] active:bg-white/[0.08] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className={cn(
                      "flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-white shrink-0",
                      marker.isSmartItem ? "bg-blue-500" : "bg-amber-500"
                    )}>
                      {marker.markerNumber}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-white truncate">{marker.label}</p>
                      <p className="text-[11px] text-white/40">{marker.category}</p>
                    </div>
                    {marker.validationStatus === "verified" && marker.price ? (
                      <span className="text-sm font-semibold text-emerald-400 shrink-0">${marker.price}</span>
                    ) : marker.estimatedPriceRange ? (
                      <span className="text-[11px] text-amber-400 shrink-0">{marker.estimatedPriceRange}</span>
                    ) : null}
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Notes Bottom Sheet */}
      <AnimatePresence>
        {mobilePanel === "notes" && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="sm:hidden fixed bottom-[52px] left-0 right-0 max-h-[50vh] bg-[#1a1a1a] border-t border-white/[0.08] rounded-t-2xl overflow-hidden z-20"
          >
            <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mt-3" />
            <div className="flex items-center justify-between px-4 py-2">
              <p className="text-sm font-semibold text-white">Notes</p>
              <button onClick={() => setMobilePanel("none")} className="text-white/40 p-1">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-4">
              <textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Add notes about this design..."
                className="w-full h-28 bg-white/[0.04] border border-white/[0.08] rounded-xl p-3 text-sm text-white placeholder:text-white/30 resize-none focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
              <button
                onClick={handleSaveNotes}
                className="mt-3 w-full px-4 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-medium"
              >
                Save Notes
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Keyboard shortcuts hint - desktop only */}
      <div className="hidden lg:flex absolute bottom-3 left-4 items-center gap-4 text-[10px] text-white/25 font-mono">
        <span>← → Navigate</span>
        <span>M Markers</span>
        <span>P Products</span>
        <span>N Notes</span>
        <span>R Replace</span>
        <span>1-4 Status</span>
        <span>Esc Close</span>
      </div>
    </div>
  );
}
