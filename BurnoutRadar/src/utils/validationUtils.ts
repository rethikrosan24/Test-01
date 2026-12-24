export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Very weak' | 'Weak' | 'Fair' | 'Strong' | 'Very strong';
  color: string;
  requirements: {
    length: boolean;
    uppercase: boolean;
    lowercase: boolean;
    number: boolean;
    symbol: boolean;
  };
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  const requirements = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };

  let passed = 0;
  if (requirements.length) passed++;
  if (requirements.uppercase && requirements.lowercase) passed++;
  if (requirements.number) passed++;
  if (requirements.symbol) passed++;

  if (!password.length) {
    return { score: 0, label: 'Very weak', color: '#E66B73', requirements };
  }
  if (passed <= 1 || password.length < 6) {
    return { score: 1, label: 'Weak', color: '#E66B73', requirements };
  }
  if (passed === 2) {
    return { score: 2, label: 'Fair', color: '#F2A93B', requirements };
  }
  if (passed === 3) {
    return { score: 3, label: 'Strong', color: '#36B8A5', requirements };
  }
  return { score: 4, label: 'Very strong', color: '#35B779', requirements };
}

export function validateRegistrationInput(input: {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
}): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!input.fullName.trim() || input.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }
  if (!isValidEmail(input.email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (input.password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  } else if (!/[A-Za-z]/.test(input.password) || !/\d/.test(input.password)) {
    errors.password = 'Include at least one letter and one number.';
  }
  if (input.confirmPassword !== input.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  if (!input.acceptedTerms) {
    errors.acceptedTerms = 'Please accept the terms and privacy notice to continue.';
  }

  return errors;
}

export function validateLoginInput(email: string, password: string): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!isValidEmail(email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (!password) {
    errors.password = 'Enter your password.';
  }
  return errors;
}
