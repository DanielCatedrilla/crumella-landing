/**
 * Promo config. Edit this file to change, switch off or swap a promo.
 * Nothing promo-specific should live in the components.
 */

export const PROMO = {
  /** Master switch. false hides every promo UI and stops adding free items. */
  active: true,
  name: "December Promo",
  // Local time. Month is 0-indexed (11 = December).
  start: new Date(2026, 11, 1, 0, 0, 0),
  end: new Date(2026, 11, 31, 23, 59, 59),
  /** false: only the highest unlocked tier is given (3+ boxes replaces the Minis). true: all unlocked tiers stack. */
  stackRewards: false,
};

/** Only these item categories count toward the thresholds (never single cookies / minis). */
export const BOX_OF_4_CATEGORIES = [
  "Box of 4 - Single Flavor Bundles",
  "Box of 4 - Assorted Bundles",
];

export type PromoTier = {
  minBoxes: number;
  rewardId: string;
  /** Name on the cart line and the order record. */
  rewardName: string;
  /** Name on the reward card in the progress bar. */
  cardName: string;
  /** Short label under the product photo on the progress bar. */
  shortLabel: string;
  src: string;
};

export const PROMO_TIERS: PromoTier[] = [
  {
    minBoxes: 2,
    rewardId: "promo-minis",
    rewardName: "Free Crumella Minis",
    cardName: "Free Crumella Minis",
    shortLabel: "Free Minis",
    src: "/HS/HS7.png",
  },
  {
    minBoxes: 3,
    rewardId: "promo-choc-chunk-box",
    rewardName: "Free Box of 4 Chocolate Chunks",
    cardName: "Free Box of 4 Chocolate Chunks",
    shortLabel: "Free Box of 4 Chocolate Chunks",
    src: "/CS/CCH.png",
  },
];

export const PROMO_COPY = {
  title: "December Promo",
  zero: "Order 2 or more boxes for a free gift",
  one: "1 more box for free Crumella Minis",
  two: "Order 3 or more boxes for a free Box of 4 Chocolate Chunks",
  three: "Free Box of 4 Chocolate Chunks added to your order",
  // Popup shown when the order page opens
  popupAlt:
    "Crumella Holiday Promo, online exclusive. Order 2 boxes of fours and get free Crumella Minis. Order 3 or more boxes of fours and get a free Box of 4 of Chocolate Chunks.",
  popupCta: "Start ordering",
};
