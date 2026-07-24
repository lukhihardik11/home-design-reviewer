import type { SceneMap, Room, Style, Budget } from "./types";
import { ROOMS } from "./data";
import { getMarkersForImage } from "./markers";

// Scene maps for each original source image
// Each original photo has ONE scene map that describes the room's architecture,
// zones, objects, and replaceable slots

interface SourceImageSceneMap {
  room: Room;
  cameraView: {
    viewName: string;
    description: string;
    angleApprox: string;
    notes: string;
  };
  architecture: {
    walls: string[];
    doors: string[];
    windows: string[];
    ceiling: string[];
    floor: string[];
    stairs: string[];
    builtIns: string[];
    fireplace: string[];
    kitchenCabinets: string[];
    countertops: string[];
    fixedElements: string[];
  };
  zones: Array<{
    zoneId: string;
    name: string;
    type: string;
    xPercent: number;
    yPercent: number;
    wPercent: number;
    hPercent: number;
    description: string;
  }>;
  existingObjects: Array<{
    objectId: string;
    label: string;
    category: string;
    isReplaceable: boolean;
    isFixedArchitecture: boolean;
    notes: string;
  }>;
}

// Scene map data for each room's original photo
const ROOM_SCENE_DATA: Record<Room, SourceImageSceneMap> = {
  lr: {
    room: "lr",
    cameraView: {
      viewName: "Living Room - Entry View",
      description: "Wide-angle view from the dining area looking toward the front door and living room seating area",
      angleApprox: "~160° wide, eye-level, slight left bias",
      notes: "Front door with stained glass visible on right. TV wall on far left. Sofa centered. Hardwood floors throughout.",
    },
    architecture: {
      walls: ["Left wall with TV mount area", "Right wall with front door", "Back wall with window"],
      doors: ["Front entry door with stained glass panels (right side)", "Archway to kitchen (behind camera)"],
      windows: ["Large window behind sofa with white trim", "Stained glass in front door"],
      ceiling: ["Flat white ceiling ~9ft", "Recessed can lights"],
      floor: ["Original hardwood floors, medium oak tone, good condition"],
      stairs: [],
      builtIns: [],
      fireplace: [],
      kitchenCabinets: [],
      countertops: [],
      fixedElements: ["HVAC vent in ceiling (center-right)", "Electrical outlets on left wall"],
    },
    zones: [
      { zoneId: "lr_z1", name: "Seating Area", type: "primary", xPercent: 30, yPercent: 50, wPercent: 45, hPercent: 50, description: "Main sofa and coffee table zone" },
      { zoneId: "lr_z2", name: "TV Wall", type: "media", xPercent: 0, yPercent: 20, wPercent: 20, hPercent: 60, description: "Wall-mounted TV and entertainment area" },
      { zoneId: "lr_z3", name: "Entry Transition", type: "circulation", xPercent: 60, yPercent: 20, wPercent: 40, hPercent: 80, description: "Front door entry and hallway transition" },
      { zoneId: "lr_z4", name: "Window Wall", type: "natural_light", xPercent: 20, yPercent: 10, wPercent: 30, hPercent: 30, description: "Window area with natural light" },
    ],
    existingObjects: [
      { objectId: "lr_obj1", label: "Front Door", category: "Architecture", isReplaceable: false, isFixedArchitecture: true, notes: "Beautiful stained glass door - keep" },
      { objectId: "lr_obj2", label: "Hardwood Flooring", category: "Architecture", isReplaceable: false, isFixedArchitecture: true, notes: "Original hardwood in good condition" },
      { objectId: "lr_obj3", label: "Ceiling Recessed Lights", category: "Lighting", isReplaceable: true, isFixedArchitecture: false, notes: "Can be swapped for different recessed trim" },
      { objectId: "lr_obj4", label: "HVAC Ceiling Vent", category: "Architecture", isReplaceable: false, isFixedArchitecture: true, notes: "Fixed HVAC - cannot move" },
      { objectId: "lr_obj5", label: "Wall-Mounted TV", category: "Electronics", isReplaceable: true, isFixedArchitecture: false, notes: "TV can be upgraded or repositioned" },
    ],
  },
  kt: {
    room: "kt",
    cameraView: {
      viewName: "Kitchen - Island View",
      description: "View from dining area toward kitchen island, cabinets, and appliances",
      angleApprox: "~120° standard, eye-level",
      notes: "Island with seating in foreground. Upper and lower cabinets. Stainless appliances.",
    },
    architecture: {
      walls: ["Back wall with upper/lower cabinets", "Left wall with window above sink", "Right wall partial open to dining"],
      doors: ["Open archway to dining room"],
      windows: ["Window above kitchen sink (left wall)"],
      ceiling: ["Flat white ceiling with recessed lights"],
      floor: ["Tile or hardwood (varies by redesign)"],
      stairs: [],
      builtIns: ["Kitchen island with overhang for seating"],
      fireplace: [],
      kitchenCabinets: ["Upper cabinets - white shaker style", "Lower cabinets - white shaker style", "Island cabinets"],
      countertops: ["Granite or quartz countertops on perimeter", "Island countertop"],
      fixedElements: ["Plumbing at sink location", "Gas line for range", "Electrical for hood vent"],
    },
    zones: [
      { zoneId: "kt_z1", name: "Island Seating", type: "dining", xPercent: 20, yPercent: 55, wPercent: 60, hPercent: 35, description: "Bar stool seating at island" },
      { zoneId: "kt_z2", name: "Cooking Zone", type: "work", xPercent: 40, yPercent: 10, wPercent: 40, hPercent: 45, description: "Range, hood, and prep area" },
      { zoneId: "kt_z3", name: "Sink Zone", type: "work", xPercent: 0, yPercent: 20, wPercent: 30, hPercent: 40, description: "Sink and dishwasher area" },
    ],
    existingObjects: [
      { objectId: "kt_obj1", label: "Kitchen Island", category: "Architecture", isReplaceable: false, isFixedArchitecture: true, notes: "Structural island - keep position" },
      { objectId: "kt_obj2", label: "Upper Cabinets", category: "Architecture", isReplaceable: false, isFixedArchitecture: true, notes: "Can repaint/reface but not move" },
      { objectId: "kt_obj3", label: "Countertops", category: "Renovation", isReplaceable: true, isFixedArchitecture: false, notes: "Can be replaced with new material" },
      { objectId: "kt_obj4", label: "Stainless Appliances", category: "Appliances", isReplaceable: true, isFixedArchitecture: false, notes: "Fridge, range, dishwasher" },
    ],
  },
  en: {
    room: "en",
    cameraView: {
      viewName: "Entryway - Interior View",
      description: "View from inside looking toward front door and entry console area",
      angleApprox: "~90° narrow, eye-level",
      notes: "Front door with sidelights. Coat closet on left. Narrow hallway.",
    },
    architecture: {
      walls: ["Left wall (closet)", "Right wall (open to living room)", "Front wall with door"],
      doors: ["Front entry door with sidelights", "Coat closet door (left)"],
      windows: ["Sidelight windows flanking front door"],
      ceiling: ["Standard 8ft ceiling"],
      floor: ["Hardwood continuation from living room"],
      stairs: [],
      builtIns: ["Coat closet"],
      fireplace: [],
      kitchenCabinets: [],
      countertops: [],
      fixedElements: ["Doorbell wiring", "Overhead light junction box"],
    },
    zones: [
      { zoneId: "en_z1", name: "Entry Landing", type: "circulation", xPercent: 20, yPercent: 40, wPercent: 60, hPercent: 50, description: "Main landing area inside front door" },
      { zoneId: "en_z2", name: "Console Area", type: "display", xPercent: 10, yPercent: 30, wPercent: 35, hPercent: 40, description: "Wall space for console table and mirror" },
    ],
    existingObjects: [
      { objectId: "en_obj1", label: "Front Door", category: "Architecture", isReplaceable: false, isFixedArchitecture: true, notes: "Keep - matches exterior" },
      { objectId: "en_obj2", label: "Coat Closet", category: "Architecture", isReplaceable: false, isFixedArchitecture: true, notes: "Built-in closet" },
      { objectId: "en_obj3", label: "Hardwood Floor", category: "Architecture", isReplaceable: false, isFixedArchitecture: true, notes: "Continuous with living room" },
    ],
  },
  dr: {
    room: "dr",
    cameraView: {
      viewName: "Dining Room - Table View",
      description: "View centered on dining table with chandelier above, looking toward window wall",
      angleApprox: "~110° standard, eye-level",
      notes: "Formal dining space adjacent to kitchen. Window provides natural light.",
    },
    architecture: {
      walls: ["Window wall (back)", "Left wall (shared with kitchen)", "Right wall with art space"],
      doors: ["Open archway to kitchen", "Possible doorway to hallway"],
      windows: ["Large window on back wall"],
      ceiling: ["Flat ceiling with chandelier junction box centered over table area"],
      floor: ["Hardwood flooring"],
      stairs: [],
      builtIns: [],
      fireplace: [],
      kitchenCabinets: [],
      countertops: [],
      fixedElements: ["Ceiling electrical box for chandelier", "Baseboard heating (if present)"],
    },
    zones: [
      { zoneId: "dr_z1", name: "Dining Table Zone", type: "primary", xPercent: 20, yPercent: 30, wPercent: 60, hPercent: 50, description: "Table and chairs area" },
      { zoneId: "dr_z2", name: "Sideboard Wall", type: "storage", xPercent: 70, yPercent: 30, wPercent: 25, hPercent: 40, description: "Buffet/sideboard placement" },
      { zoneId: "dr_z3", name: "Window Zone", type: "natural_light", xPercent: 20, yPercent: 10, wPercent: 60, hPercent: 25, description: "Window with curtain rod" },
    ],
    existingObjects: [
      { objectId: "dr_obj1", label: "Ceiling Junction Box", category: "Architecture", isReplaceable: false, isFixedArchitecture: true, notes: "Fixed location for chandelier" },
      { objectId: "dr_obj2", label: "Window", category: "Architecture", isReplaceable: false, isFixedArchitecture: true, notes: "Large window - keep" },
      { objectId: "dr_obj3", label: "Hardwood Floor", category: "Architecture", isReplaceable: false, isFixedArchitecture: true, notes: "Continuous flooring" },
    ],
  },
  bp: {
    room: "bp",
    cameraView: {
      viewName: "Bonus/Prayer Room - Front View",
      description: "View of dedicated prayer/pooja room or bonus space",
      angleApprox: "~90° standard, eye-level",
      notes: "Small dedicated space for prayer/meditation. May have built-in shelf or niche.",
    },
    architecture: {
      walls: ["Back wall (focal wall for mandir)", "Side walls"],
      doors: ["Single entry door or open archway"],
      windows: ["Small window or none"],
      ceiling: ["Standard ceiling, possibly with cove lighting potential"],
      floor: ["Hardwood or tile"],
      stairs: [],
      builtIns: ["Possible wall niche for mandir"],
      fireplace: [],
      kitchenCabinets: [],
      countertops: [],
      fixedElements: ["Electrical outlet for LED strips"],
    },
    zones: [
      { zoneId: "bp_z1", name: "Mandir Zone", type: "focal", xPercent: 25, yPercent: 15, wPercent: 50, hPercent: 60, description: "Main prayer/mandir area" },
      { zoneId: "bp_z2", name: "Seating Zone", type: "meditation", xPercent: 15, yPercent: 65, wPercent: 70, hPercent: 30, description: "Floor seating/cushion area" },
    ],
    existingObjects: [
      { objectId: "bp_obj1", label: "Wall Niche", category: "Architecture", isReplaceable: false, isFixedArchitecture: true, notes: "Built-in niche if present" },
      { objectId: "bp_obj2", label: "Floor", category: "Architecture", isReplaceable: false, isFixedArchitecture: true, notes: "May want to add marble tile" },
    ],
  },
  pb: {
    room: "pb",
    cameraView: {
      viewName: "Primary Bedroom - Bed View",
      description: "View from doorway looking toward bed, nightstands, and window",
      angleApprox: "~120° standard, eye-level",
      notes: "Master bedroom with queen/king bed centered. Windows on far wall. Walk-in closet door visible.",
    },
    architecture: {
      walls: ["Headboard wall", "Window wall", "Closet wall", "Entry wall"],
      doors: ["Entry door", "Walk-in closet door", "Possible en-suite bathroom door"],
      windows: ["1-2 windows on far wall"],
      ceiling: ["Flat ceiling, possibly tray ceiling", "Ceiling fan junction box"],
      floor: ["Carpet or hardwood"],
      stairs: [],
      builtIns: ["Walk-in closet"],
      fireplace: [],
      kitchenCabinets: [],
      countertops: [],
      fixedElements: ["Ceiling fan/light junction box", "Outlets on each side of bed"],
    },
    zones: [
      { zoneId: "pb_z1", name: "Bed Zone", type: "primary", xPercent: 20, yPercent: 25, wPercent: 60, hPercent: 55, description: "Bed, nightstands, headboard" },
      { zoneId: "pb_z2", name: "Seating Nook", type: "secondary", xPercent: 70, yPercent: 30, wPercent: 25, hPercent: 40, description: "Accent chair or reading area" },
      { zoneId: "pb_z3", name: "Window Zone", type: "natural_light", xPercent: 60, yPercent: 10, wPercent: 35, hPercent: 25, description: "Window with curtains" },
    ],
    existingObjects: [
      { objectId: "pb_obj1", label: "Ceiling Fan Box", category: "Architecture", isReplaceable: false, isFixedArchitecture: true, notes: "Fixed electrical for fan/light" },
      { objectId: "pb_obj2", label: "Closet Door", category: "Architecture", isReplaceable: false, isFixedArchitecture: true, notes: "Walk-in closet access" },
      { objectId: "pb_obj3", label: "Windows", category: "Architecture", isReplaceable: false, isFixedArchitecture: true, notes: "Natural light source" },
    ],
  },
  ba: {
    room: "ba",
    cameraView: {
      viewName: "Bathroom - Vanity View",
      description: "View of bathroom vanity, mirror, and shower/tub area",
      angleApprox: "~90° standard, eye-level",
      notes: "Standard bathroom with vanity, mirror, toilet, and tub/shower combo.",
    },
    architecture: {
      walls: ["Vanity wall", "Shower/tub wall", "Toilet wall"],
      doors: ["Entry door"],
      windows: ["Small window (if present, usually frosted)"],
      ceiling: ["Standard ceiling with exhaust fan"],
      floor: ["Tile flooring"],
      stairs: [],
      builtIns: ["Vanity cabinet", "Medicine cabinet or mirror"],
      fireplace: [],
      kitchenCabinets: [],
      countertops: ["Vanity countertop"],
      fixedElements: ["Plumbing rough-ins", "Exhaust fan", "GFCI outlets"],
    },
    zones: [
      { zoneId: "ba_z1", name: "Vanity Zone", type: "primary", xPercent: 20, yPercent: 15, wPercent: 50, hPercent: 50, description: "Vanity, mirror, and lighting" },
      { zoneId: "ba_z2", name: "Shower/Tub Zone", type: "wet", xPercent: 10, yPercent: 20, wPercent: 35, hPercent: 70, description: "Shower or tub enclosure" },
      { zoneId: "ba_z3", name: "Floor Zone", type: "floor", xPercent: 20, yPercent: 70, wPercent: 60, hPercent: 25, description: "Floor area for mat and storage" },
    ],
    existingObjects: [
      { objectId: "ba_obj1", label: "Plumbing Rough-ins", category: "Architecture", isReplaceable: false, isFixedArchitecture: true, notes: "Cannot move plumbing easily" },
      { objectId: "ba_obj2", label: "Exhaust Fan", category: "Architecture", isReplaceable: false, isFixedArchitecture: true, notes: "Required ventilation" },
      { objectId: "ba_obj3", label: "GFCI Outlet", category: "Architecture", isReplaceable: false, isFixedArchitecture: true, notes: "Code-required near water" },
    ],
  },
  by: {
    room: "by",
    cameraView: {
      viewName: "Backyard - Patio View",
      description: "View of backyard patio/deck area with seating and landscaping",
      angleApprox: "~140° wide, eye-level from back door",
      notes: "Outdoor living space. Patio or deck. Fence line visible. Possible fire pit area.",
    },
    architecture: {
      walls: ["House exterior wall (behind)", "Fence line (perimeter)"],
      doors: ["Back door / sliding glass door to house"],
      windows: ["House windows visible from outside"],
      ceiling: ["Open sky / possible pergola"],
      floor: ["Patio pavers, deck boards, or grass"],
      stairs: ["Possible step down from door to patio level"],
      builtIns: ["Possible built-in planter beds"],
      fireplace: ["Possible outdoor fireplace or fire pit pad"],
      kitchenCabinets: [],
      countertops: [],
      fixedElements: ["Exterior electrical outlet", "Hose bib", "Drainage"],
    },
    zones: [
      { zoneId: "by_z1", name: "Seating Area", type: "primary", xPercent: 20, yPercent: 35, wPercent: 50, hPercent: 40, description: "Main outdoor seating/lounge" },
      { zoneId: "by_z2", name: "Fire Pit Zone", type: "focal", xPercent: 30, yPercent: 60, wPercent: 40, hPercent: 30, description: "Fire pit or gathering area" },
      { zoneId: "by_z3", name: "Garden Edge", type: "landscape", xPercent: 0, yPercent: 20, wPercent: 20, hPercent: 60, description: "Planting beds and landscaping" },
    ],
    existingObjects: [
      { objectId: "by_obj1", label: "Fence", category: "Architecture", isReplaceable: false, isFixedArchitecture: true, notes: "Property line fence" },
      { objectId: "by_obj2", label: "Patio Surface", category: "Architecture", isReplaceable: false, isFixedArchitecture: true, notes: "Existing patio pavers or concrete" },
      { objectId: "by_obj3", label: "Back Door", category: "Architecture", isReplaceable: false, isFixedArchitecture: true, notes: "Access point from house" },
    ],
  },
};

