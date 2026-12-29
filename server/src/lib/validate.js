const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function requireFields(body, fields) {
  const missing = fields.filter((field) => {
    const value = body[field];
    return typeof value !== 'string' || value.trim() === '';
  });

  if (missing.length > 0) {
    return `Missing or empty: ${missing.join(', ')}`;
  }
  return null;
}

export function checkEmail(email) {
  if (!EMAIL.test(email)) return 'That email address does not look right';
  if (email.length > 120) return 'Email address is too long';
  return null;
}

export function checkPassword(password) {
  if (password.length < 8) return 'Password needs at least 8 characters';
  if (password.length > 100) return 'Password is too long';
  return null;
}

export function cleanText(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

export function normaliseSkillName(name) {
  const cleaned = cleanText(name, 40);
  if (!cleaned) return null;
  return cleaned.replace(/\s+/g, ' ');
}
