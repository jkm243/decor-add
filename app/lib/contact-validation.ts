/**
 * Validation partagée (client + serveur) des coordonnées de contact.
 * Un numéro est saisi en deux parties : indicatif pays + numéro national.
 * L'email exige un @, un domaine et un fournisseur valide.
 */

export type Language = "FR" | "EN";

export type Country = {
  code: string;
  name: string;
  nameEn: string;
  dial: string;
  flag: string;
  min: number;
  max: number;
  example: string;
};

export const COUNTRIES: Country[] = [
  { code: "FR", name: "France", nameEn: "France", dial: "33", flag: "🇫🇷", min: 9, max: 9, example: "6 12 34 56 78" },
  { code: "CD", name: "Congo (RDC)", nameEn: "DR Congo", dial: "243", flag: "🇨🇩", min: 9, max: 9, example: "81 234 5678" },
  { code: "BE", name: "Belgique", nameEn: "Belgium", dial: "32", flag: "🇧🇪", min: 8, max: 9, example: "470 12 34 56" },
  { code: "CH", name: "Suisse", nameEn: "Switzerland", dial: "41", flag: "🇨🇭", min: 9, max: 9, example: "78 123 45 67" },
  { code: "LU", name: "Luxembourg", nameEn: "Luxembourg", dial: "352", flag: "🇱🇺", min: 9, max: 9, example: "621 123 456" },
  { code: "CA", name: "Canada", nameEn: "Canada", dial: "1", flag: "🇨🇦", min: 10, max: 10, example: "514 123 4567" },
  { code: "US", name: "États-Unis", nameEn: "United States", dial: "1", flag: "🇺🇸", min: 10, max: 10, example: "415 123 4567" },
  { code: "GB", name: "Royaume-Uni", nameEn: "United Kingdom", dial: "44", flag: "🇬🇧", min: 10, max: 10, example: "7700 123456" },
  { code: "DE", name: "Allemagne", nameEn: "Germany", dial: "49", flag: "🇩🇪", min: 10, max: 11, example: "1512 3456789" },
  { code: "ES", name: "Espagne", nameEn: "Spain", dial: "34", flag: "🇪🇸", min: 9, max: 9, example: "612 34 56 78" },
  { code: "IT", name: "Italie", nameEn: "Italy", dial: "39", flag: "🇮🇹", min: 9, max: 10, example: "312 345 6789" },
  { code: "PT", name: "Portugal", nameEn: "Portugal", dial: "351", flag: "🇵🇹", min: 9, max: 9, example: "912 345 678" },
  { code: "NL", name: "Pays-Bas", nameEn: "Netherlands", dial: "31", flag: "🇳🇱", min: 9, max: 9, example: "6 12345678" },
  { code: "IE", name: "Irlande", nameEn: "Ireland", dial: "353", flag: "🇮🇪", min: 9, max: 9, example: "85 123 4567" },
  { code: "AT", name: "Autriche", nameEn: "Austria", dial: "43", flag: "🇦🇹", min: 10, max: 11, example: "664 1234567" },
  { code: "SE", name: "Suède", nameEn: "Sweden", dial: "46", flag: "🇸🇪", min: 9, max: 9, example: "70 123 45 67" },
  { code: "NO", name: "Norvège", nameEn: "Norway", dial: "47", flag: "🇳🇴", min: 8, max: 8, example: "412 34 567" },
  { code: "DK", name: "Danemark", nameEn: "Denmark", dial: "45", flag: "🇩🇰", min: 8, max: 8, example: "20 12 34 56" },
  { code: "FI", name: "Finlande", nameEn: "Finland", dial: "358", flag: "🇫🇮", min: 9, max: 10, example: "40 123 4567" },
  { code: "PL", name: "Pologne", nameEn: "Poland", dial: "48", flag: "🇵🇱", min: 9, max: 9, example: "512 345 678" },
  { code: "RO", name: "Roumanie", nameEn: "Romania", dial: "40", flag: "🇷🇴", min: 9, max: 9, example: "712 345 678" },
  { code: "GR", name: "Grèce", nameEn: "Greece", dial: "30", flag: "🇬🇷", min: 10, max: 10, example: "691 234 5678" },
  { code: "TR", name: "Turquie", nameEn: "Türkiye", dial: "90", flag: "🇹🇷", min: 10, max: 10, example: "532 123 4567" },
  { code: "RU", name: "Russie", nameEn: "Russia", dial: "7", flag: "🇷🇺", min: 10, max: 10, example: "912 345 67 89" },
  { code: "UA", name: "Ukraine", nameEn: "Ukraine", dial: "380", flag: "🇺🇦", min: 9, max: 9, example: "50 123 4567" },
  { code: "MA", name: "Maroc", nameEn: "Morocco", dial: "212", flag: "🇲🇦", min: 9, max: 9, example: "612 345 678" },
  { code: "DZ", name: "Algérie", nameEn: "Algeria", dial: "213", flag: "🇩🇿", min: 9, max: 9, example: "551 23 45 67" },
  { code: "TN", name: "Tunisie", nameEn: "Tunisia", dial: "216", flag: "🇹🇳", min: 8, max: 8, example: "20 123 456" },
  { code: "EG", name: "Égypte", nameEn: "Egypt", dial: "20", flag: "🇪🇬", min: 10, max: 10, example: "100 123 4567" },
  { code: "SN", name: "Sénégal", nameEn: "Senegal", dial: "221", flag: "🇸🇳", min: 9, max: 9, example: "77 123 45 67" },
  { code: "CI", name: "Côte d’Ivoire", nameEn: "Ivory Coast", dial: "225", flag: "🇨🇮", min: 8, max: 10, example: "07 12 34 56 78" },
  { code: "CM", name: "Cameroun", nameEn: "Cameroon", dial: "237", flag: "🇨🇲", min: 9, max: 9, example: "6 71 23 45 67" },
  { code: "GA", name: "Gabon", nameEn: "Gabon", dial: "241", flag: "🇬🇦", min: 8, max: 8, example: "06 12 34 56" },
  { code: "CG", name: "Congo-Brazzaville", nameEn: "Congo", dial: "242", flag: "🇨🇬", min: 9, max: 9, example: "06 123 4567" },
  { code: "ML", name: "Mali", nameEn: "Mali", dial: "223", flag: "🇲🇱", min: 8, max: 8, example: "70 12 34 56" },
  { code: "BF", name: "Burkina Faso", nameEn: "Burkina Faso", dial: "226", flag: "🇧🇫", min: 8, max: 8, example: "70 12 34 56" },
  { code: "NE", name: "Niger", nameEn: "Niger", dial: "227", flag: "🇳🇪", min: 8, max: 8, example: "90 12 34 56" },
  { code: "TG", name: "Togo", nameEn: "Togo", dial: "228", flag: "🇹🇬", min: 8, max: 8, example: "90 12 34 56" },
  { code: "BJ", name: "Bénin", nameEn: "Benin", dial: "229", flag: "🇧🇯", min: 8, max: 10, example: "97 12 34 56" },
  { code: "GN", name: "Guinée", nameEn: "Guinea", dial: "224", flag: "🇬🇳", min: 9, max: 9, example: "622 12 34 56" },
  { code: "RW", name: "Rwanda", nameEn: "Rwanda", dial: "250", flag: "🇷🇼", min: 9, max: 9, example: "78 123 4567" },
  { code: "BI", name: "Burundi", nameEn: "Burundi", dial: "257", flag: "🇧🇮", min: 8, max: 8, example: "79 123 456" },
  { code: "UG", name: "Ouganda", nameEn: "Uganda", dial: "256", flag: "🇺🇬", min: 9, max: 9, example: "77 123 4567" },
  { code: "KE", name: "Kenya", nameEn: "Kenya", dial: "254", flag: "🇰🇪", min: 9, max: 9, example: "712 345 678" },
  { code: "TZ", name: "Tanzanie", nameEn: "Tanzania", dial: "255", flag: "🇹🇿", min: 9, max: 9, example: "712 345 678" },
  { code: "ZA", name: "Afrique du Sud", nameEn: "South Africa", dial: "27", flag: "🇿🇦", min: 9, max: 9, example: "71 123 4567" },
  { code: "AO", name: "Angola", nameEn: "Angola", dial: "244", flag: "🇦🇴", min: 9, max: 9, example: "923 123 456" },
  { code: "GH", name: "Ghana", nameEn: "Ghana", dial: "233", flag: "🇬🇭", min: 9, max: 9, example: "24 123 4567" },
  { code: "NG", name: "Nigéria", nameEn: "Nigeria", dial: "234", flag: "🇳🇬", min: 10, max: 10, example: "801 234 5678" },
  { code: "MG", name: "Madagascar", nameEn: "Madagascar", dial: "261", flag: "🇲🇬", min: 9, max: 9, example: "34 12 345 67" },
  { code: "MU", name: "Maurice", nameEn: "Mauritius", dial: "230", flag: "🇲🇺", min: 8, max: 8, example: "5712 3456" },
  { code: "BR", name: "Brésil", nameEn: "Brazil", dial: "55", flag: "🇧🇷", min: 10, max: 11, example: "11 91234 5678" },
  { code: "MX", name: "Mexique", nameEn: "Mexico", dial: "52", flag: "🇲🇽", min: 10, max: 10, example: "55 1234 5678" },
  { code: "AR", name: "Argentine", nameEn: "Argentina", dial: "54", flag: "🇦🇷", min: 10, max: 10, example: "11 2345 6789" },
  { code: "IN", name: "Inde", nameEn: "India", dial: "91", flag: "🇮🇳", min: 10, max: 10, example: "98765 43210" },
  { code: "CN", name: "Chine", nameEn: "China", dial: "86", flag: "🇨🇳", min: 11, max: 11, example: "138 0013 8000" },
  { code: "JP", name: "Japon", nameEn: "Japan", dial: "81", flag: "🇯🇵", min: 10, max: 10, example: "90 1234 5678" },
  { code: "AU", name: "Australie", nameEn: "Australia", dial: "61", flag: "🇦🇺", min: 9, max: 9, example: "412 345 678" },
  { code: "SA", name: "Arabie saoudite", nameEn: "Saudi Arabia", dial: "966", flag: "🇸🇦", min: 9, max: 9, example: "50 123 4567" },
  { code: "AE", name: "Émirats arabes unis", nameEn: "United Arab Emirates", dial: "971", flag: "🇦🇪", min: 9, max: 9, example: "50 123 4567" },
  { code: "QA", name: "Qatar", nameEn: "Qatar", dial: "974", flag: "🇶🇦", min: 8, max: 8, example: "3312 3456" },
  { code: "IL", name: "Israël", nameEn: "Israel", dial: "972", flag: "🇮🇱", min: 9, max: 9, example: "50 123 4567" },
];

