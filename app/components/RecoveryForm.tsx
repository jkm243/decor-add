"use client";

import Link from "next/link";
import { FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/app/components/LanguageProvider";
import { EmailField, PhoneField } from "@/app/components/ContactFields";
import { DEFAULT_COUNTRY, validateEmail, validatePhone } from "@/app/lib/contact-validation";

export default function RecoveryForm() {
  const { language } = useLanguage();
  const router = useRouter();
  const isFrench = language === "FR";
  const pinRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneCountry, setPhoneCountry] = useState(DEFAULT_COUNTRY);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState(false);

  async function accessCreations(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotFound(false);

    const emailCheck = email ? validateEmail(email, language) : null;
    const phoneCheck = phone ? validatePhone(phoneCountry, phone, language) : null;
    if (!emailCheck && !phoneCheck) {
      setError(isFrench ? "Saisissez votre email ou votre numéro de téléphone." : "Enter your email or phone number.");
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
    if (pin && !/^\d{4}$/.test(pin)) {
      setError(isFrench ? "Veuillez saisir votre code PIN à 4 chiffres." : "Please enter your 4-digit PIN code.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/auth/access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, phone, countryCode: phoneCountry, pin }),
      });
      const result = (await response.json()) as { error?: string; pinRequired?: boolean };
      if (response.status === 404) {
        setNotFound(true);
        return;
      }
      if (!response.ok) {
        setError(result.error ?? (isFrench ? "Accès impossible pour le moment." : "Unable to access right now."));
        if (result.pinRequired) pinRef.current?.focus();
        return;
      }
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : isFrench ? "Erreur inattendue." : "Unexpected error.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="recovery-card">
      <p className="eyebrow">{isFrench ? "ACCÈS SÉCURISÉ" : "SECURE ACCESS"}</p>
      <h2>{isFrench ? "Retrouvez vos créations." : "Find your creations."}</h2>
      <p>
        {isFrench
          ? "Retrouvez vos photos et vidéos sauvegardées sur cet appareil ou un autre avec l’email ou le téléphone utilisé lors de votre création."
          : "Find your saved photos and videos on this device or another using the email or phone you used when creating."}
      </p>
      <form className="lead-form" onSubmit={accessCreations} noValidate>
        <EmailField
          label="Email"
          value={email}
          onChange={setEmail}
          language={language}
          optionalLabel={isFrench ? "ou téléphone" : "or phone"}
        />
        <PhoneField
          label={isFrench ? "Téléphone" : "Phone"}
          countryCode={phoneCountry}
          national={phone}
          onCountryChange={setPhoneCountry}
          onNationalChange={setPhone}
          language={language}
          optionalLabel={isFrench ? "ou email" : "or email"}
        />
        <div className="field">
          <label htmlFor="access-pin">{isFrench ? "Code PIN (4 chiffres)" : "PIN code (4 digits)"}</label>
          <div className="field-control">
            <input
              id="access-pin"
              ref={pinRef}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              placeholder="Ex: 2027"
              value={pin}
              onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 4))}
            />
            <span className="field-state" aria-hidden="true">#</span>
          </div>
          <p className="field-hint">
            {isFrench
              ? "Requis uniquement si vous avez défini un code PIN lors de la création."
              : "Required only if you set a PIN code when creating."}
          </p>
        </div>

        {notFound && (
          <p className="recovery-not-found" role="alert">
            {isFrench ? "Aucune création trouvée pour ces coordonnées. " : "No creations found for these details. "}
            <Link href="/galerie">{isFrench ? "Créez votre premier visuel dès maintenant !" : "Create your first visual now!"}</Link>
          </p>
        )}
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-primary lead-submit" disabled={busy} type="submit">
          {busy
            ? (isFrench ? "Connexion…" : "Signing in…")
            : (isFrench ? "Accéder à mes créations" : "Access my creations")} <span>↗</span>
        </button>
      </form>
    </section>
  );
}
