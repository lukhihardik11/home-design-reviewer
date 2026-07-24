import type { ImageMarker, Room, Style, Budget, MarkerType, BuyTiming, Confidence, ValidationStatus } from "./types";
import { PRODUCT_DATA } from "./products";

// Room marker templates with realistic category-based data
// These define WHAT items exist in each room type
// Positions are approximate and may not perfectly match every AI-generated variation

interface RoomMarkerTemplate {
  label: string;
  category: string;
  x: number;
  y: number;
  isSmartItem: boolean;
  markerType: MarkerType;
  isReplaceable: boolean;
  confidence: Confidence;
  slotId: string;
}

// Per-image position overrides for images where we've verified exact positions
// Format: imageId -> array of { slotId, x, y, label? }
interface MarkerOverride {
  slotId: string;
  x: number;
  y: number;
  label?: string; // Override label if the template label is wrong for this image
  hide?: boolean; // Hide this marker if the item isn't visible in this image
}

const IMAGE_MARKER_OVERRIDES: Record<string, MarkerOverride[]> = {
  // Living Room - Modern Indian - Extremely Low - Banana Pro
  // Verified from actual image: sofa on left, rug center, pendant light center-left,
  // SHEER CURTAINS over center window (~44%), wall art (floral painting) above sofa,
  // coffee table center, FRONT DOOR with glass sidelights at center-right (~67%)
  lr_mi_el_bp: [
    { slotId: "lr_sofa", x: 26, y: 58 },
    { slotId: "lr_rug", x: 37, y: 80 },
    { slotId: "lr_chandelier", x: 38, y: 30, label: "Pendant Light" },
    { slotId: "lr_curtains", x: 44, y: 47 },
    { slotId: "lr_door", x: 67, y: 50, label: "Front Door" },
    { slotId: "lr_smart_switch", x: 57, y: 53 },
    { slotId: "lr_wall_art", x: 24, y: 47 },
    { slotId: "lr_coffee_table", x: 37, y: 70 },
  ],
  // Living Room - Modern Indian - Extremely Low - GPT
  lr_mi_el_gpt: [
    { slotId: "lr_sofa", x: 30, y: 55 },
    { slotId: "lr_rug", x: 38, y: 72 },
    { slotId: "lr_chandelier", x: 38, y: 16, label: "Pendant Light" },
    { slotId: "lr_curtains", x: 88, y: 28 },
    { slotId: "lr_accent_chair", x: 70, y: 52 },
    { slotId: "lr_smart_switch", x: 5, y: 40 },
    { slotId: "lr_wall_art", x: 20, y: 35 },
    { slotId: "lr_coffee_table", x: 40, y: 63 },
  ],
  // Living Room - Modern Indian - Low Budget - Banana Pro
  lr_mi_lb_bp: [
    { slotId: "lr_sofa", x: 30, y: 55 },
    { slotId: "lr_rug", x: 38, y: 72 },
    { slotId: "lr_chandelier", x: 36, y: 16, label: "Pendant Light" },
    { slotId: "lr_curtains", x: 88, y: 30 },
    { slotId: "lr_accent_chair", x: 68, y: 52 },
    { slotId: "lr_smart_switch", x: 5, y: 40 },
    { slotId: "lr_wall_art", x: 20, y: 38 },
    { slotId: "lr_coffee_table", x: 38, y: 63 },
  ],
  lr_mi_lb_gpt: [
    { slotId: "lr_sofa", x: 32, y: 55 },
    { slotId: "lr_rug", x: 40, y: 72 },
    { slotId: "lr_chandelier", x: 38, y: 15 },
    { slotId: "lr_curtains", x: 85, y: 28 },
    { slotId: "lr_accent_chair", x: 68, y: 50 },
    { slotId: "lr_smart_switch", x: 5, y: 40 },
    { slotId: "lr_wall_art", x: 20, y: 35 },
    { slotId: "lr_coffee_table", x: 40, y: 62 },
  ],
  lr_mi_mb_bp: [
    { slotId: "lr_sofa", x: 30, y: 55 },
    { slotId: "lr_rug", x: 38, y: 72 },
    { slotId: "lr_chandelier", x: 36, y: 15 },
    { slotId: "lr_curtains", x: 88, y: 28 },
    { slotId: "lr_accent_chair", x: 70, y: 52 },
    { slotId: "lr_smart_switch", x: 5, y: 40 },
    { slotId: "lr_wall_art", x: 20, y: 36 },
    { slotId: "lr_coffee_table", x: 38, y: 62 },
  ],
  lr_mi_mb_gpt: [
    { slotId: "lr_sofa", x: 32, y: 55 },
    { slotId: "lr_rug", x: 40, y: 72 },
    { slotId: "lr_chandelier", x: 38, y: 14 },
    { slotId: "lr_curtains", x: 86, y: 28 },
    { slotId: "lr_accent_chair", x: 68, y: 50 },
    { slotId: "lr_smart_switch", x: 5, y: 40 },
    { slotId: "lr_wall_art", x: 20, y: 35 },
    { slotId: "lr_coffee_table", x: 40, y: 62 },
  ],
  // Living Room - Scandinavian Transitional
  lr_st_el_bp: [
    { slotId: "lr_sofa", x: 35, y: 55 },
    { slotId: "lr_rug", x: 42, y: 72 },
    { slotId: "lr_chandelier", x: 40, y: 15, label: "Pendant Light" },
    { slotId: "lr_curtains", x: 85, y: 28 },
    { slotId: "lr_accent_chair", x: 70, y: 52 },
    { slotId: "lr_smart_switch", x: 5, y: 40 },
    { slotId: "lr_wall_art", x: 18, y: 35 },
    { slotId: "lr_coffee_table", x: 42, y: 63 },
  ],
  lr_st_el_gpt: [
    { slotId: "lr_sofa", x: 35, y: 55 },
    { slotId: "lr_rug", x: 42, y: 72 },
    { slotId: "lr_chandelier", x: 40, y: 15 },
    { slotId: "lr_curtains", x: 85, y: 28 },
    { slotId: "lr_accent_chair", x: 70, y: 52 },
    { slotId: "lr_smart_switch", x: 5, y: 40 },
    { slotId: "lr_wall_art", x: 18, y: 35 },
    { slotId: "lr_coffee_table", x: 42, y: 63 },
  ],
  lr_st_lb_bp: [
    { slotId: "lr_sofa", x: 35, y: 55 },
    { slotId: "lr_rug", x: 42, y: 72 },
    { slotId: "lr_chandelier", x: 40, y: 15 },
    { slotId: "lr_curtains", x: 85, y: 28 },
    { slotId: "lr_accent_chair", x: 70, y: 52 },
    { slotId: "lr_smart_switch", x: 5, y: 40 },
    { slotId: "lr_wall_art", x: 18, y: 35 },
    { slotId: "lr_coffee_table", x: 42, y: 63 },
  ],
  lr_st_lb_gpt: [
    { slotId: "lr_sofa", x: 35, y: 55 },
    { slotId: "lr_rug", x: 42, y: 72 },
    { slotId: "lr_chandelier", x: 40, y: 15 },
    { slotId: "lr_curtains", x: 85, y: 28 },
    { slotId: "lr_accent_chair", x: 70, y: 52 },
    { slotId: "lr_smart_switch", x: 5, y: 40 },
    { slotId: "lr_wall_art", x: 18, y: 35 },
    { slotId: "lr_coffee_table", x: 42, y: 63 },
  ],
  lr_st_mb_bp: [
    { slotId: "lr_sofa", x: 35, y: 55 },
    { slotId: "lr_rug", x: 42, y: 72 },
    { slotId: "lr_chandelier", x: 40, y: 15 },
    { slotId: "lr_curtains", x: 85, y: 28 },
    { slotId: "lr_accent_chair", x: 70, y: 52 },
    { slotId: "lr_smart_switch", x: 5, y: 40 },
    { slotId: "lr_wall_art", x: 18, y: 35 },
    { slotId: "lr_coffee_table", x: 42, y: 63 },
  ],
  lr_st_mb_gpt: [
    { slotId: "lr_sofa", x: 35, y: 55 },
    { slotId: "lr_rug", x: 42, y: 72 },
    { slotId: "lr_chandelier", x: 40, y: 15 },
    { slotId: "lr_curtains", x: 85, y: 28 },
    { slotId: "lr_accent_chair", x: 70, y: 52 },
    { slotId: "lr_smart_switch", x: 5, y: 40 },
    { slotId: "lr_wall_art", x: 18, y: 35 },
    { slotId: "lr_coffee_table", x: 42, y: 63 },
  ],
  // Living Room - Wabi-Sabi Modern
  lr_wm_el_bp: [
    { slotId: "lr_sofa", x: 32, y: 55 },
    { slotId: "lr_rug", x: 40, y: 72 },
    { slotId: "lr_chandelier", x: 38, y: 15, label: "Pendant Light" },
    { slotId: "lr_curtains", x: 86, y: 28 },
    { slotId: "lr_accent_chair", x: 68, y: 52 },
    { slotId: "lr_smart_switch", x: 5, y: 40 },
    { slotId: "lr_wall_art", x: 20, y: 36 },
    { slotId: "lr_coffee_table", x: 40, y: 63 },
  ],
  lr_wm_el_gpt: [
    { slotId: "lr_sofa", x: 32, y: 55 },
    { slotId: "lr_rug", x: 40, y: 72 },
    { slotId: "lr_chandelier", x: 38, y: 15 },
    { slotId: "lr_curtains", x: 86, y: 28 },
    { slotId: "lr_accent_chair", x: 68, y: 52 },
    { slotId: "lr_smart_switch", x: 5, y: 40 },
    { slotId: "lr_wall_art", x: 20, y: 36 },
    { slotId: "lr_coffee_table", x: 40, y: 63 },
  ],
  lr_wm_lb_bp: [
    { slotId: "lr_sofa", x: 32, y: 55 },
    { slotId: "lr_rug", x: 40, y: 72 },
    { slotId: "lr_chandelier", x: 38, y: 15 },
    { slotId: "lr_curtains", x: 86, y: 28 },
    { slotId: "lr_accent_chair", x: 68, y: 52 },
    { slotId: "lr_smart_switch", x: 5, y: 40 },
    { slotId: "lr_wall_art", x: 20, y: 36 },
    { slotId: "lr_coffee_table", x: 40, y: 63 },
  ],
  lr_wm_lb_gpt: [
    { slotId: "lr_sofa", x: 32, y: 55 },
    { slotId: "lr_rug", x: 40, y: 72 },
    { slotId: "lr_chandelier", x: 38, y: 15 },
    { slotId: "lr_curtains", x: 86, y: 28 },
    { slotId: "lr_accent_chair", x: 68, y: 52 },
    { slotId: "lr_smart_switch", x: 5, y: 40 },
    { slotId: "lr_wall_art", x: 20, y: 36 },
    { slotId: "lr_coffee_table", x: 40, y: 63 },
  ],
  lr_wm_mb_bp: [
    { slotId: "lr_sofa", x: 32, y: 55 },
    { slotId: "lr_rug", x: 40, y: 72 },
    { slotId: "lr_chandelier", x: 38, y: 15 },
    { slotId: "lr_curtains", x: 86, y: 28 },
    { slotId: "lr_accent_chair", x: 68, y: 52 },
    { slotId: "lr_smart_switch", x: 5, y: 40 },
    { slotId: "lr_wall_art", x: 20, y: 36 },
    { slotId: "lr_coffee_table", x: 40, y: 63 },
  ],
  lr_wm_mb_gpt: [
    { slotId: "lr_sofa", x: 32, y: 55 },
    { slotId: "lr_rug", x: 40, y: 72 },
    { slotId: "lr_chandelier", x: 38, y: 15 },
    { slotId: "lr_curtains", x: 86, y: 28 },
    { slotId: "lr_accent_chair", x: 68, y: 52 },
    { slotId: "lr_smart_switch", x: 5, y: 40 },
    { slotId: "lr_wall_art", x: 20, y: 36 },
    { slotId: "lr_coffee_table", x: 40, y: 63 },
  ],
};