export const DEFAULT_COUNTRY = "FR";

export function findCountry(code: string) {
  return COUNTRIES.find((country) => country.code === code) ?? COUNTRIES[0];
}

export function countryName(country: Country, language: Language) {
  return language === "EN" ? country.nameEn : country.name;
}

const messages = {
  FR: {
    emailRequired: "Saisissez une adresse email.",
    atMissing: "L’email doit contenir un « @ ».",
    emailIncomplete: "Adresse email incomplète (ex. nom@fournisseur.com).",
    emailTooLong: "Adresse email trop longue.",
    providerInvalid: "Le fournisseur de l’email est invalide (ex. gmail.com).",
    emailInvalid: "Adresse email invalide.",
    extensionInvalid: "L’extension de l’email est invalide.",
    disposable: "Les adresses email temporaires ne sont pas acceptées.",
    didYouMean: (email: string) => `Vouliez-vous dire ${email} ?`,
    phoneRequired: "Saisissez un numéro de téléphone.",
    phoneLength: (country: string, min: number, max: number) =>
      `Numéro invalide pour ${country} : ${min === max ? min : `${min} à ${max}`} chiffres attendus.`,
    phoneInvalid: "Numéro de téléphone invalide.",
  },
  EN: {
    emailRequired: "Enter an email address.",
    atMissing: "The email must contain an “@”.",
    emailIncomplete: "Incomplete email address (e.g. name@provider.com).",
    emailTooLong: "Email address is too long.",
    providerInvalid: "The email provider is invalid (e.g. gmail.com).",
    emailInvalid: "Invalid email address.",
    extensionInvalid: "The email extension is invalid.",
    disposable: "Temporary email addresses are not accepted.",
    didYouMean: (email: string) => `Did you mean ${email}?`,
    phoneRequired: "Enter a phone number.",
    phoneLength: (country: string, min: number, max: number) =>
      `Invalid number for ${country}: ${min === max ? min : `${min} to ${max}`} digits expected.`,
    phoneInvalid: "Invalid phone number.",
  },
} as const;

