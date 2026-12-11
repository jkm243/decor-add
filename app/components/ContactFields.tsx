"use client";

import { useId, useState } from "react";
import {
  COUNTRIES,
  DEFAULT_COUNTRY,
  countryName,
  findCountry,
  formatNational,
  nationalDigits,
  validateEmail,
  validatePhone,
} from "@/app/lib/contact-validation";
import type { Language } from "@/app/lib/contact-validation";

type BaseFieldProps = {
  label: string;
  error?: string;
  optionalLabel?: string;
  hint?: string;
  language?: Language;
};

export function EmailField({
  label,
  value,
  onChange,
  error,
  optionalLabel,
  hint,
  language = "FR",
  autoFocus = false,
}: BaseFieldProps & {
  value: string;
  onChange: (value: string) => void;
  autoFocus?: boolean;
}) {
  const id = useId();
  const [touched, setTouched] = useState(false);
  const result = validateEmail(value, language);
  const visibleError = error || (touched && value ? result.message : "");

  return (
    <div className={`field ${visibleError ? "field-invalid" : value && result.valid ? "field-valid" : ""}`}>
      <label htmlFor={id}>
        {label}
        {optionalLabel && <span className="field-optional">{optionalLabel}</span>}
      </label>
      <div className="field-control">
        <input
          id={id}
          type="email"
          inputMode="email"
          autoComplete="email"
          autoFocus={autoFocus}
          placeholder="vous@fournisseur.com"
          value={value}
          aria-invalid={Boolean(visibleError)}
          onChange={(event) => onChange(event.target.value)}
          onBlur={() => setTouched(true)}
        />
        <span className="field-state" aria-hidden="true">{value ? (result.valid ? "✓" : "!") : "@"}</span>
      </div>
      {visibleError ? (
        <p className="field-message" role="alert">{visibleError}</p>
      ) : (
        <p className="field-hint">
          {hint ?? (language === "FR"
            ? "Adresse complète avec @ et un fournisseur valide."
            : "Full address with @ and a valid provider.")}
        </p>
      )}
    </div>
  );
}

export function PhoneField({
  label,
  countryCode,
  national,
  onCountryChange,
  onNationalChange,
  error,
  optionalLabel,
  hint,
  language = "FR",
  defaultCode = DEFAULT_COUNTRY,
}: BaseFieldProps & {
  countryCode: string;
  national: string;
  onCountryChange: (code: string) => void;
  onNationalChange: (value: string) => void;
  defaultCode?: string;
}) {
  const id = useId();
  const [touched, setTouched] = useState(false);
  const country = findCountry(countryCode || defaultCode);
  const result = validatePhone(country.code, national, language);
  const visibleError = error || (touched && national ? result.message : "");
  const sortedCountries = [...COUNTRIES].sort((a, b) =>
    countryName(a, language).localeCompare(countryName(b, language), language === "FR" ? "fr" : "en"));

  return (
    <div className={`field ${visibleError ? "field-invalid" : national && result.valid ? "field-valid" : ""}`}>
      <label htmlFor={id}>
        {label}
        {optionalLabel && <span className="field-optional">{optionalLabel}</span>}
      </label>
      <div className="phone-control">
        <div className="country-select">
          <select
            aria-label={language === "FR" ? "Indicatif pays" : "Country code"}
            value={country.code}
            onChange={(event) => onCountryChange(event.target.value)}
          >
            {sortedCountries.map((item) => (
              <option value={item.code} key={`${item.code}-${item.dial}`}>
                {item.code} · {countryName(item, language)}
              </option>
            ))}
          </select>
          <span className="dial-code">+{country.dial}</span>
        </div>
        <div className="field-control phone-number">
          <input
            id={id}
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder={country.example}
            value={formatNational(national)}
            aria-invalid={Boolean(visibleError)}
            onChange={(event) => onNationalChange(nationalDigits(event.target.value))}
            onBlur={() => setTouched(true)}
          />
          <span className="field-state" aria-hidden="true">{national ? (result.valid ? "✓" : "!") : "☎"}</span>
        </div>
      </div>
      {visibleError ? (
        <p className="field-message" role="alert">{visibleError}</p>
      ) : (
        <p className="field-hint">
          {hint ?? (language === "FR"
            ? `Chiffres uniquement, sans le 0 de tête — ${country.min === country.max ? country.min : `${country.min} à ${country.max}`} chiffres pour ${country.name}.`
            : `Digits only, no leading zero — ${country.min === country.max ? country.min : `${country.min}-${country.max}`} digits for ${country.nameEn}.`)}
        </p>
      )}
    </div>
  );
}
