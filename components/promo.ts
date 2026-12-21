import { ORDER_ITEMS } from "./Menu";

import {
  BOX_OF_4_CATEGORIES,
  PROMO,
  PROMO_COPY,
  PROMO_TIERS,
} from "../lib/promoConfig";

export { BOX_OF_4_CATEGORIES, PROMO, PROMO_COPY, PROMO_TIERS };

export type PromoFreeItem = {
  id: string;
  name: string;
  src: string;
  quantity: number;
};

export const isPromoActive = (now: Date = new Date()) =>
  PROMO.active && now >= PROMO.start && now <= PROMO.end;

export const countBoxesOf4 = (cart: Record<number, number>) =>
  Object.entries(cart).reduce((sum, [idStr, qty]) => {
    const item = ORDER_ITEMS.find((i) => i.id === Number(idStr));
    return item && BOX_OF_4_CATEGORIES.includes(item.category || "") ? sum + qty : sum;
  }, 0);

export function getPromoState(cart: Record<number, number>) {
  const active = isPromoActive();
  const boxes = active ? countBoxesOf4(cart) : 0;

  const unlocked = PROMO_TIERS.filter((t) => boxes >= t.minBoxes);
  const next = PROMO_TIERS.find((t) => boxes < t.minBoxes) ?? null;
  const topTier = PROMO_TIERS[PROMO_TIERS.length - 1];

  const earned = PROMO.stackRewards ? unlocked : unlocked.slice(-1);
  const freeItems: PromoFreeItem[] = earned.map((t) => ({
    id: t.rewardId,
    name: t.rewardName,
    src: t.src,
    quantity: 1,
  }));

  return {
    active,
    boxes,
    next,
    boxesToNext: next ? next.minBoxes - boxes : 0,
    freeItems,
    maxed: boxes >= topTier.minBoxes,
    tiers: PROMO_TIERS,
  };
}

/** Order-item shape saved to the orders table (see checkout). */
export const toOrderItems = (free: PromoFreeItem[]) =>
  free.map((f) => ({
    id: f.id,
    name: f.name,
    price: 0,
    quantity: f.quantity,
    isRedeemed: false,
    isPromo: true,
    promoName: PROMO.name,
  }));
