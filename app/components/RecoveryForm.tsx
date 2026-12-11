"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/app/components/LanguageProvider";
import { EmailField, PhoneField } from "@/app/components/ContactFields";
import { DEFAULT_COUNTRY, validateEmail, validatePhone } from "@/app/lib/contact-validation";

export default function RecoveryForm() {
  const { language } = useLanguage();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneCountry, setPhoneCountry] = useState(DEFAULT_COUNTRY);
  const [code, setCode] = useState("");
  const [requested, setRequested] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function requestCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    const emailCheck = email ? validateEmail(email, language) : null;
    const phoneCheck = phone ? validatePhone(phoneCountry, phone, language) : null;
    if (!emailCheck && !phoneCheck) {
      setError(language === "FR" ? "Renseignez un email ou un téléphone." : "Enter an email or a phone number.");
      return;
    }
    if (emailCheck && !emailCheck.valid) {
      setError(emailCheck.message ?? "");
      return;
    }
    if (phoneCheck && !phoneCheck.valid) {
      setError(phoneCheck.message ?? "");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/auth/recovery/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, phone, countryCode: phoneCountry }),
      });
      const result = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) throw new Error(result.error ?? (language === "FR" ? "Impossible d’envoyer le code." : "Could not send the code."));
      setRequested(true);
      setMessage(result.message ?? (language === "FR" ? "Si ce profil existe, un code sera envoyé." : "If this profile exists, a code will be sent."));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : language === "FR" ? "Erreur inattendue." : "Unexpected error.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/auth/recovery/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, phone, countryCode: phoneCountry, code }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? (language === "FR" ? "Code invalide." : "Invalid code."));
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : language === "FR" ? "Erreur inattendue." : "Unexpected error.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="recovery-card">
      <p className="eyebrow">{language === "FR" ? "ACCÈS SÉCURISÉ" : "SECURE ACCESS"}</p>
      <h2>{language === "FR" ? "Retrouvez vos créations." : "Find your creations."}</h2>
      <p>{language === "FR" ? "Un code à usage unique protège vos photos et vidéos personnelles." : "A one-time code protects your personal photos and videos."}</p>
      <form className="lead-form" onSubmit={requested ? verifyCode : requestCode}>
        {!requested ? (
          <>
            <EmailField label="Email" value={email} onChange={setEmail} language={language} optionalLabel={language === "FR" ? "ou téléphone" : "or phone"} />
            <PhoneField
              label={language === "FR" ? "Téléphone" : "Phone"}
              countryCode={phoneCountry}
              national={phone}
              onCountryChange={setPhoneCountry}
              onNationalChange={setPhone}
              language={language}
              optionalLabel={language === "FR" ? "ou email" : "or email"}
            />
          </>
        ) : (
          <>
            <p className="recovery-message">{message}</p>
            <div className="field">
              <label htmlFor="recovery-code">{language === "FR" ? "Code à 6 chiffres" : "6-digit code"}</label>
              <div className="field-control">
                <input id="recovery-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(event) => setCode(event.target.value)} />
                <span className="field-state" aria-hidden="true">#</span>
              </div>
            </div>
          </>
        )}
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-primary lead-submit" disabled={busy} type="submit">
          {busy ? (language === "FR" ? "Veuillez patienter…" : "Please wait…") : requested ? (language === "FR" ? "Vérifier le code" : "Verify code") : (language === "FR" ? "Recevoir un code" : "Send a code")} <span>↗</span>
        </button>
      </form>
    </section>
  );
}
