// Data layer for 124 Crain Rd Redesign Review Dashboard
// All image paths use manus-storage CDN

export type Room = "lr" | "kt" | "en" | "dr" | "bp" | "pb" | "ba" | "by";
export type Style = "mi" | "st" | "wm";
export type Budget = "el" | "lb" | "mb";
export type Model = "bp" | "gpt";

export const ROOMS: Record<Room, { label: string; icon: string; originalPhoto: string }> = {
  lr: { label: "Living Room", icon: "sofa", originalPhoto: "/manus-storage/original_photo_04_e10d62c7.jpg" },
  kt: { label: "Kitchen", icon: "cooking-pot", originalPhoto: "/manus-storage/original_photo_06_4e6ae6e5.jpg" },
  en: { label: "Entry", icon: "door-open", originalPhoto: "/manus-storage/original_photo_10_71a6b0e8.jpg" },
  dr: { label: "Dining Room", icon: "utensils", originalPhoto: "/manus-storage/original_photo_14_522ecbaf.jpg" },
  bp: { label: "Basement / Pooja", icon: "lamp", originalPhoto: "/manus-storage/original_photo_30_93d3900a.jpg" },
  pb: { label: "Primary Bedroom", icon: "bed", originalPhoto: "/manus-storage/original_photo_18_525a590c.jpg" },
  ba: { label: "Bathroom", icon: "bath", originalPhoto: "/manus-storage/original_photo_25_db18dce0.jpg" },
  by: { label: "Backyard", icon: "trees", originalPhoto: "/manus-storage/original_photo_40_d4cda52b.jpg" },
};

export const STYLES: Record<Style, { label: string; short: string; color: string }> = {
  mi: { label: "Modern Indian Transitional", short: "Modern Indian", color: "#C49A6C" },
  st: { label: "Soft Traditional", short: "Soft Traditional", color: "#7A9E7E" },
  wm: { label: "Warm Minimal", short: "Warm Minimal", color: "#8B7355" },
};

export const BUDGETS: Record<Budget, { label: string; range: string; min: number; max: number }> = {
  el: { label: "Extremely Low", range: "$1K – $10K", min: 1000, max: 10000 },
  lb: { label: "Low Budget", range: "$10K – $30K", min: 10000, max: 30000 },
  mb: { label: "Mid Budget", range: "$30K – $50K", min: 30000, max: 50000 },
};

export const MODELS: Record<Model, { label: string; short: string }> = {
  bp: { label: "Gemini Nano / Banana Pro", short: "Banana Pro" },
  gpt: { label: "GPT Image", short: "GPT" },
};

