export function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function isValidIndianPhone(phone: string) {
  const compact = phone.replace(/[\s()-]/g, "");
  return /^(?:\+91|91)?[6-9]\d{9}$/.test(compact);
}

export function normalizeIndianPhoneForTel(phone: string) {
  const digits = phone.replace(/\D/g, "");
  const withoutCountry = digits.endsWith("6307753066") ? "6307753066" : digits.slice(-10);
  return `+91${withoutCountry}`;
}
