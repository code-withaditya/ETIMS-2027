/**
 * Strict Abstract Word Counter for ETIMS 2027.
 * Rule: Abstract must be strictly 250 to 300 words.
 */

export interface WordCountResult {
  count: number;
  min: number;
  max: number;
  isValid: boolean;
  status: 'too_short' | 'valid' | 'too_long' | 'empty';
  message: string;
}

export function countWords(text: string): number {
  if (!text || !text.trim()) return 0;
  const words = text.trim().split(/\s+/).filter(word => word.length > 0);
  return words.length;
}

export function validateAbstractWordCount(text: string): WordCountResult {
  const min = 250;
  const max = 300;
  const count = countWords(text);

  if (count === 0) {
    return {
      count: 0,
      min,
      max,
      isValid: false,
      status: 'empty',
      message: 'Abstract cannot be empty. Must be strictly 250–300 words.'
    };
  }

  if (count < min) {
    return {
      count,
      min,
      max,
      isValid: false,
      status: 'too_short',
      message: `Abstract is too short (${count}/${min} words). Add ${min - count} more words to reach minimum.`
    };
  }

  if (count > max) {
    return {
      count,
      min,
      max,
      isValid: false,
      status: 'too_long',
      message: `Abstract exceeds limit (${count}/${max} words). Please reduce by ${count - max} words.`
    };
  }

  return {
    count,
    min,
    max,
    isValid: true,
    status: 'valid',
    message: `Abstract word count is compliant (${count}/250–300 words).`
  };
}
