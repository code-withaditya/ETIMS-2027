import { FeeStructure } from "@/data/brochureData";

export const EARLY_BIRD_DEADLINE_ISO = "2027-06-20T23:59:59+05:30";

export type FeeSlab = 'early' | 'regular';

export interface FeeCalculationResult {
  categoryCode: string;
  categoryLabel: string;
  slab: FeeSlab;
  amountInr: number;
  formattedAmount: string;
  savingsInr: number;
  isEarlyBirdActive: boolean;
}

/**
 * Determines whether current date is within the Early Bird window.
 */
export function isEarlyBirdActive(currentDate: Date = new Date()): boolean {
  const deadline = new Date(EARLY_BIRD_DEADLINE_ISO);
  return currentDate.getTime() <= deadline.getTime();
}

/**
 * Calculates delegate fee based on category and chosen/effective slab.
 */
export function calculateFee(
  feeItem: FeeStructure,
  forcedSlab?: FeeSlab,
  referenceDate: Date = new Date()
): FeeCalculationResult {
  const earlyActive = isEarlyBirdActive(referenceDate);
  const effectiveSlab: FeeSlab = forcedSlab ? forcedSlab : (earlyActive ? 'early' : 'regular');

  const amountInr = effectiveSlab === 'early' ? feeItem.earlyInr : feeItem.regularInr;
  const savingsInr = Math.max(0, feeItem.regularInr - feeItem.earlyInr);

  return {
    categoryCode: feeItem.code,
    categoryLabel: feeItem.category,
    slab: effectiveSlab,
    amountInr,
    formattedAmount: `₹${amountInr.toLocaleString('en-IN')}`,
    savingsInr,
    isEarlyBirdActive: earlyActive
  };
}
