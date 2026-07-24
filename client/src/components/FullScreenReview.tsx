import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useReview } from "@/contexts/ReviewContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { ROOMS, STYLES, BUDGETS, MODELS, getImagePath, type Room, type Style, type Budget, type Model } from "@/lib/data";
import { getMarkersForImage } from "@/lib/markers";
import type { ReviewStatus, ImageMarker } from "@/lib/types";
import {
  X, ChevronLeft, ChevronRight, CheckCircle2, HelpCircle, RotateCcw,
  XCircle, Heart, ShoppingBag, MessageSquare, Keyboard, ExternalLink
} from "lucide-react";
import { toast } from "sonner";

interface FullScreenReviewProps {
  imageId: string;
  onClose: () => void;
  allImages: Array<{ room: string; style: string; budget: string; model: string; path: string }>;
  onNavigate: (id: string) => void;
}

const STATUS_BUTTONS: Array<{ status: ReviewStatus; icon: typeof CheckCircle2; label: string; color: string; bg: string; key: string }> = [
  { status: "approved", icon: CheckCircle2, label: "Approve", color: "text-emerald-400", bg: "hover:bg-emerald-500/20", key: "1" },
  { status: "maybe", icon: HelpCircle, label: "Maybe", color: "text-amber-400", bg: "hover:bg-amber-500/20", key: "2" },
  { status: "regenerate", icon: RotateCcw, label: "Regenerate", color: "text-blue-400", bg: "hover:bg-blue-500/20", key: "3" },
  { status: "rejected", icon: XCircle, label: "Reject", color: "text-red-400", bg: "hover:bg-red-500/20", key: "4" },
];

