import { useState, useEffect, useCallback } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useWishlist } from "@/contexts/WishlistContext";
import { CommandPalette } from "@/components/CommandPalette";
import {
  LayoutDashboard, Images, GitCompareArrows, ShoppingBag, Heart, Cpu, Calculator,
  Library, Ruler, RefreshCw, Kanban, Activity,
  Menu, X, Search, MoreHorizontal, Command, ChevronRight,
} from "lucide-react";
import type { ReactNode } from "react";

const NAV_ITEMS = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard, section: "overview" },
  { path: "/gallery", label: "Gallery", icon: Images, section: "overview" },
  { path: "/compare", label: "Compare", icon: GitCompareArrows, section: "overview" },
  { path: "/item-library", label: "Item Library", icon: Library, section: "catalog" },
  { path: "/products", label: "Products", icon: ShoppingBag, section: "catalog" },
  { path: "/wishlist", label: "Wishlist", icon: Heart, section: "catalog" },
  { path: "/smart-home", label: "Smart Home", icon: Cpu, section: "planning" },
  { path: "/budget", label: "Budget", icon: Calculator, section: "planning" },
  { path: "/measurements", label: "Measurements", icon: Ruler, section: "planning" },
  { path: "/regeneration-queue", label: "Regen Queue", icon: RefreshCw, section: "tools" },
  { path: "/decision-board", label: "Decisions", icon: Kanban, section: "tools" },
  { path: "/data-health", label: "Data Health", icon: Activity, section: "tools" },
];

const SECTIONS = [
  { key: "overview", label: "Review" },
  { key: "catalog", label: "Catalog" },
  { key: "planning", label: "Planning" },
  { key: "tools", label: "Tools" },
];

const MOBILE_BOTTOM_NAV = [
  { path: "/", label: "Home", icon: LayoutDashboard },
  { path: "/gallery", label: "Gallery", icon: Images },
  { path: "/compare", label: "Compare", icon: GitCompareArrows },
  { path: "/wishlist", label: "Wishlist", icon: Heart },
];

