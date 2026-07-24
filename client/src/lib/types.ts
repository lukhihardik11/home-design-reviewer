// ===== Core Domain Types for 124 Crain Rd Redesign Review V4 =====
// Design Iteration System with Scene Maps, Replace-Item Workflow, and AI Generation

export type Room = "lr" | "kt" | "en" | "dr" | "bp" | "pb" | "ba" | "by";
export type Style = "mi" | "st" | "wm";
export type Budget = "el" | "lb" | "mb";
export type Model = "bp" | "gpt";

export type ReviewStatus = "pending" | "approved" | "maybe" | "regenerate" | "rejected";
export type MarkerType = "decor" | "furniture" | "lighting" | "smart" | "renovation" | "safety" | "architecture";
export type BuyTiming = "before_move" | "week_1" | "month_1" | "month_3" | "later";
export type ProductStatus = "idea" | "want" | "wait_for_sale" | "buy_after_measurement" | "buy_now" | "bought" | "avoid";

// ===== Validation & Confidence =====
export type ValidationStatus = "verified" | "estimated" | "placeholder" | "needs_replacement";
export type Confidence = "high" | "medium" | "low";

// ===== Image Record =====
export interface ImageRecord {
  id: string;
  room: Room;
  style: Style;
  budget: Budget;
  model: Model;
  imagePath: string;
  sourceImagePath: string;
  pairImageId: string;
  estimatedCost: number;
  score: number;
  reviewStatus: ReviewStatus;
  notes: string;
  regenerationNotes: string;
  decisionNotes: string;
  favorite: boolean;
}

// ===== Product Record (V4 - with validation) =====
export interface ProductRecord {
  id: string;
  name: string;
  retailer: string;
  url: string;
  price: number | null;
  estimatedPriceRange: string | null;
  category: string;
  room: Room;
  style: Style;
  budget: Budget;
  imageIds: string[];
  buyTiming: BuyTiming;
  isSmartItem: boolean;
  measurementRequired: boolean;
  targetPrice: number | null;
  description: string;
  notes: string;
  alternativeGroupId: string | null;
  dimensions: string | null;
  material: string | null;
  validationStatus: ValidationStatus;
  source: "researched" | "placeholder" | "demo";
  compatibleSlots: string[];
  usedInVariants: string[];
}

// ===== Image Marker (V4 - with confidence & validation) =====
export interface ImageMarker {
  id: string;
  imageId: string;
  productId: string;
  slotId: string;
  markerNumber: number;
  label: string;
  category: string;
  xPercent: number;
  yPercent: number;
  mobileXPercent?: number;
  mobileYPercent?: number;
  isSmartItem: boolean;
  markerType: MarkerType;
  buyTiming: BuyTiming;
  price: number | null;
  estimatedPriceRange: string | null;
  retailer: string;
  room: Room;
  style: Style;
  budgetTier: Budget;
  note: string;
  isVisible: boolean;
  confidence: Confidence;
  validationStatus: ValidationStatus;
  isReplaceable: boolean;
}

// ===== Scene Map =====
export interface SceneMap {
  imageId: string;
  room: Room;
  style: Style;
  budgetTier: Budget;
  sourceImagePath: string;
  generatedImageVariants: string[];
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
  zones: SceneZone[];
  existingObjects: SceneObject[];
  addedDesignItems: DesignItem[];
  replaceableSlots: ReplaceableSlot[];
  constraints: SceneConstraints;
  markerMap: ImageMarker[];
  issues: string[];
  annotationAudit: AnnotationAudit;
}

export interface SceneZone {
  zoneId: string;
  name: string;
  type: string;
  xPercent: number;
  yPercent: number;
  wPercent: number;
  hPercent: number;
  description: string;
}

export interface SceneObject {
  objectId: string;
  label: string;
  category: string;
  bbox: { x: number; y: number; w: number; h: number };
  isReplaceable: boolean;
  isFixedArchitecture: boolean;
  confidence: Confidence;
  notes: string;
}

export interface DesignItem {
  itemId: string;
  markerNumber: number;
  label: string;
  category: string;
  bbox: { x: number; y: number; w: number; h: number };
  linkedProductId: string;
  visible: boolean;
  replaceable: boolean;
  confidence: Confidence;
  notes: string;
}

export interface ReplaceableSlot {
  slotId: string;
  name: string;
  category: string;
  zoneId: string;
  currentItemId: string;
  allowedAlternatives: string[];
  constraints: SlotConstraints;
}

export interface SlotConstraints {
  sizeRange: string;
  styleRules: string[];
  budgetRules: string[];
  mustPreserveClearance: boolean;
  mustNotBlockDoor: boolean;
  mustNotBlockWalkway: boolean;
}

export interface SceneConstraints {
  keepArchitecture: boolean;
  keepRoomDimensions: boolean;
  keepWindowDoorPositions: boolean;
  keepFixedCabinets: boolean;
  keepFlooring: boolean;
  keepStructuralIdentity: boolean;
}

export interface AnnotationAudit {
  coveragePercent: number;
  mismatches: string[];
  unverifiedProducts: string[];
  missingMarkers: string[];
}

// ===== Variant System =====
export interface ImageVariant {
  variantId: string;
  sourceImageId: string;
  parentVariantId: string | null;
  model: Model;
  changeSet: VariantChange[];
  selectedProducts: string[];
  generationPrompt: string;
  imagePath: string;
  createdAt: number;
  status: "draft" | "approved" | "rejected" | "needs_review";
}