export default function FullScreenReview({ imageId, onClose, allImages, onNavigate }: FullScreenReviewProps) {
  const { getReview, setStatus, setNotes } = useReview();
  const { addItem, isInWishlist } = useWishlist();
  const review = getReview(imageId);

  const [parts] = useState(() => imageId.split("_"));
  const room = parts[0] as Room;
  const style = parts[1] as Style;
  const budget = parts[2] as Budget;
  const model = parts[3] as Model;

  const [showNotes, setShowNotes] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [noteText, setNoteText] = useState(review.notes);
  const [showMarkers, setShowMarkers] = useState(true);
  const noteRef = useRef<HTMLTextAreaElement>(null);

  const markers = getMarkersForImage(`${room}_${style}_${budget}_${model}`);
  const imagePath = getImagePath(room, style, budget, model);

  const currentIdx = allImages.findIndex(img =>
    `${img.room}_${img.style}_${img.budget}_${img.model}` === imageId
  );

  // Sync note text when imageId changes
  useEffect(() => {
    const r = getReview(imageId);
    setNoteText(r.notes);
  }, [imageId, getReview]);

  const goNext = useCallback(() => {
    if (currentIdx < allImages.length - 1) {
      const next = allImages[currentIdx + 1];
      onNavigate(`${next.room}_${next.style}_${next.budget}_${next.model}`);
    }
  }, [currentIdx, allImages, onNavigate]);

  const goPrev = useCallback(() => {
    if (currentIdx > 0) {
      const prev = allImages[currentIdx - 1];
      onNavigate(`${prev.room}_${prev.style}_${prev.budget}_${prev.model}`);
    }
  }, [currentIdx, allImages, onNavigate]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;
      switch (e.key) {
        case "Escape": onClose(); break;
        case "ArrowLeft": goPrev(); break;
        case "ArrowRight": goNext(); break;
        case "1": setStatus(imageId, "approved"); toast.success("Approved"); break;
        case "2": setStatus(imageId, "maybe"); toast("Marked as Maybe"); break;
        case "3": setStatus(imageId, "regenerate"); toast("Marked for Regeneration"); break;
        case "4": setStatus(imageId, "rejected"); toast("Rejected"); break;
        case "n": setShowNotes(p => !p); break;
        case "m": setShowMarkers(p => !p); break;
        case "?": setShowShortcuts(p => !p); break;
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [imageId, onClose, goNext, goPrev, setStatus]);

  const saveNote = () => {
    setNotes(imageId, noteText);
    toast.success("Note saved");
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-[#1a1a1f] flex flex-col"
    >
      {/* Top Bar */}
      <div className="h-12 flex items-center justify-between px-4 bg-[#222228] border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={onClose} className="p-1.5 rounded-md hover:bg-white/10 text-white/70 hover:text-white">
            <X className="w-5 h-5" />
          </button>
          <div className="hidden sm:flex items-center gap-2 text-sm">
            <span className="text-white font-medium">{ROOMS[room]?.label}</span>
            <span className="text-white/40">·</span>
            <span className="text-white/70">{STYLES[style]?.label}</span>
            <span className="text-white/40">·</span>
            <span className="text-white/70">{BUDGETS[budget]?.range}</span>
            <span className="text-white/40">·</span>
            <span className="text-white/70">{MODELS[model]?.label}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Status buttons */}
          {STATUS_BUTTONS.map(btn => (
            <button
              key={btn.status}
              onClick={() => { setStatus(imageId, btn.status); toast.success(`${btn.label}d`); }}
              className={`p-2 rounded-md transition-colors ${btn.bg} ${
                review.status === btn.status ? "bg-white/15 ring-1 ring-white/30" : ""
              }`}
              title={`${btn.label} (${btn.key})`}
            >
              <btn.icon className={`w-4 h-4 ${btn.color}`} />
            </button>
          ))}

          <div className="w-px h-6 bg-white/10 mx-1" />

          <button
            onClick={() => setShowNotes(p => !p)}
            className={`p-2 rounded-md hover:bg-white/10 ${showNotes ? "bg-white/15 text-amber-400" : "text-white/60"}`}
            title="Notes (N)"
          >
            <MessageSquare className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowMarkers(p => !p)}
            className={`p-2 rounded-md hover:bg-white/10 ${showMarkers ? "bg-white/15 text-primary" : "text-white/60"}`}
            title="Markers (M)"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowShortcuts(p => !p)}
            className="p-2 rounded-md hover:bg-white/10 text-white/60"
            title="Shortcuts (?)"
          >
            <Keyboard className="w-4 h-4" />
          </button>

          <span className="text-xs text-white/40 ml-2">
            {currentIdx + 1}/{allImages.length}
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Image Area */}
        <div className="flex-1 relative flex items-center justify-center p-4">
          {/* Navigation arrows */}
          {currentIdx > 0 && (
            <button
              onClick={goPrev}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/70 hover:text-white transition-colors z-10"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          {currentIdx < allImages.length - 1 && (
            <button
              onClick={goNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/70 hover:text-white transition-colors z-10"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}

          {/* Image with markers */}
          <div className="relative max-w-full max-h-full">
            <img
              src={imagePath}
              alt={imageId}
              className="max-h-[calc(100vh-7rem)] max-w-full object-contain rounded-lg"
            />
            {/* Product markers */}
            {showMarkers && markers.map((marker, idx) => (
              <MarkerDot key={idx} marker={marker} index={idx + 1} />
            ))}
          </div>
        </div>

        {/* Product Rail (right side) */}
        {showMarkers && markers.length > 0 && (
          <div className="w-72 bg-[#222228] border-l border-white/10 overflow-y-auto shrink-0 hidden lg:block">
            <div className="p-3 border-b border-white/10">
              <h3 className="text-sm font-medium text-white">Products in View</h3>
              <p className="text-xs text-white/50 mt-0.5">{markers.length} items identified</p>
            </div>
            <div className="p-2 space-y-1.5">
              {markers.map((marker, idx) => (
                <div key={idx} className="p-2.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                  <div className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-primary/80 text-[10px] font-bold flex items-center justify-center text-white shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-white truncate">{marker.label}</p>
                      <p className="text-[11px] text-white/50">{marker.category}</p>
                      {marker.price && (
                        <p className="text-xs text-primary mt-0.5">{marker.price}</p>
                      )}
                      <div className="flex items-center gap-1 mt-1">
                        <span className="text-[10px] text-white/40">${marker.price}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        addItem({
                          productId: marker.productId,
                          name: marker.label,
                          store: marker.category,
                          url: "",
                          price: marker.price ?? 0,
                          room,
                          style,
                          budget,
                          category: marker.category,
                          isSmart: marker.isSmartItem,
                        });
                        toast.success("Added to wishlist");
                      }}
                      className="p-1 rounded hover:bg-white/10 text-white/40 hover:text-white shrink-0"
                    >
                      <Heart className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Notes Panel */}
        <AnimatePresence>
          {showNotes && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 300, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-[#222228] border-l border-white/10 overflow-hidden shrink-0 flex flex-col"
            >
              <div className="p-3 border-b border-white/10">
                <h3 className="text-sm font-medium text-white">Notes</h3>
              </div>
              <div className="flex-1 p-3">
                <textarea
                  ref={noteRef}
                  value={noteText}
                  onChange={e => setNoteText(e.target.value)}
                  placeholder="Add your thoughts about this design..."
                  className="w-full h-full bg-white/5 border border-white/10 rounded-lg p-3 text-sm text-white/90 placeholder:text-white/30 resize-none focus:outline-none focus:ring-1 focus:ring-primary/50"
                />
              </div>
              <div className="p-3 border-t border-white/10">
                <button
                  onClick={saveNote}
                  className="w-full py-2 rounded-lg bg-primary/80 hover:bg-primary text-white text-sm font-medium transition-colors"
                >
                  Save Note
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Keyboard shortcuts overlay */}
      <AnimatePresence>
        {showShortcuts && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 flex items-center justify-center z-50"
            onClick={() => setShowShortcuts(false)}
          >
            <div className="bg-[#2a2a30] rounded-xl p-6 max-w-sm w-full mx-4 border border-white/10">
              <h3 className="text-white font-medium mb-4">Keyboard Shortcuts</h3>
              <div className="space-y-2 text-sm">
                {[
                  ["←/→", "Previous / Next image"],
                  ["1", "Approve"],
                  ["2", "Maybe"],
                  ["3", "Regenerate"],
                  ["4", "Reject"],
                  ["N", "Toggle notes"],
                  ["M", "Toggle markers"],
                  ["?", "Show shortcuts"],
                  ["Esc", "Close review"],
                ].map(([key, desc]) => (
                  <div key={key} className="flex items-center justify-between">
                    <span className="text-white/60">{desc}</span>
                    <kbd className="px-2 py-0.5 rounded bg-white/10 text-white/80 text-xs font-mono">{key}</kbd>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function MarkerDot({ marker, index }: { marker: ImageMarker; index: number }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="absolute z-10"
      style={{ left: `${marker.xPercent}%`, top: `${marker.yPercent}%`, transform: "translate(-50%, -50%)" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="w-6 h-6 rounded-full bg-primary/90 border-2 border-white shadow-lg flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
        <span className="text-[10px] font-bold text-white">{index}</span>
      </div>
      {hovered && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 rounded-lg bg-white shadow-lg whitespace-nowrap z-20">
          <p className="text-xs font-medium text-gray-900">{marker.label}</p>
          <p className="text-[11px] text-gray-500">${marker.price}</p>
        </div>
      )}
    </div>
  );
}