export default function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { items } = useWishlist();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMoreMenuOpen(false);
  }, [location]);

  const isActive = useCallback(
    (path: string) => {
      if (path === "/") return location === "/";
      return location.startsWith(path);
    },
    [location]
  );

  // Full-screen pages bypass layout
  if (location.startsWith("/image/")) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-[260px] fixed top-0 left-0 h-screen bg-sidebar border-r border-sidebar-border z-40">
        {/* Logo */}
        <div className="flex h-[72px] items-center gap-3.5 border-b border-sidebar-border px-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary via-primary/90 to-primary/70 flex items-center justify-center shadow-md shadow-primary/15">
            <span className="text-white font-bold text-sm tracking-tight">CR</span>
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-foreground tracking-tight font-serif">124 Crain Rd</p>
            <p className="text-[11px] text-muted-foreground font-medium">Paramus, NJ</p>
          </div>
        </div>

        {/* Search trigger */}
        <div className="px-5 pt-5 pb-3">
          <button
            onClick={() => setCommandOpen(true)}
            className="flex w-full items-center gap-2.5 rounded-lg border border-border/70 bg-background/60 px-3.5 py-2.5 text-xs text-muted-foreground hover:bg-background hover:border-border transition-all duration-200 press-scale"
          >
            <Search className="h-3.5 w-3.5 opacity-50" />
            <span className="flex-1 text-left opacity-70">Search...</span>
            <div className="flex items-center gap-0.5 opacity-40">
              <Command className="h-3 w-3" />
              <span className="text-[10px] font-mono">K</span>
            </div>
          </button>
        </div>

        {/* Nav items grouped by section */}
        <nav className="flex-1 overflow-y-auto px-4 py-1">
          {SECTIONS.map((section) => (
            <div key={section.key} className="mb-4">
              <p className="text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-[0.08em] px-3 mb-1.5">
                {section.label}
              </p>
              <div className="space-y-0.5">
                {NAV_ITEMS.filter(item => item.section === section.key).map(item => {
                  const active = isActive(item.path);
                  return (
                    <Link key={item.path} href={item.path}>
                      <div className={cn(
                        "flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] transition-all duration-200 relative group",
                        active
                          ? "bg-primary/8 text-primary font-medium shadow-sm shadow-primary/5"
                          : "text-foreground/55 hover:bg-muted/50 hover:text-foreground/85"
                      )}>
                        {active && (
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-primary" />
                        )}
                        <item.icon className={cn(
                          "h-4 w-4 shrink-0 transition-colors",
                          active ? "text-primary" : "text-foreground/40 group-hover:text-foreground/60"
                        )} />
                        <span className="truncate">{item.label}</span>
                        {item.path === "/wishlist" && items.length > 0 && (
                          <span className="ml-auto min-w-[18px] h-[18px] rounded-full bg-accent/20 text-accent text-[9px] font-bold flex items-center justify-center px-1">
                            {items.length}
                          </span>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer stats */}
        <div className="border-t border-sidebar-border p-5">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-muted/40 px-3 py-2">
              <p className="text-lg font-bold text-foreground tracking-tight font-serif">144</p>
              <p className="text-[9px] text-muted-foreground font-medium uppercase tracking-wider">Images</p>
            </div>
            <div className="rounded-lg bg-muted/40 px-3 py-2">
              <p className="text-lg font-bold text-foreground tracking-tight font-serif">486</p>
              <p className="text-[9px] text-muted-foreground font-medium uppercase tracking-wider">Products</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-background/95 backdrop-blur-xl border-b border-border/50 z-50 flex items-center px-4">
        <button
          onClick={() => setMobileOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-muted/60 transition-colors -ml-1 press-scale"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5 text-foreground/60" />
        </button>
        <div className="ml-3 flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-sm shadow-primary/20">
            <span className="text-white font-bold text-[10px]">CR</span>
          </div>
          <span className="text-sm font-semibold tracking-tight font-serif">124 Crain Rd</span>
        </div>
        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={() => setCommandOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-muted/60 transition-colors press-scale"
            aria-label="Search"
          >
            <Search className="w-[18px] h-[18px] text-foreground/50" />
          </button>
        </div>
      </header>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div
            className="absolute inset-0 bg-black/25 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute left-0 top-0 h-full w-[300px] bg-background shadow-2xl animate-in slide-in-from-left duration-200 flex flex-col">
            <div className="flex h-14 items-center justify-between border-b border-border/60 px-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-sm">
                  <span className="text-white font-bold text-xs">CR</span>
                </div>
                <span className="text-sm font-semibold tracking-tight font-serif">124 Crain Rd</span>
              </div>
              <button onClick={() => setMobileOpen(false)} className="p-2 rounded-lg hover:bg-muted/60 transition-colors press-scale">
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-4">
              {SECTIONS.map((section) => (
                <div key={section.key} className="mb-4">
                  <p className="text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-[0.08em] px-3 mb-1.5">
                    {section.label}
                  </p>
                  {NAV_ITEMS.filter(item => item.section === section.key).map(item => {
                    const active = isActive(item.path);
                    return (
                      <Link key={item.path} href={item.path}>
                        <div className={cn(
                          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-150",
                          active
                            ? "bg-primary/8 text-primary font-medium"
                            : "text-foreground/55 hover:bg-muted/50 hover:text-foreground"
                        )}>
                          <item.icon className={cn("h-[18px] w-[18px] shrink-0", active ? "text-primary" : "opacity-50")} />
                          <span>{item.label}</span>
                          {item.path === "/wishlist" && items.length > 0 && (
                            <span className="ml-auto min-w-[18px] h-[18px] rounded-full bg-accent/20 text-accent text-[9px] font-bold flex items-center justify-center px-1">
                              {items.length}
                            </span>
                          )}
                          <ChevronRight className="ml-auto w-3.5 h-3.5 opacity-30" />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className={cn(
        "min-h-screen transition-all duration-200",
        "pt-14 pb-20 lg:pt-0 lg:pb-0 lg:pl-[260px]"
      )}>
        <div className="p-4 sm:p-5 lg:px-10 lg:py-8 max-w-[1400px]">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-border/40 bg-background/95 backdrop-blur-xl lg:hidden">
        <div className="flex items-center justify-around h-16 px-1 pb-[env(safe-area-inset-bottom)]">
          {MOBILE_BOTTOM_NAV.map(item => {
            const active = isActive(item.path);
            return (
              <Link key={item.path} href={item.path}>
                <div className={cn(
                  "flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-all min-w-[52px] relative press-scale",
                  active ? "text-primary" : "text-foreground/40"
                )}>
                  <item.icon className={cn("h-5 w-5 transition-transform", active && "scale-110")} />
                  <span className="text-[10px] font-medium">{item.label}</span>
                  {active && (
                    <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-5 h-[2.5px] rounded-full bg-primary" />
                  )}
                </div>
              </Link>
            );
          })}
          <button
            onClick={() => setMoreMenuOpen(!moreMenuOpen)}
            className={cn(
              "flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-all min-w-[52px] press-scale",
              moreMenuOpen ? "text-primary" : "text-foreground/40"
            )}
          >
            <MoreHorizontal className="h-5 w-5" />
            <span className="text-[10px] font-medium">More</span>
          </button>
        </div>

        {/* More menu */}
        {moreMenuOpen && (
          <>
            <div className="fixed inset-0 z-[-1]" onClick={() => setMoreMenuOpen(false)} />
            <div className="absolute bottom-full left-0 right-0 mb-2 mx-3 rounded-xl border border-border/60 bg-background shadow-heavy p-4 animate-in slide-in-from-bottom-2 duration-150">
              <div className="grid grid-cols-4 gap-3">
                {NAV_ITEMS.filter(item => !MOBILE_BOTTOM_NAV.find(m => m.path === item.path)).map(item => (
                  <Link key={item.path} href={item.path}>
                    <div className="flex flex-col items-center gap-1.5 rounded-lg p-2.5 hover:bg-muted/50 transition-colors press-scale">
                      <item.icon className="h-5 w-5 text-foreground/45" />
                      <span className="text-[10px] text-center text-foreground/65 leading-tight font-medium">{item.label}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </>
        )}
      </nav>

      {/* Command Palette */}
      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </div>
  );
}