/** Domaines jetables / temporaires refusés : un contact campagne doit être durable. */
const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com", "yopmail.com", "yopmail.fr", "tempmail.com", "temp-mail.org",
  "guerrillamail.com", "guerrillamail.net", "10minutemail.com", "trashmail.com",
  "sharklasers.com", "getnada.com", "dispostable.com", "maildrop.cc",
  "throwawaymail.com", "fakeinbox.com", "mintemail.com", "spamgourmet.com",
  "mailnesia.com", "emailondeck.com", "moakt.com", "tempr.email",
]);

/** Fautes de frappe fréquentes sur les grands fournisseurs. */
const PROVIDER_TYPOS: Record<string, string> = {
  "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gmail.co": "gmail.com",
  "gmail.con": "gmail.com", "gmail.fr": "gmail.com", "gmaill.com": "gmail.com",
  "gnail.com": "gmail.com", "hotmial.com": "hotmail.com", "hotmai.com": "hotmail.com",
  "hotmail.con": "hotmail.com", "homail.com": "hotmail.com", "outlok.com": "outlook.com",
  "outlook.con": "outlook.com", "yahooo.com": "yahoo.com", "yaho.com": "yahoo.com",
  "yahoo.con": "yahoo.com", "icloud.con": "icloud.com", "iclod.com": "icloud.com",
  "protonmai.com": "protonmail.com", "protonmail.con": "protonmail.com",
  "orange.con": "orange.fr", "wanadoo.con": "wanadoo.fr", "laposte.con": "laposte.net",
};