// Default room templates (used when no override exists)
const ROOM_MARKER_TEMPLATES: Record<string, RoomMarkerTemplate[]> = {
  lr: [
    { label: "Sofa", category: "Furniture", x: 30, y: 55, isSmartItem: false, markerType: "furniture", isReplaceable: true, confidence: "high", slotId: "lr_sofa" },
    { label: "Area Rug", category: "Rugs", x: 38, y: 72, isSmartItem: false, markerType: "decor", isReplaceable: true, confidence: "high", slotId: "lr_rug" },
    { label: "Pendant Light", category: "Lighting", x: 36, y: 16, isSmartItem: false, markerType: "lighting", isReplaceable: true, confidence: "high", slotId: "lr_chandelier" },
    { label: "Curtains", category: "Textiles", x: 46, y: 45, isSmartItem: false, markerType: "decor", isReplaceable: true, confidence: "medium", slotId: "lr_curtains" },
    { label: "Front Door", category: "Architecture", x: 66, y: 52, isSmartItem: false, markerType: "architecture", isReplaceable: false, confidence: "high", slotId: "lr_door" },
    { label: "Smart Switch", category: "Smart Home", x: 56, y: 52, isSmartItem: true, markerType: "smart", isReplaceable: true, confidence: "medium", slotId: "lr_smart_switch" },
    { label: "Wall Art", category: "Decor", x: 23, y: 44, isSmartItem: false, markerType: "decor", isReplaceable: true, confidence: "high", slotId: "lr_wall_art" },
    { label: "Coffee Table", category: "Furniture", x: 36, y: 67, isSmartItem: false, markerType: "furniture", isReplaceable: true, confidence: "high", slotId: "lr_coffee_table" },
  ],
  kt: [
    { label: "Pendant Lights", category: "Lighting", x: 45, y: 12, isSmartItem: false, markerType: "lighting", isReplaceable: true, confidence: "high", slotId: "kt_pendant" },
    { label: "Bar Stools", category: "Furniture", x: 40, y: 65, isSmartItem: false, markerType: "furniture", isReplaceable: true, confidence: "high", slotId: "kt_stools" },
    { label: "Backsplash Tile", category: "Renovation", x: 60, y: 35, isSmartItem: false, markerType: "renovation", isReplaceable: false, confidence: "high", slotId: "kt_backsplash" },
    { label: "Smart Faucet", category: "Smart Home", x: 55, y: 50, isSmartItem: true, markerType: "smart", isReplaceable: true, confidence: "medium", slotId: "kt_faucet" },
    { label: "Under-Cabinet Lights", category: "Lighting", x: 70, y: 30, isSmartItem: true, markerType: "smart", isReplaceable: true, confidence: "medium", slotId: "kt_undercab" },
    { label: "Cabinet Hardware", category: "Hardware", x: 30, y: 45, isSmartItem: false, markerType: "decor", isReplaceable: true, confidence: "high", slotId: "kt_hardware" },
    { label: "Countertop Decor", category: "Decor", x: 65, y: 55, isSmartItem: false, markerType: "decor", isReplaceable: true, confidence: "low", slotId: "kt_decor" },
  ],
  en: [
    { label: "Console Table", category: "Furniture", x: 50, y: 55, isSmartItem: false, markerType: "furniture", isReplaceable: true, confidence: "high", slotId: "en_console" },
    { label: "Mirror", category: "Decor", x: 50, y: 25, isSmartItem: false, markerType: "decor", isReplaceable: true, confidence: "high", slotId: "en_mirror" },
    { label: "Smart Lock", category: "Smart Home", x: 15, y: 45, isSmartItem: true, markerType: "smart", isReplaceable: true, confidence: "high", slotId: "en_smart_lock" },
    { label: "Runner Rug", category: "Rugs", x: 50, y: 80, isSmartItem: false, markerType: "decor", isReplaceable: true, confidence: "medium", slotId: "en_rug" },
    { label: "Wall Sconces", category: "Lighting", x: 30, y: 30, isSmartItem: false, markerType: "lighting", isReplaceable: true, confidence: "medium", slotId: "en_sconces" },
    { label: "Shoe Storage", category: "Furniture", x: 80, y: 60, isSmartItem: false, markerType: "furniture", isReplaceable: true, confidence: "low", slotId: "en_storage" },
  ],
  dr: [
    { label: "Dining Table", category: "Furniture", x: 50, y: 55, isSmartItem: false, markerType: "furniture", isReplaceable: true, confidence: "high", slotId: "dr_table" },
    { label: "Dining Chairs", category: "Furniture", x: 35, y: 60, isSmartItem: false, markerType: "furniture", isReplaceable: true, confidence: "high", slotId: "dr_chairs" },
    { label: "Chandelier", category: "Lighting", x: 50, y: 12, isSmartItem: false, markerType: "lighting", isReplaceable: true, confidence: "high", slotId: "dr_chandelier" },
    { label: "Sideboard", category: "Furniture", x: 85, y: 50, isSmartItem: false, markerType: "furniture", isReplaceable: true, confidence: "medium", slotId: "dr_sideboard" },
    { label: "Table Runner", category: "Textiles", x: 50, y: 52, isSmartItem: false, markerType: "decor", isReplaceable: true, confidence: "low", slotId: "dr_runner" },
    { label: "Wall Art", category: "Decor", x: 80, y: 25, isSmartItem: false, markerType: "decor", isReplaceable: true, confidence: "medium", slotId: "dr_art" },
    { label: "Smart Dimmer", category: "Smart Home", x: 10, y: 40, isSmartItem: true, markerType: "smart", isReplaceable: true, confidence: "medium", slotId: "dr_dimmer" },
  ],
  bp: [
    { label: "Pooja Mandir", category: "Furniture", x: 50, y: 40, isSmartItem: false, markerType: "furniture", isReplaceable: true, confidence: "high", slotId: "bp_mandir" },
    { label: "LED Strip Lights", category: "Lighting", x: 50, y: 20, isSmartItem: true, markerType: "smart", isReplaceable: true, confidence: "high", slotId: "bp_led" },
    { label: "Brass Diya Set", category: "Decor", x: 45, y: 55, isSmartItem: false, markerType: "decor", isReplaceable: true, confidence: "high", slotId: "bp_diya" },
    { label: "Floor Cushions", category: "Furniture", x: 35, y: 75, isSmartItem: false, markerType: "furniture", isReplaceable: true, confidence: "medium", slotId: "bp_cushions" },
    { label: "Incense Holder", category: "Decor", x: 60, y: 60, isSmartItem: false, markerType: "decor", isReplaceable: true, confidence: "medium", slotId: "bp_incense" },
    { label: "Smart Plug", category: "Smart Home", x: 85, y: 65, isSmartItem: true, markerType: "smart", isReplaceable: true, confidence: "medium", slotId: "bp_plug" },
  ],
  pb: [
    { label: "Bed Frame", category: "Furniture", x: 50, y: 50, isSmartItem: false, markerType: "furniture", isReplaceable: true, confidence: "high", slotId: "pb_bed" },
    { label: "Nightstands", category: "Furniture", x: 20, y: 55, isSmartItem: false, markerType: "furniture", isReplaceable: true, confidence: "high", slotId: "pb_nightstand" },
    { label: "Table Lamps", category: "Lighting", x: 18, y: 40, isSmartItem: false, markerType: "lighting", isReplaceable: true, confidence: "high", slotId: "pb_lamps" },
    { label: "Bedding Set", category: "Textiles", x: 50, y: 55, isSmartItem: false, markerType: "decor", isReplaceable: true, confidence: "medium", slotId: "pb_bedding" },
    { label: "Curtains", category: "Textiles", x: 80, y: 30, isSmartItem: false, markerType: "decor", isReplaceable: true, confidence: "medium", slotId: "pb_curtains" },
    { label: "Smart Switch", category: "Smart Home", x: 5, y: 45, isSmartItem: true, markerType: "smart", isReplaceable: true, confidence: "medium", slotId: "pb_switch" },
    { label: "Accent Chair", category: "Furniture", x: 85, y: 60, isSmartItem: false, markerType: "furniture", isReplaceable: true, confidence: "low", slotId: "pb_chair" },
  ],
  ba: [
    { label: "Vanity Mirror", category: "Decor", x: 50, y: 25, isSmartItem: false, markerType: "decor", isReplaceable: true, confidence: "high", slotId: "ba_mirror" },
    { label: "Vanity Light", category: "Lighting", x: 50, y: 12, isSmartItem: false, markerType: "lighting", isReplaceable: true, confidence: "high", slotId: "ba_light" },
    { label: "Towel Rack", category: "Hardware", x: 80, y: 50, isSmartItem: false, markerType: "decor", isReplaceable: true, confidence: "high", slotId: "ba_towel" },
    { label: "Shower Head", category: "Hardware", x: 30, y: 35, isSmartItem: false, markerType: "renovation", isReplaceable: true, confidence: "medium", slotId: "ba_shower" },
    { label: "Leak Sensor", category: "Smart Home", x: 25, y: 80, isSmartItem: true, markerType: "smart", isReplaceable: true, confidence: "medium", slotId: "ba_sensor" },
    { label: "Bath Mat", category: "Textiles", x: 50, y: 85, isSmartItem: false, markerType: "decor", isReplaceable: true, confidence: "low", slotId: "ba_mat" },
  ],
  by: [
    { label: "Outdoor Sofa", category: "Furniture", x: 45, y: 55, isSmartItem: false, markerType: "furniture", isReplaceable: true, confidence: "high", slotId: "by_sofa" },
    { label: "String Lights", category: "Lighting", x: 50, y: 10, isSmartItem: true, markerType: "smart", isReplaceable: true, confidence: "high", slotId: "by_lights" },
    { label: "Fire Pit", category: "Furniture", x: 50, y: 70, isSmartItem: false, markerType: "furniture", isReplaceable: true, confidence: "high", slotId: "by_firepit" },
    { label: "Outdoor Rug", category: "Rugs", x: 50, y: 80, isSmartItem: false, markerType: "decor", isReplaceable: true, confidence: "medium", slotId: "by_rug" },
    { label: "Planters", category: "Decor", x: 15, y: 50, isSmartItem: false, markerType: "decor", isReplaceable: true, confidence: "medium", slotId: "by_planters" },
    { label: "Motion Sensor", category: "Smart Home", x: 90, y: 20, isSmartItem: true, markerType: "smart", isReplaceable: true, confidence: "medium", slotId: "by_sensor" },
  ],
};