export interface VariantChange {
  slotId: string;
  originalProductId: string;
  replacementProductId: string;
  description: string;
}

// ===== Alternative Group =====
export interface AlternativeGroup {
  id: string;
  category: string;
  room: Room;
  slotLabel: string;
  products: AlternativeProduct[];
}

export interface AlternativeProduct {
  productId: string;
  tier: "cheapest" | "best_value" | "mid" | "premium" | "smart" | "used";
  fitNotes: string;
  validationStatus: ValidationStatus;
}

// ===== Regeneration Queue =====
export interface RegenerationItem {
  id: string;
  imageId: string;
  room: Room;
  style: Style;
  budget: Budget;
  model: Model;
  issueNotes: string;
  replacements: VariantChange[];
  prompt: string;
  preferredModel: Model;
  status: "queued" | "generating" | "completed" | "failed";
  createdAt: number;
  completedAt: number | null;
  resultVariantId: string | null;
}

// ===== Wishlist Item =====
export interface WishlistItemRecord {
  productId: string;
  name: string;
  store: string;
  url: string;
  price: number | null;
  estimatedPriceRange: string | null;
  room: Room;
  style: Style;
  budget: Budget;
  category: string;
  status: ProductStatus;
  buyTiming: BuyTiming;
  targetPrice: number | null;
  priority: number;
  notes: string;
  addedAt: number;
  isSmart: boolean;
  measurementRequired: boolean;
  validationStatus: ValidationStatus;
}

// ===== Smart Home Item =====
export interface SmartHomeItem {
  id: string;
  name: string;
  category: string;
  room: Room | "whole_home";
  price: number | null;
  estimatedPriceRange: string | null;
  url?: string;
  store: string;
  protocols: string[];
  requiresElectrician: boolean;
  neutralWireRequired: boolean;
  priority: "must_have" | "nice_to_have" | "wait_for_sale";
  buyTiming: BuyTiming;
  description: string;
  validationStatus: ValidationStatus;
}

// ===== Model Comparison =====
export interface ModelComparison {
  room: Room;
  style: Style;
  budget: Budget;
  gptImageId: string;
  bpImageId: string;
  scores: Record<CriteriaKey, { gpt: number; bp: number }>;
  winner: "gpt" | "bp" | "neither" | "gpt_layout_bp_style" | "bp_layout_gpt_colors" | null;
  notes: string;
}

// ===== Comparison Criteria =====
export const COMPARISON_CRITERIA = [
  { key: "room_accuracy", label: "Room Accuracy", description: "Fidelity to room dimensions and architecture" },
  { key: "feature_preservation", label: "Feature Preservation", description: "Retention of key features from input" },
  { key: "budget_realism", label: "Budget Realism", description: "Realistic for the target budget range" },
  { key: "theme_consistency", label: "Theme Consistency", description: "Coherence in style, materials, and vibe" },
  { key: "item_placement", label: "Item Placement", description: "Furniture layout and flow quality" },
  { key: "smart_item_visibility", label: "Smart Item Visibility", description: "Key items are clear and easy to see" },
  { key: "shopping_usefulness", label: "Shopping Usefulness", description: "Ease of identifying and shopping items" },
] as const;

export type CriteriaKey = typeof COMPARISON_CRITERIA[number]["key"];

// ===== Smart Home Categories =====
export const SMART_HOME_CATEGORIES = [
  "smart_switches",
  "thermostat",
  "leak_sensors",
  "smart_lock",
  "smart_doorbell",
  "outdoor_lights",
  "under_cabinet_lights",
  "garage_controller",
  "motion_sensors",
  "smart_plugs",
] as const;

export type SmartHomeCategory = typeof SMART_HOME_CATEGORIES[number];

// ===== Measurement Item =====
export interface MeasurementItem {
  id: string;
  label: string;
  category: string;
  room: Room | "whole_home";
  value: string;
  unit: string;
  required: boolean;
  completed: boolean;
  notes: string;
  relatedProductIds: string[];
}

// ===== Budget Scenario =====
export interface BudgetScenario {
  id: string;
  name: string;
  description: string;
  selections: Record<string, string>;
  totalEstimate: number;
}

// ===== Swap Record =====
export interface SwapRecord {
  imageId: string;
  markerId: string;
  slotId: string;
  originalProductId: string;
  swappedProductId: string;
  swappedAt: number;
}

// ===== Data Health =====
export interface DataHealth {
  totalImagesExpected: number;
  totalImagesFound: number;
  totalImagesIndexed: number;
  brokenImagePaths: string[];
  missingPairs: string[];
  totalProducts: number;
  totalMarkers: number;
  productsWithoutMarkers: number;
  smartItemsCount: number;
  missingDataWarnings: string[];
  placeholderProducts: number;
  verifiedProducts: number;
  suspiciousPriceAlerts: number;
  annotationMismatches: number;
  sceneMapsComplete: number;
  sceneMapsIncomplete: number;
}

// ===== Marker Coverage =====
export interface MarkerCoverage {
  imageId: string;
  totalProducts: number;
  visibleMarkers: number;
  unmarkedProducts: number;
  smartItemsMarked: number;
  missingDataWarnings: string[];
}

// ===== QA Alert =====
export interface QAAlert {
  id: string;
  type: "wrong_label" | "suspicious_price" | "missing_marker" | "placeholder_product" | "annotation_mismatch" | "missing_data";
  severity: "critical" | "warning" | "info";
  imageId?: string;
  productId?: string;
  markerId?: string;
  description: string;
  suggestedFix: string;
  resolved: boolean;
}