// Generate a full SceneMap for a specific image
export function getSceneMap(imageId: string): SceneMap | null {
  const parts = imageId.split("_");
  if (parts.length !== 4) return null;

  const room = parts[0] as Room;
  const style = parts[1] as Style;
  const budget = parts[2] as Budget;

  const sceneData = ROOM_SCENE_DATA[room];
  if (!sceneData) return null;

  const markers = getMarkersForImage(imageId);

  // Build replaceable slots from markers
  const replaceableSlots = markers
    .filter(m => m.isReplaceable)
    .map(m => ({
      slotId: m.slotId,
      name: m.label,
      category: m.category,
      zoneId: sceneData.zones[0]?.zoneId || "",
      currentItemId: m.productId || "",
      allowedAlternatives: [],
      constraints: {
        sizeRange: "standard",
        styleRules: [style],
        budgetRules: [budget],
        mustPreserveClearance: true,
        mustNotBlockDoor: true,
        mustNotBlockWalkway: true,
      },
    }));

  // Build design items from markers
  const addedDesignItems = markers.map(m => ({
    itemId: m.id,
    markerNumber: m.markerNumber,
    label: m.label,
    category: m.category,
    bbox: { x: m.xPercent - 5, y: m.yPercent - 5, w: 10, h: 10 },
    linkedProductId: m.productId || "",
    visible: m.isVisible,
    replaceable: m.isReplaceable,
    confidence: m.confidence,
    notes: m.note || "",
  }));

  // Build existing objects with confidence
  const existingObjects = sceneData.existingObjects.map(obj => ({
    ...obj,
    bbox: { x: 0, y: 0, w: 100, h: 100 },
    confidence: "high" as const,
  }));

  // Annotation audit
  const verifiedCount = markers.filter(m => m.validationStatus === "verified").length;
  const placeholderCount = markers.filter(m => m.validationStatus === "placeholder").length;
  const coveragePercent = markers.length > 0 ? Math.round((verifiedCount / markers.length) * 100) : 0;

  return {
    imageId,
    room,
    style,
    budgetTier: budget,
    sourceImagePath: ROOMS[room]?.originalPhoto || "",
    generatedImageVariants: [],
    cameraView: sceneData.cameraView,
    architecture: sceneData.architecture,
    zones: sceneData.zones,
    existingObjects,
    addedDesignItems,
    replaceableSlots,
    constraints: {
      keepArchitecture: true,
      keepRoomDimensions: true,
      keepWindowDoorPositions: true,
      keepFixedCabinets: true,
      keepFlooring: true,
      keepStructuralIdentity: true,
    },
    markerMap: markers,
    issues: placeholderCount > 0 ? [`${placeholderCount} placeholder products need verification`] : [],
    annotationAudit: {
      coveragePercent,
      mismatches: [],
      unverifiedProducts: markers.filter(m => m.validationStatus === "placeholder").map(m => m.label),
      missingMarkers: [],
    },
  };
}

// Get all scene maps for all images
export function getAllSceneMaps(): SceneMap[] {
  const rooms: Room[] = ["lr", "kt", "en", "dr", "bp", "pb", "ba", "by"];
  const styles: Style[] = ["mi", "st", "wm"];
  const budgets: Budget[] = ["el", "lb", "mb"];
  const models = ["bp", "gpt"];
  const maps: SceneMap[] = [];

  for (const room of rooms) {
    for (const style of styles) {
      for (const budget of budgets) {
        for (const model of models) {
          const imageId = `${room}_${style}_${budget}_${model}`;
          const map = getSceneMap(imageId);
          if (map) maps.push(map);
        }
      }
    }
  }
  return maps;
}

// Get scene map statistics
export function getSceneMapStats() {
  const rooms: Room[] = ["lr", "kt", "en", "dr", "bp", "pb", "ba", "by"];
  return {
    totalSourceImages: 8,
    totalGeneratedImages: 144,
    roomsWithSceneMaps: rooms.length,
    roomsMissing: 0,
  };
}