// Find the real product from PRODUCT_DATA that matches this marker's room/style/budget/category
function findRealProduct(room: string, style: string, budget: string, category: string, label: string) {
  const group = PRODUCT_DATA.find(g => g.room === room && g.style === style && g.budget === budget);
  if (!group) return null;

  const labelLower = label.toLowerCase();

  return group.products.find(p => {
    const nameLower = p.name.toLowerCase();
    if (labelLower === "sofa" && (nameLower.includes("sofa") || nameLower.includes("sectional"))) return true;
    if (labelLower === "area rug" && (nameLower.includes("rug") || nameLower.includes("carpet"))) return true;
    if ((labelLower === "chandelier" || labelLower === "pendant light") && (nameLower.includes("chandelier") || nameLower.includes("pendant") || nameLower.includes("lamp"))) return true;
    if (labelLower === "curtains" && (nameLower.includes("curtain") || nameLower.includes("drape"))) return true;
    if ((labelLower === "accent chair" || labelLower === "throw pillows") && (nameLower.includes("chair") || nameLower.includes("pillow") || nameLower.includes("cushion"))) return true;
    if (labelLower === "coffee table" && (nameLower.includes("coffee table") || nameLower.includes("table"))) return true;
    if (labelLower === "wall art" && (nameLower.includes("art") || nameLower.includes("canvas") || nameLower.includes("print"))) return true;
    if (labelLower === "pendant lights" && (nameLower.includes("pendant") || nameLower.includes("light"))) return true;
    if (labelLower === "bar stools" && (nameLower.includes("stool") || nameLower.includes("bar"))) return true;
    if (labelLower === "dining table" && nameLower.includes("table")) return true;
    if (labelLower === "dining chairs" && nameLower.includes("chair")) return true;
    if (labelLower === "bed frame" && (nameLower.includes("bed") || nameLower.includes("frame"))) return true;
    if (labelLower === "nightstands" && (nameLower.includes("nightstand") || nameLower.includes("side table"))) return true;
    if (labelLower === "table lamps" && (nameLower.includes("lamp") || nameLower.includes("light"))) return true;
    if (labelLower === "outdoor sofa" && (nameLower.includes("sofa") || nameLower.includes("outdoor"))) return true;
    if (labelLower === "console table" && (nameLower.includes("console") || nameLower.includes("table"))) return true;
    if (labelLower === "mirror" && nameLower.includes("mirror")) return true;
    if (labelLower === "runner rug" && nameLower.includes("rug")) return true;
    if (labelLower === "pooja mandir" && (nameLower.includes("mandir") || nameLower.includes("pooja") || nameLower.includes("temple"))) return true;
    if (labelLower === "bedding set" && (nameLower.includes("bedding") || nameLower.includes("duvet") || nameLower.includes("comforter"))) return true;
    if (labelLower === "sideboard" && (nameLower.includes("sideboard") || nameLower.includes("buffet") || nameLower.includes("cabinet"))) return true;
    return false;
  }) || null;
}

