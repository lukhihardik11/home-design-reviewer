import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SMART_HOME_DATA } from "@/lib/smart-home";
import { ROOMS, type Room } from "@/lib/data";
import { useWishlist } from "@/contexts/WishlistContext";
import {
  Wifi, Zap, Shield, Thermometer, Droplets, Lock, Bell, Lightbulb,
  Gauge, Plug, ChevronDown, ChevronRight, ExternalLink, Heart, AlertTriangle,
  CheckCircle2
} from "lucide-react";
import { toast } from "sonner";
import type { BuyTiming } from "@/lib/types";

const CATEGORY_ICONS: Record<string, typeof Wifi> = {
  smart_switches: Zap,
  thermostat: Thermometer,
  leak_sensors: Droplets,
  smart_lock: Lock,
  smart_doorbell: Bell,
  outdoor_lights: Lightbulb,
  under_cabinet_lights: Lightbulb,
  garage_controller: Gauge,
  motion_sensors: Shield,
  smart_plugs: Plug,
};

const PROTOCOL_COLORS: Record<string, string> = {
  "Matter": "bg-blue-100 text-blue-700 border-blue-200",
  "Thread": "bg-purple-100 text-purple-700 border-purple-200",
  "Wi-Fi": "bg-green-100 text-green-700 border-green-200",
  "Zigbee": "bg-amber-100 text-amber-700 border-amber-200",
  "Z-Wave": "bg-red-100 text-red-700 border-red-200",
  "Bluetooth": "bg-cyan-100 text-cyan-700 border-cyan-200",
  "HomeKit": "bg-gray-100 text-gray-700 border-gray-200",
};

const PRIORITY_STYLES: Record<string, { label: string; color: string }> = {
  must_have: { label: "Must Have", color: "bg-emerald-100 text-emerald-700" },
  nice_to_have: { label: "Nice to Have", color: "bg-blue-100 text-blue-700" },
  wait_for_sale: { label: "Wait for Sale", color: "bg-amber-100 text-amber-700" },
};

const TIMING_LABELS: Record<BuyTiming, string> = {
  before_move: "Before Move",
  week_1: "Week 1",
  month_1: "Month 1",
  month_3: "Month 3",
  later: "Later",
};

