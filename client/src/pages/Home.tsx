import { Link } from "wouter";
import { motion } from "framer-motion";
import { useReview } from "@/contexts/ReviewContext";
import { ROOMS, STYLES, BUDGETS } from "@/lib/data";
import {
  Images, GitCompareArrows, ShoppingBag, Cpu, ArrowRight, ArrowUpRight,
  CheckCircle2, HelpCircle, RotateCcw, XCircle, Clock, TrendingUp,
  Layers, Palette, DollarSign,
} from "lucide-react";

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.23, 1, 0.32, 1] as const } },
};

export default function Home() {
  const { getStatusCounts } = useReview();
  const counts = getStatusCounts();
  const reviewed = 144 - counts.pending;
  const progress = (reviewed / 144) * 100;

  const metrics = [
    { label: "Total Designs", value: "144", sub: "8 rooms · 3 styles · 2 models", icon: Layers },
    { label: "Products", value: "486", sub: "Real shopping links", icon: ShoppingBag },
    { label: "Smart Home", value: "47", sub: "Apple HomeKit items", icon: Cpu },
    { label: "Reviewed", value: `${reviewed}`, sub: `${counts.pending} remaining`, icon: TrendingUp },
  ];

  const statusItems = [
    { label: "Approved", count: counts.approved, icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-100" },
    { label: "Maybe", count: counts.maybe, icon: HelpCircle, color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-100" },
    { label: "Regen", count: counts.regenerate, icon: RotateCcw, color: "text-sky-600", bg: "bg-sky-50", border: "border-sky-100" },
    { label: "Rejected", count: counts.rejected, icon: XCircle, color: "text-red-500", bg: "bg-red-50", border: "border-red-100" },
    { label: "Pending", count: counts.pending, icon: Clock, color: "text-foreground/50", bg: "bg-muted/60", border: "border-border/60" },
  ];

  const quickActions = [
    { label: "Continue Review", desc: "Pick up where you left off", icon: Images, href: "/gallery", accent: "from-primary/10 to-primary/5" },
    { label: "Model Comparison", desc: "GPT vs Banana Pro verdicts", icon: GitCompareArrows, href: "/compare", accent: "from-violet-500/10 to-violet-500/5" },
    { label: "Smart Home Plan", desc: "47 items, HomeKit ecosystem", icon: Cpu, href: "/smart-home", accent: "from-emerald-500/10 to-emerald-500/5" },
    { label: "Shopping List", desc: "486 products with real links", icon: ShoppingBag, href: "/products", accent: "from-amber-500/10 to-amber-500/5" },
  ];

  const rooms = Object.entries(ROOMS) as [string, typeof ROOMS[keyof typeof ROOMS]][];

  return (
    <motion.div variants={stagger} initial="hidden" animate="visible" className="space-y-10">
      {/* Hero Header */}
      <motion.div variants={fadeUp} className="relative overflow-hidden rounded-2xl border border-border/50 bg-gradient-to-br from-card via-card to-secondary/30">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-gradient-to-bl from-accent/8 via-primary/4 to-transparent rounded-full blur-3xl -translate-y-1/3 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-[200px] h-[200px] bg-gradient-to-tr from-primary/5 to-transparent rounded-full blur-2xl translate-y-1/3 -translate-x-1/4" />
        <div className="relative p-7 lg:p-10">
          <div className="flex items-center gap-2 mb-4">
            <div className="h-px flex-1 max-w-[40px] bg-accent/60" />
            <span className="text-[10px] font-semibold text-accent uppercase tracking-[0.12em]">Design Review Dashboard</span>
          </div>
          <h1 className="text-foreground mb-3">
            124 Crain Rd Redesign
          </h1>
          <p className="text-muted-foreground text-sm lg:text-[15px] max-w-lg leading-relaxed">
            Review AI-generated interior designs across 8 rooms, compare models, build your shopping list, and plan your smart home ecosystem.
          </p>
          {/* Progress */}
          <div className="mt-7 max-w-sm">
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-xs font-medium text-foreground/60">Review Progress</span>
              <span className="text-sm font-bold text-foreground tabular-nums">{reviewed}<span className="text-muted-foreground font-normal">/144</span></span>
            </div>
            <div className="h-1.5 bg-border/60 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-primary via-primary/90 to-accent/70 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Metrics Grid */}
      <motion.div variants={fadeUp} className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        {metrics.map((m, i) => (
          <motion.div
            key={m.label}
            variants={fadeUp}
            className="card-metric group"
          >
            <div className="flex items-start justify-between mb-3">
              <m.icon className="w-4 h-4 text-muted-foreground/40" />
            </div>
            <p className="text-2xl lg:text-[2rem] font-bold text-foreground tracking-tight font-serif">{m.value}</p>
            <p className="text-xs font-medium text-foreground/70 mt-1.5">{m.label}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">{m.sub}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Status Row */}
      <motion.div variants={fadeUp}>
        <div className="flex flex-wrap gap-2">
          {statusItems.map(s => (
            <div key={s.label} className={`${s.bg} ${s.border} border rounded-lg px-3 py-2 flex items-center gap-2`}>
              <s.icon className={`w-3.5 h-3.5 ${s.color}`} />
              <span className={`text-sm font-bold ${s.color} tabular-nums`}>{s.count}</span>
              <span className="text-[11px] text-foreground/45 font-medium">{s.label}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Quick Actions */}
      <motion.div variants={fadeUp}>
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="text-foreground">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {quickActions.map((a) => (
            <Link key={a.label} href={a.href}>
              <div className="card-elevated p-5 group cursor-pointer h-full relative overflow-hidden press-scale">
                <div className={`absolute inset-0 bg-gradient-to-br ${a.accent} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                <div className="relative">
                  <a.icon className="w-5 h-5 text-foreground/30 mb-4 group-hover:text-primary transition-colors duration-200" />
                  <p className="text-sm font-semibold text-foreground tracking-tight">{a.label}</p>
                  <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">{a.desc}</p>
                  <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground/30 mt-4 group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </motion.div>

      {/* Room Grid */}
      <motion.div variants={fadeUp}>
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="text-foreground">Rooms</h2>
          <Link href="/gallery" className="text-xs font-medium text-primary/70 hover:text-primary flex items-center gap-1 transition-colors">
            View All <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {rooms.map(([key, room]) => (
            <Link key={key} href={`/gallery?room=${key}`}>
              <div className="group relative rounded-xl overflow-hidden bg-card border border-border/40 hover:border-border/80 transition-all duration-300 cursor-pointer aspect-[4/3] press-scale">
                <img
                  src={room.originalPhoto}
                  alt={room.label}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700 ease-out"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-3.5">
                  <p className="text-white text-sm font-semibold tracking-tight">{room.label}</p>
                  <p className="text-white/50 text-[10px] mt-0.5 font-medium">18 designs</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </motion.div>

      {/* Design Styles & Budget Tiers — side by side on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Design Styles */}
        <motion.div variants={fadeUp}>
          <div className="flex items-center gap-2 mb-4">
            <Palette className="w-4 h-4 text-muted-foreground/40" />
            <h2 className="text-foreground">Design Styles</h2>
          </div>
          <div className="space-y-2">
            {Object.entries(STYLES).map(([key, style]) => (
              <Link key={key} href={`/gallery?style=${key}`}>
                <div className="card-elevated px-4 py-3.5 cursor-pointer flex items-center gap-3 group">
                  <div
                    className="w-3 h-3 rounded-full ring-2 ring-offset-2 ring-offset-card shrink-0"
                    style={{ backgroundColor: style.color, boxShadow: `0 2px 8px ${style.color}30` }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground tracking-tight">{style.label}</p>
                    <p className="text-[10px] text-muted-foreground">48 designs across all rooms</p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-muted-foreground/30 group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-200" />
                </div>
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Budget Tiers */}
        <motion.div variants={fadeUp}>
          <div className="flex items-center gap-2 mb-4">
            <DollarSign className="w-4 h-4 text-muted-foreground/40" />
            <h2 className="text-foreground">Budget Tiers</h2>
          </div>
          <div className="space-y-2">
            {Object.entries(BUDGETS).map(([key, budget]) => (
              <Link key={key} href={`/gallery?budget=${key}`}>
                <div className="card-elevated px-4 py-3.5 cursor-pointer flex items-center gap-3 group">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground tracking-tight">{budget.label}</p>
                    <p className="text-[10px] text-muted-foreground">48 designs</p>
                  </div>
                  <span className="text-sm font-bold text-gradient-gold tabular-nums">{budget.range}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-muted-foreground/30 group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-200" />
                </div>
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