// Determine validation status based on whether we found a real product
function getValidationStatus(realProduct: { price: number } | null, isSmartItem: boolean): ValidationStatus {
  if (realProduct && realProduct.price > 0) return "verified";
  if (isSmartItem) return "estimated";
  return "placeholder";
}

// Get price range estimate for items without verified prices
function getEstimatedPriceRange(category: string, budget: string): string {
  const ranges: Record<string, Record<string, string>> = {
    Furniture: { el: "$100–$500", lb: "$500–$2,000", mb: "$2,000–$5,000" },
    Lighting: { el: "$30–$150", lb: "$150–$600", mb: "$600–$2,000" },
    Rugs: { el: "$50–$250", lb: "$250–$1,000", mb: "$1,000–$3,000" },
    Textiles: { el: "$20–$80", lb: "$80–$300", mb: "$300–$800" },
    Decor: { el: "$15–$100", lb: "$100–$400", mb: "$400–$1,200" },
    Hardware: { el: "$10–$50", lb: "$50–$200", mb: "$200–$600" },
    Renovation: { el: "$100–$500", lb: "$500–$2,000", mb: "$2,000–$8,000" },
    "Smart Home": { el: "$20–$80", lb: "$50–$150", mb: "$100–$300" },
  };
  return ranges[category]?.[budget] || "$50–$500";
}