/** Fournisseurs grand public connus, utilisés pour un message de confirmation. */
const KNOWN_PROVIDERS = [
  "gmail.com", "googlemail.com", "outlook.com", "hotmail.com", "live.com", "msn.com",
  "yahoo.com", "yahoo.fr", "ymail.com", "icloud.com", "me.com", "aol.com",
  "protonmail.com", "proton.me", "gmx.com", "gmx.net", "gmx.fr", "yandex.com",
  "zoho.com", "orange.fr", "wanadoo.fr", "free.fr", "sfr.fr", "laposte.net",
  "bbox.fr", "aliceadsl.fr", "hotmail.fr", "live.fr", "outlook.fr", "mail.com",
];

const EMAIL_PATTERN = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
const DOMAIN_PATTERN = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/i;

export type ValidationResult = { valid: boolean; value: string; message?: string };

export function validateEmail(raw: string, language: Language = "FR"): ValidationResult {
  const t = messages[language];
  const value = raw.trim().toLowerCase();
  if (!value) return { valid: false, value: "", message: t.emailRequired };
  if (!value.includes("@")) return { valid: false, value, message: t.atMissing };
  const [local, domain] = value.split("@");
  if (!local || !domain) return { valid: false, value, message: t.emailIncomplete };
  if (value.length > 254 || local.length > 64) return { valid: false, value, message: t.emailTooLong };
  if (!DOMAIN_PATTERN.test(domain)) return { valid: false, value, message: t.providerInvalid };
  if (!EMAIL_PATTERN.test(value)) return { valid: false, value, message: t.emailInvalid };
  if (!/^[a-z]{2,24}$/i.test(domain.split(".").pop() ?? "")) return { valid: false, value, message: t.extensionInvalid };
  if (DISPOSABLE_DOMAINS.has(domain)) return { valid: false, value, message: t.disposable };
  if (PROVIDER_TYPOS[domain]) {
    return { valid: false, value, message: t.didYouMean(`${local}@${PROVIDER_TYPOS[domain]}`) };
  }
  return { valid: true, value };
}