// Image path mapping - systematic naming convention
const IMAGE_MAP: Record<string, string> = {
  "ba_mi_el_bp": "/manus-storage/ba_mi_el_bp_9772d5d7.png",
  "ba_mi_el_gpt": "/manus-storage/ba_mi_el_gpt_bdc84a79.png",
  "ba_mi_lb_bp": "/manus-storage/ba_mi_lb_bp_4a9a2bcf.png",
  "ba_mi_lb_gpt": "/manus-storage/ba_mi_lb_gpt_850ab397.png",
  "ba_mi_mb_bp": "/manus-storage/ba_mi_mb_bp_de74395a.png",
  "ba_mi_mb_gpt": "/manus-storage/ba_mi_mb_gpt_62b61b25.png",
  "ba_st_el_bp": "/manus-storage/ba_st_el_bp_e35d8a3a.png",
  "ba_st_el_gpt": "/manus-storage/ba_st_el_gpt_ca30613e.png",
  "ba_st_lb_bp": "/manus-storage/ba_st_lb_bp_f7884bb0.png",
  "ba_st_lb_gpt": "/manus-storage/ba_st_lb_gpt_a5e11b33.png",
  "ba_st_mb_bp": "/manus-storage/ba_st_mb_bp_b004a853.png",
  "ba_st_mb_gpt": "/manus-storage/ba_st_mb_gpt_fa9353db.png",
  "ba_wm_el_bp": "/manus-storage/ba_wm_el_bp_7e1dc153.png",
  "ba_wm_el_gpt": "/manus-storage/ba_wm_el_gpt_6193120a.png",
  "ba_wm_lb_bp": "/manus-storage/ba_wm_lb_bp_36c6d1e3.png",
  "ba_wm_lb_gpt": "/manus-storage/ba_wm_lb_gpt_b72cda2b.png",
  "ba_wm_mb_bp": "/manus-storage/ba_wm_mb_bp_ffd8d4df.png",
  "ba_wm_mb_gpt": "/manus-storage/ba_wm_mb_gpt_8218543d.png",
  "bp_mi_el_bp": "/manus-storage/bp_mi_el_bp_69ea1e10.png",
  "bp_mi_el_gpt": "/manus-storage/bp_mi_el_gpt_edd65fcd.png",
  "bp_mi_lb_bp": "/manus-storage/bp_mi_lb_bp_464f0733.png",
  "bp_mi_lb_gpt": "/manus-storage/bp_mi_lb_gpt_bc6ade51.png",
  "bp_mi_mb_bp": "/manus-storage/bp_mi_mb_bp_684cf756.png",
  "bp_mi_mb_gpt": "/manus-storage/bp_mi_mb_gpt_66343176.png",
  "bp_st_el_bp": "/manus-storage/bp_st_el_bp_1b80a14f.png",
  "bp_st_el_gpt": "/manus-storage/bp_st_el_gpt_4b251528.png",
  "bp_st_lb_bp": "/manus-storage/bp_st_lb_bp_7a9246d8.png",
  "bp_st_lb_gpt": "/manus-storage/bp_st_lb_gpt_edb752ec.png",
  "bp_st_mb_bp": "/manus-storage/bp_st_mb_bp_9cc1dc0b.png",
  "bp_st_mb_gpt": "/manus-storage/bp_st_mb_gpt_c40593ab.png",
  "bp_wm_el_bp": "/manus-storage/bp_wm_el_bp_e9addbd3.png",
  "bp_wm_el_gpt": "/manus-storage/bp_wm_el_gpt_a5215d81.png",
  "bp_wm_lb_bp": "/manus-storage/bp_wm_lb_bp_a6da7c99.png",
  "bp_wm_lb_gpt": "/manus-storage/bp_wm_lb_gpt_895ee0c1.png",
  "bp_wm_mb_bp": "/manus-storage/bp_wm_mb_bp_bdf2b3cf.png",
  "bp_wm_mb_gpt": "/manus-storage/bp_wm_mb_gpt_5df29690.png",
  "by_mi_el_bp": "/manus-storage/by_mi_el_bp_59f6df0f.png",
  "by_mi_el_gpt": "/manus-storage/by_mi_el_gpt_fb1c7be1.png",
  "by_mi_lb_bp": "/manus-storage/by_mi_lb_bp_c12b6491.png",
  "by_mi_lb_gpt": "/manus-storage/by_mi_lb_gpt_ff6c17bf.png",
  "by_mi_mb_bp": "/manus-storage/by_mi_mb_bp_0815d620.png",
  "by_mi_mb_gpt": "/manus-storage/by_mi_mb_gpt_1e5216c7.png",
  "by_st_el_bp": "/manus-storage/by_st_el_bp_3ce35b39.png",
  "by_st_el_gpt": "/manus-storage/by_st_el_gpt_696a9811.png",
  "by_st_lb_bp": "/manus-storage/by_st_lb_bp_34ca9e1b.png",
  "by_st_lb_gpt": "/manus-storage/by_st_lb_gpt_cc6cc81d.png",
  "by_st_mb_bp": "/manus-storage/by_st_mb_bp_7a0c9ff2.png",
  "by_st_mb_gpt": "/manus-storage/by_st_mb_gpt_4b3cef5d.png",
  "by_wm_el_bp": "/manus-storage/by_wm_el_bp_9526b224.png",
  "by_wm_el_gpt": "/manus-storage/by_wm_el_gpt_8ed97b38.png",
  "by_wm_lb_bp": "/manus-storage/by_wm_lb_bp_3a8cc30a.png",
  "by_wm_lb_gpt": "/manus-storage/by_wm_lb_gpt_e338b42b.png",
  "by_wm_mb_bp": "/manus-storage/by_wm_mb_bp_4e0d1fe6.png",
  "by_wm_mb_gpt": "/manus-storage/by_wm_mb_gpt_72f4dbf0.png",
  "dr_mi_el_bp": "/manus-storage/dr_mi_el_bp_ef5620d3.png",
  "dr_mi_el_gpt": "/manus-storage/dr_mi_el_gpt_60aeb3e4.png",
  "dr_mi_lb_bp": "/manus-storage/dr_mi_lb_bp_8fcfdf21.png",
  "dr_mi_lb_gpt": "/manus-storage/dr_mi_lb_gpt_2637c1df.png",
  "dr_mi_mb_bp": "/manus-storage/dr_mi_mb_bp_eac360e3.png",
  "dr_mi_mb_gpt": "/manus-storage/dr_mi_mb_gpt_cead53bf.png",
  "dr_st_el_bp": "/manus-storage/dr_st_el_bp_1bd9f475.png",
  "dr_st_el_gpt": "/manus-storage/dr_st_el_gpt_e3657c02.png",
  "dr_st_lb_bp": "/manus-storage/dr_st_lb_bp_bc25a156.png",
  "dr_st_lb_gpt": "/manus-storage/dr_st_lb_gpt_16b5ba82.png",
  "dr_st_mb_bp": "/manus-storage/dr_st_mb_bp_21110c1d.png",
  "dr_st_mb_gpt": "/manus-storage/dr_st_mb_gpt_6802291f.png",
  "dr_wm_el_bp": "/manus-storage/dr_wm_el_bp_2904ffe6.png",
  "dr_wm_el_gpt": "/manus-storage/dr_wm_el_gpt_53b6757c.png",
  "dr_wm_lb_bp": "/manus-storage/dr_wm_lb_bp_bf8c7da9.png",
  "dr_wm_lb_gpt": "/manus-storage/dr_wm_lb_gpt_c46ebcb7.png",
  "dr_wm_mb_bp": "/manus-storage/dr_wm_mb_bp_c2161e33.png",
  "dr_wm_mb_gpt": "/manus-storage/dr_wm_mb_gpt_a241c44a.png",
  "en_mi_el_bp": "/manus-storage/en_mi_el_bp_2d66152d.png",
  "en_mi_el_gpt": "/manus-storage/en_mi_el_gpt_1f26b506.png",
  "en_mi_lb_bp": "/manus-storage/en_mi_lb_bp_3b30fa3f.png",
  "en_mi_lb_gpt": "/manus-storage/en_mi_lb_gpt_16546302.png",
  "en_mi_mb_bp": "/manus-storage/en_mi_mb_bp_6cf1ae55.png",
  "en_mi_mb_gpt": "/manus-storage/en_mi_mb_gpt_c41c06c8.png",
  "en_st_el_bp": "/manus-storage/en_st_el_bp_2d03ecfd.png",
  "en_st_el_gpt": "/manus-storage/en_st_el_gpt_f73e062e.png",
  "en_st_lb_bp": "/manus-storage/en_st_lb_bp_34be8031.png",
  "en_st_lb_gpt": "/manus-storage/en_st_lb_gpt_cd88db8a.png",
  "en_st_mb_bp": "/manus-storage/en_st_mb_bp_ba556cbb.png",
  "en_st_mb_gpt": "/manus-storage/en_st_mb_gpt_3417f3e0.png",
  "en_wm_el_bp": "/manus-storage/en_wm_el_bp_82499dd2.png",
  "en_wm_el_gpt": "/manus-storage/en_wm_el_gpt_655abeda.png",
  "en_wm_lb_bp": "/manus-storage/en_wm_lb_bp_42be2b59.png",
  "en_wm_lb_gpt": "/manus-storage/en_wm_lb_gpt_30475cc3.png",
  "en_wm_mb_bp": "/manus-storage/en_wm_mb_bp_ace06473.png",
  "en_wm_mb_gpt": "/manus-storage/en_wm_mb_gpt_c6198169.png",
  "kt_mi_el_bp": "/manus-storage/kt_mi_el_bp_efaedede.png",
  "kt_mi_el_gpt": "/manus-storage/kt_mi_el_gpt_8ffa8dfd.png",
  "kt_mi_lb_bp": "/manus-storage/kt_mi_lb_bp_bedd1507.png",
  "kt_mi_lb_gpt": "/manus-storage/kt_mi_lb_gpt_5f41e2ea.png",
  "kt_mi_mb_bp": "/manus-storage/kt_mi_mb_bp_f4eb0515.png",
  "kt_mi_mb_gpt": "/manus-storage/kt_mi_mb_gpt_d6327b38.png",
  "kt_st_el_bp": "/manus-storage/kt_st_el_bp_aa99aebb.png",
  "kt_st_el_gpt": "/manus-storage/kt_st_el_gpt_d5cc274a.png",
  "kt_st_lb_bp": "/manus-storage/kt_st_lb_bp_13916d3a.png",
  "kt_st_lb_gpt": "/manus-storage/kt_st_lb_gpt_90557177.png",
  "kt_st_mb_bp": "/manus-storage/kt_st_mb_bp_41d9abd2.png",
  "kt_st_mb_gpt": "/manus-storage/kt_st_mb_gpt_329cf29c.png",
  "kt_wm_el_bp": "/manus-storage/kt_wm_el_bp_178af6b3.png",
  "kt_wm_el_gpt": "/manus-storage/kt_wm_el_gpt_093a8ab7.png",
  "kt_wm_lb_bp": "/manus-storage/kt_wm_lb_bp_67b3dbbb.png",
  "kt_wm_lb_gpt": "/manus-storage/kt_wm_lb_gpt_284a2f63.png",
  "kt_wm_mb_bp": "/manus-storage/kt_wm_mb_bp_13876ed1.png",
  "kt_wm_mb_gpt": "/manus-storage/kt_wm_mb_gpt_bec9f157.png",
  "lr_mi_el_bp": "/manus-storage/lr_mi_el_bp_c91bc5e7.png",
  "lr_mi_el_gpt": "/manus-storage/lr_mi_el_gpt_9a554b47.png",
  "lr_mi_lb_bp": "/manus-storage/lr_mi_lb_bp_d10b75b7.png",
  "lr_mi_lb_gpt": "/manus-storage/lr_mi_lb_gpt_906fbde3.png",
  "lr_mi_mb_bp": "/manus-storage/lr_mi_mb_bp_870bee0c.png",
  "lr_mi_mb_gpt": "/manus-storage/lr_mi_mb_gpt_35bcdad8.png",
  "lr_st_el_bp": "/manus-storage/lr_st_el_bp_bba0bf71.png",
  "lr_st_el_gpt": "/manus-storage/lr_st_el_gpt_713cda0c.png",
  "lr_st_lb_bp": "/manus-storage/lr_st_lb_bp_20ff788d.png",
  "lr_st_lb_gpt": "/manus-storage/lr_st_lb_gpt_5fdf1c23.png",
  "lr_st_mb_bp": "/manus-storage/lr_st_mb_bp_1fe50a98.png",
  "lr_st_mb_gpt": "/manus-storage/lr_st_mb_gpt_1817bff3.png",
  "lr_wm_el_bp": "/manus-storage/lr_wm_el_bp_9fadd576.png",
  "lr_wm_el_gpt": "/manus-storage/lr_wm_el_gpt_4931056f.png",
  "lr_wm_lb_bp": "/manus-storage/lr_wm_lb_bp_ef7686fa.png",
  "lr_wm_lb_gpt": "/manus-storage/lr_wm_lb_gpt_713a2ff9.png",
  "lr_wm_mb_bp": "/manus-storage/lr_wm_mb_bp_4f88e107.png",
  "lr_wm_mb_gpt": "/manus-storage/lr_wm_mb_gpt_3767e4dd.png",
  "pb_mi_el_bp": "/manus-storage/pb_mi_el_bp_596e60de.png",
  "pb_mi_el_gpt": "/manus-storage/pb_mi_el_gpt_ce85c661.png",
  "pb_mi_lb_bp": "/manus-storage/pb_mi_lb_bp_9edced1a.png",
  "pb_mi_lb_gpt": "/manus-storage/pb_mi_lb_gpt_1817064c.png",
  "pb_mi_mb_bp": "/manus-storage/pb_mi_mb_bp_d0f41c50.png",
  "pb_mi_mb_gpt": "/manus-storage/pb_mi_mb_gpt_e9353ca9.png",
  "pb_st_el_bp": "/manus-storage/pb_st_el_bp_ef9e18ff.png",
  "pb_st_el_gpt": "/manus-storage/pb_st_el_gpt_22d9262a.png",
  "pb_st_lb_bp": "/manus-storage/pb_st_lb_bp_de17a94f.png",
  "pb_st_lb_gpt": "/manus-storage/pb_st_lb_gpt_53a7e6f1.png",
  "pb_st_mb_bp": "/manus-storage/pb_st_mb_bp_1235fa82.png",
  "pb_st_mb_gpt": "/manus-storage/pb_st_mb_gpt_63f26f13.png",
  "pb_wm_el_bp": "/manus-storage/pb_wm_el_bp_0e833897.png",
  "pb_wm_el_gpt": "/manus-storage/pb_wm_el_gpt_896fdc54.png",
  "pb_wm_lb_bp": "/manus-storage/pb_wm_lb_bp_08e29473.png",
  "pb_wm_lb_gpt": "/manus-storage/pb_wm_lb_gpt_65b69f37.png",
  "pb_wm_mb_bp": "/manus-storage/pb_wm_mb_bp_b0ec08c6.png",
  "pb_wm_mb_gpt": "/manus-storage/pb_wm_mb_gpt_e7d60a16.png",
};

export function getImagePath(room: Room, style: Style, budget: Budget, model: Model): string {
  const key = `${room}_${style}_${budget}_${model}`;
  return IMAGE_MAP[key] || "";
}

export function getAllImages() {
  const images: Array<{
    room: Room;
    style: Style;
    budget: Budget;
    model: Model;
    path: string;
  }> = [];

  const rooms: Room[] = ["lr", "kt", "en", "dr", "bp", "pb", "ba", "by"];
  const styles: Style[] = ["mi", "st", "wm"];
  const budgets: Budget[] = ["el", "lb", "mb"];
  const models: Model[] = ["bp", "gpt"];

  for (const room of rooms) {
    for (const style of styles) {
      for (const budget of budgets) {
        for (const model of models) {
          const path = getImagePath(room, style, budget, model);
          if (path) {
            images.push({ room, style, budget, model, path });
          }
        }
      }
    }
  }
  return images;
}