function generateMarkersForImage(imageId: string, room: string, style: string, budget: string, model: string): ImageMarker[] {
  const templates = ROOM_MARKER_TEMPLATES[room] || ROOM_MARKER_TEMPLATES.lr;
  const overrides = IMAGE_MARKER_OVERRIDES[imageId];

  return templates.map((t, idx) => {
    // Check for per-image override
    const override = overrides?.find(o => o.slotId === t.slotId);

    // If override says hide, skip this marker
    if (override?.hide) return null;

    // Use override position if available, otherwise use template with slight variation
    let finalX: number;
    let finalY: number;
    let finalLabel = t.label;

    if (override) {
      finalX = override.x;
      finalY = override.y;
      if (override.label) finalLabel = override.label;
    } else {
      // Slight variation per image to avoid exact overlap
      const xVariation = Math.sin(idx * 7 + imageId.length) * 2;
      const yVariation = Math.cos(idx * 5 + imageId.length) * 1.5;
      finalX = Math.max(5, Math.min(95, t.x + xVariation));
      finalY = Math.max(5, Math.min(95, t.y + yVariation));
    }

    // Find real product from product data
    const realProduct = findRealProduct(room, style, budget, t.category, finalLabel);
    const validationStatus = getValidationStatus(realProduct, t.isSmartItem);
    const hasRealPrice = realProduct && realProduct.price > 0;

    return {
      id: `${imageId}_marker_${idx + 1}`,
      imageId,
      productId: realProduct ? `${room}_${style}_${budget}_product_${idx + 1}` : `placeholder_${room}_${t.slotId}`,
      slotId: t.slotId,
      markerNumber: idx + 1,
      label: finalLabel,
      category: t.category,
      xPercent: finalX,
      yPercent: finalY,
      mobileXPercent: Math.max(5, Math.min(95, finalX * 0.95 + 2.5)),
      mobileYPercent: Math.max(5, Math.min(95, finalY * 0.95 + 2.5)),
      isSmartItem: t.isSmartItem,
      markerType: t.markerType,
      buyTiming: (t.isSmartItem ? "week_1" : "before_move") as BuyTiming,
      price: hasRealPrice ? realProduct.price : null,
      estimatedPriceRange: !hasRealPrice ? getEstimatedPriceRange(t.category, budget) : null,
      retailer: realProduct ? realProduct.store : "TBD",
      room: room as Room,
      style: style as Style,
      budgetTier: budget as Budget,
      note: realProduct ? realProduct.name : "",
      isVisible: true,
      confidence: override ? "high" : t.confidence,
      validationStatus: override ? (hasRealPrice ? "verified" : "estimated") : validationStatus,
      isReplaceable: t.isReplaceable,
    };
  }).filter(Boolean) as ImageMarker[];
}

