/**
 * Abstract word counter matching strict brochure guidelines: 250–300 words.
 */

export function countWords(text: string): number {
  if (!text || !text.trim()) return 0;
  return text.trim().split(/\s+/).filter(w => w.length > 0).length;
}

export function validateAbstractWordCount(text: string): {
  count: number;
  isValid: boolean;
  min: number;
  max: number;
  message: string;
} {
  const count = countWords(text);
  const min = 250;
  const max = 300;

  if (count < min) {
    return {
      count,
      isValid: false,
      min,
      max,
      message: `Abstract too short (${count} words). Brochure strictly requires 250–300 words.`
    };
  }

  if (count > max) {
    return {
      count,
      isValid: false,
      min,
      max,
      message: `Abstract exceeds limit (${count} words). Brochure strictly requires 250–300 words.`
    };
  }

  return {
    count,
    isValid: true,
    min,
    max,
    message: `Abstract word count verified (${count} words). Compliant with brochure requirements.`
  };
}