export function isKnownEmailProvider(raw: string) {
  const domain = raw.trim().toLowerCase().split("@")[1] ?? "";
  return KNOWN_PROVIDERS.includes(domain);
}

/** Ne garde que les chiffres du numéro national et retire le 0 de tête. */
export function nationalDigits(raw: string) {
  return raw.replace(/\D/g, "").replace(/^0+/, "");
}

export function validatePhone(countryCode: string, rawNational: string, language: Language = "FR"): ValidationResult {
  const t = messages[language];
  const country = findCountry(countryCode);
  const digits = nationalDigits(rawNational);
  if (!digits) return { valid: false, value: "", message: t.phoneRequired };
  if (digits.length < country.min || digits.length > country.max) {
    return {
      valid: false,
      value: digits,
      message: t.phoneLength(countryName(country, language), country.min, country.max),
    };
  }
  if (/^(\d)\1+$/.test(digits)) return { valid: false, value: digits, message: t.phoneInvalid };
  return { valid: true, value: `+${country.dial}${digits}` };
}

/** Formate un numéro national pour l'affichage : 6 12 34 56 78. */
export function formatNational(rawNational: string) {
  const digits = nationalDigits(rawNational).slice(0, 12);
  return digits.replace(/(\d{2})(?=\d)/g, "$1 ").trim();
}

/**
 * Normalise une entrée téléphone côté API.
 * Accepte soit { countryCode, phone } (nouveau formulaire), soit un numéro
 * international complet déjà saisi (anciens clients).
 */
export function normalizePhoneInput(
  input: { countryCode?: unknown; phone?: unknown },
  language: Language = "FR",
): ValidationResult {
  const t = messages[language];
  const rawPhone = typeof input.phone === "string" ? input.phone.trim() : "";
  const countryCode = typeof input.countryCode === "string" ? input.countryCode : "";
  if (!rawPhone) return { valid: false, value: "", message: t.phoneRequired };
  if (countryCode) {
    const country = COUNTRIES.find((item) => item.code === countryCode || item.dial === countryCode.replace("+", ""));
    return validatePhone(country?.code ?? DEFAULT_COUNTRY, rawPhone, language);
  }
  if (/^\+\d[\d\s().-]{6,}$/.test(rawPhone)) {
    const compact = rawPhone.replace(/[().\s-]/g, "");
    if (!/^\+[1-9]\d{6,14}$/.test(compact)) {
      return { valid: false, value: compact, message: t.phoneInvalid };
    }
    return { valid: true, value: compact };
  }
  return validatePhone(DEFAULT_COUNTRY, rawPhone, language);
}

export function normalizeEmailInput(value: unknown, language: Language = "FR") {
  return typeof value === "string"
    ? validateEmail(value, language)
    : { valid: false, value: "", message: messages[language].emailRequired };
}