// Generate all markers for all 144 images
export function getAllMarkers(): Record<string, ImageMarker[]> {
  const rooms = ["lr", "kt", "en", "dr", "bp", "pb", "ba", "by"];
  const styles = ["mi", "st", "wm"];
  const budgets = ["el", "lb", "mb"];
  const models = ["bp", "gpt"];
  const result: Record<string, ImageMarker[]> = {};

  for (const room of rooms) {
    for (const style of styles) {
      for (const budget of budgets) {
        for (const model of models) {
          const imageId = `${room}_${style}_${budget}_${model}`;
          result[imageId] = generateMarkersForImage(imageId, room, style, budget, model);
        }
      }
    }
  }
  return result;
}

// Get markers for a specific image
export function getMarkersForImage(imageId: string): ImageMarker[] {
  const parts = imageId.split("_");
  if (parts.length < 4) return [];
  return generateMarkersForImage(imageId, parts[0], parts[1], parts[2], parts[3]);
}

// Get count of verified vs estimated markers
export function getMarkerStats(imageId: string): { verified: number; estimated: number; placeholder: number } {
  const markers = getMarkersForImage(imageId);
  return {
    verified: markers.filter(m => m.validationStatus === "verified").length,
    estimated: markers.filter(m => m.validationStatus === "estimated").length,
    placeholder: markers.filter(m => m.validationStatus === "placeholder").length,
  };
}
