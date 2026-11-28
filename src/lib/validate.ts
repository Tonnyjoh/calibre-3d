export interface FormValues {
  name: string;
  email: string;
  message: string;
}

export type FieldErrors = Partial<Record<keyof FormValues, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(value: string): string | null {
  const v = value.trim();
  if (v === "") return "Saisissez votre adresse e-mail, par exemple nom@exemple.fr";
  if (!v.includes("@")) return "Il manque le signe @ dans l'adresse e-mail";
  if (!EMAIL.test(v)) return "Saisissez une adresse e-mail complète, par exemple nom@exemple.fr";
  return null;
}

export function validateName(value: string): string | null {
  return value.trim().length < 2 ? "Indiquez votre nom, au moins 2 caractères" : null;
}

export function validateMessage(value: string): string | null {
  return value.trim().length < 10 ? "Décrivez votre besoin en 10 caractères au moins" : null;
}

export function validateAll(v: FormValues): FieldErrors {
  const errors: FieldErrors = {};
  const n = validateName(v.name);
  const e = validateEmail(v.email);
  const m = validateMessage(v.message);
  if (n) errors.name = n;
  if (e) errors.email = e;
  if (m) errors.message = m;
  return errors;
}