export default function SmartHome() {
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const { addItem, isInWishlist } = useWishlist();

  // Group items by category
  const grouped = useMemo(() => {
    const map: Record<string, typeof SMART_HOME_DATA> = {};
    for (const item of SMART_HOME_DATA) {
      if (!map[item.category]) map[item.category] = [];
      map[item.category].push(item);
    }
    return map;
  }, []);

  // Summary stats
  const totalItems = SMART_HOME_DATA.length;
  const totalCost = SMART_HOME_DATA.reduce((s, i) => s + (i.price ?? 0), 0);
  const electricianRequired = SMART_HOME_DATA.filter(i => i.requiresElectrician).length;
  const mustHaveCount = SMART_HOME_DATA.filter(i => i.priority === "must_have").length;

  const toggleCategory = (cat: string) => {
    setExpandedCategory(prev => prev === cat ? null : cat);
  };

  const handleAddToWishlist = (item: typeof SMART_HOME_DATA[0]) => {
    addItem({
      productId: item.id,
      name: item.name,
      store: item.store,
      url: item.url || "",
      price: item.price ?? 0,
      room: item.room,
      style: "mi",
      budget: "mb",
      category: item.category,
      isSmart: true,
    });
    toast.success(`Added ${item.name} to wishlist`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-serif text-foreground">Smart Home Plan</h1>
        <p className="text-sm text-muted-foreground mt-1">Apple HomeKit ecosystem for 124 Crain Rd</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-card rounded-xl border border-border p-4">
          <p className="text-2xl font-semibold text-foreground">{totalItems}</p>
          <p className="text-xs text-muted-foreground mt-0.5">Total Items</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4">
          <p className="text-2xl font-semibold text-primary font-mono">
            ${totalCost.toLocaleString()}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">Estimated Cost</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4">
          <p className="text-2xl font-semibold text-amber-600">{electricianRequired}</p>
          <p className="text-xs text-muted-foreground mt-0.5">Electrician Needed</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4">
          <p className="text-2xl font-semibold text-emerald-600">{mustHaveCount}</p>
          <p className="text-xs text-muted-foreground mt-0.5">Must Have</p>
        </div>
      </div>

      {/* Category Grid */}
      <div className="space-y-3">
        {Object.entries(grouped).map(([category, items]) => {
          const Icon = CATEGORY_ICONS[category] || Wifi;
          const isExpanded = expandedCategory === category;
          const catCost = items.reduce((s, i) => s + (i.price ?? 0), 0);
          const catElectrician = items.filter(i => i.requiresElectrician).length;

          return (
            <div key={category} className="bg-card rounded-xl border border-border overflow-hidden">
              {/* Category Header */}
              <button
                onClick={() => toggleCategory(category)}
                className="w-full p-4 flex items-center gap-3 text-left hover:bg-secondary/30 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-foreground capitalize">
                    {category.replace(/_/g, " ")}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {items.length} items · ${catCost.toLocaleString()}
                    {catElectrician > 0 && ` · ${catElectrician} need electrician`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center gap-1">
                    {items.map((item, i) => (
                      <div
                        key={i}
                        className={`w-2 h-2 rounded-full ${
                          isInWishlist(item.id) ? "bg-emerald-500" : "bg-secondary"
                        }`}
                      />
                    ))}
                  </div>
                  {isExpanded ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
                </div>
              </button>

              {/* Expanded Items */}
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
                      {items.map(item => (
                        <div key={item.id} className="p-4 hover:bg-secondary/20 transition-colors">
                          <div className="flex items-start gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="text-sm font-medium text-foreground">{item.name}</h4>
                                {item.url && (
                                  <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary">
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>

                              {/* Badges */}
                              <div className="flex flex-wrap gap-1.5 mt-2">
                                {item.protocols.map(p => (
                                  <span key={p} className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${PROTOCOL_COLORS[p] || "bg-gray-100 text-gray-600 border-gray-200"}`}>
                                    {p}
                                  </span>
                                ))}
                                <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${PRIORITY_STYLES[item.priority]?.color || ""}`}>
                                  {PRIORITY_STYLES[item.priority]?.label}
                                </span>
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground font-medium">
                                  {TIMING_LABELS[item.buyTiming]}
                                </span>
                              </div>

                              {/* Warnings */}
                              <div className="flex flex-wrap gap-2 mt-2">
                                {item.requiresElectrician && (
                                  <span className="flex items-center gap-1 text-[10px] text-amber-700">
                                    <AlertTriangle className="w-3 h-3" /> Electrician Required
                                  </span>
                                )}
                                {item.neutralWireRequired && (
                                  <span className="flex items-center gap-1 text-[10px] text-orange-700">
                                    <Zap className="w-3 h-3" /> Neutral Wire Required
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Price & Actions */}
                            <div className="text-right shrink-0">
                              <p className="text-sm font-mono font-medium text-foreground">${item.price}</p>
                              <p className="text-[10px] text-muted-foreground">{item.store}</p>
                              <button
                                onClick={() => handleAddToWishlist(item)}
                                disabled={isInWishlist(item.id)}
                                className={`mt-2 p-1.5 rounded-md transition-colors ${
                                  isInWishlist(item.id)
                                    ? "text-emerald-500"
                                    : "text-muted-foreground hover:text-primary hover:bg-primary/10"
                                }`}
                              >
                                {isInWishlist(item.id) ? (
                                  <CheckCircle2 className="w-4 h-4" />
                                ) : (
                                  <Heart className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Installation Timeline */}
      <div className="bg-card rounded-xl border border-border p-4">
        <h3 className="text-sm font-medium text-foreground mb-3">Installation Timeline</h3>
        <div className="space-y-3">
          {Object.entries(TIMING_LABELS).map(([timing, label]) => {
            const timingItems = SMART_HOME_DATA.filter(i => i.buyTiming === timing);
            if (timingItems.length === 0) return null;
            const timingCost = timingItems.reduce((s, i) => s + (i.price ?? 0), 0);
            return (
              <div key={timing} className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-primary shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">{label}</span>
                    <span className="text-xs font-mono text-muted-foreground">${timingCost.toLocaleString()} · {timingItems.length} items</span>
                  </div>
                  <div className="w-full h-1.5 bg-secondary rounded-full mt-1 overflow-hidden">
                    <div className="h-full bg-primary/60 rounded-full" style={{ width: `${(timingItems.length / totalItems) * 100}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
