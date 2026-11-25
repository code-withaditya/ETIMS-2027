export interface PasswordStrengthResult {
  score: number; // 0 to 4
  label: 'Weak' | 'Fair' | 'Good' | 'Strong';
  color: string;
  percent: number;
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  if (!password) {
    return { score: 0, label: 'Weak', color: '#EF4444', percent: 0 };
  }

  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 0.5;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[a-z]/.test(password)) score += 0.5;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  const rounded = Math.min(4, Math.floor(score));

  switch (rounded) {
    case 0:
    case 1:
      return { score: 1, label: 'Weak', color: '#EF4444', percent: 25 };
    case 2:
      return { score: 2, label: 'Fair', color: '#F59E0B', percent: 50 };
    case 3:
      return { score: 3, label: 'Good', color: '#3B82F6', percent: 75 };
    case 4:
    default:
      return { score: 4, label: 'Strong', color: '#10B981', percent: 100 };
  }
}
