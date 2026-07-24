import { useCallback } from "react";
import { useLocation } from "wouter";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import {
  LayoutDashboard, Images, GitCompareArrows, ShoppingBag, Heart, Cpu, Calculator,
  Library, Ruler, RefreshCw, Kanban, Activity, Search,
} from "lucide-react";
import { ROOMS, STYLES, BUDGETS } from "@/lib/data";
import type { Room } from "@/lib/data";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PAGES = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/gallery", label: "Gallery", icon: Images },
  { path: "/compare", label: "Compare", icon: GitCompareArrows },
  { path: "/item-library", label: "Item Library", icon: Library },
  { path: "/products", label: "Products", icon: ShoppingBag },
  { path: "/wishlist", label: "Wishlist", icon: Heart },
  { path: "/smart-home", label: "Smart Home", icon: Cpu },
  { path: "/budget", label: "Budget", icon: Calculator },
  { path: "/measurements", label: "Measurements", icon: Ruler },
  { path: "/regeneration-queue", label: "Regen Queue", icon: RefreshCw },
  { path: "/decision-board", label: "Decision Board", icon: Kanban },
  { path: "/data-health", label: "Data Health", icon: Activity },
];

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const [, navigate] = useLocation();

  const goTo = useCallback(
    (path: string) => {
      navigate(path);
      onOpenChange(false);
    },
    [navigate, onOpenChange]
  );

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Search pages, rooms, products..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        <CommandGroup heading="Pages">
          {PAGES.map((page) => (
            <CommandItem key={page.path} onSelect={() => goTo(page.path)}>
              <page.icon className="mr-2 h-4 w-4" />
              <span>{page.label}</span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandGroup heading="Rooms">
          {(Object.entries(ROOMS) as [Room, { label: string }][]).map(([key, room]) => (
            <CommandItem key={key} onSelect={() => goTo(`/gallery?room=${key}`)}>
              <Images className="mr-2 h-4 w-4" />
              <span>{room.label}</span>
              <span className="ml-auto text-xs text-muted-foreground">Gallery</span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandGroup heading="Quick Actions">
          <CommandItem onSelect={() => goTo("/gallery?status=unreviewed")}>
            <Search className="mr-2 h-4 w-4" />
            <span>Unreviewed Images</span>
          </CommandItem>
          <CommandItem onSelect={() => goTo("/gallery?status=regenerate")}>
            <RefreshCw className="mr-2 h-4 w-4" />
            <span>Needs Regeneration</span>
          </CommandItem>
          <CommandItem onSelect={() => goTo("/measurements")}>
            <Ruler className="mr-2 h-4 w-4" />
            <span>Items Needing Measurement</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
