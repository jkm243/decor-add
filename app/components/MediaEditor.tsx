"use client";

import Link from "next/link";
import NextImage from "next/image";
import { ChangeEvent, FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/app/components/LanguageProvider";
import { EmailField, PhoneField } from "@/app/components/ContactFields";
import { DEFAULT_COUNTRY, validateEmail, validatePhone } from "@/app/lib/contact-validation";
import EditorialFooter, { EditorialCallToAction } from "@/app/components/EditorialFooter";
import { uploadToCloudinary } from "@/app/lib/cloudinary-upload";
import { readJsonResponse } from "@/app/lib/read-json-response";
import { trackEvent } from "@/app/lib/analytics";

type Template = {
  id: string;
  title: string;
  category: string;
  description: string;
  overlayUrl: string;
  setupWarning?: string;
};
type Media = {
  file: File;
  url: string;
  type: "image" | "video";
};

const copy = {
  FR: {
    back: "← Retour aux cadres",
    studio: "VOTRE STUDIO",
    title: "Personnalisez vos vœux.",
    intro: "Ajoutez le cadre de campagne à votre photo ou vidéo.",
    frame: "VOTRE CADRE",
    tip: "Conseil",
    tipText: "Une photo verticale s’adapte parfaitement au format story.",
    chooseFrame: "Choisir un autre cadre",
    private: "Votre média est envoyé uniquement lors de la sauvegarde.",
    canvas: "VOTRE CRÉATION",
    choose: "Choisir une photo ou vidéo",
    browse: "Parcourir",
    adjust: "Ajuster le cadrage",
    zoom: "Zoom",
    x: "Position horizontale",
    y: "Position verticale",
    generate: "Générer et sauvegarder",
    preparing: "Préparation de votre création…",
    uploading: "Sauvegarde sécurisée dans le cloud…",
    transcode: "Conversion de la vidéo au format MP4…",
    formTitle: "Avant de continuer",
    formText: "Renseignez au moins un contact : si vous avez déjà un compte, vous serez reconnecté automatiquement. Confirmez ensuite votre accord pour la campagne.",
    email: "Email",
    phone: "Téléphone",
    pinLabel: "Code PIN secret (4 chiffres — optionnel)",
    pinLabelExisting: "Code PIN de votre compte (4 chiffres)",
    pinPlaceholder: "Ex: 2027 (pour retrouver vos créations sur un autre appareil)",
    pinError: "Le code PIN doit contenir exactement 4 chiffres.",
    pinHint: "Laissez vide pour un accès direct avec votre email ou téléphone.",
    pinHintExisting: "Ce compte existe déjà : votre code PIN protège vos créations.",
    existingPin: "Ce compte existe déjà. Saisissez votre code PIN à 4 chiffres pour vous reconnecter et générer votre visuel.",
    pinWrong: "Code PIN incorrect. Réessayez.",
    pinLocked: "Trop de tentatives. Réessayez dans quelques minutes.",
    accountConflict: "Cet email et ce téléphone correspondent à deux comptes différents. Utilisez un seul de ces deux contacts.",
    consent: "J’accepte que ma photo/vidéo soit publiée sur le mur public de la campagne et utilisée par l’organisateur. Je pourrai la supprimer à tout moment dans « Mes créations ».",
    consentError: "Cochez l’accord de publication pour continuer : vous pourrez supprimer votre visuel à tout moment dans « Mes créations ».",
    submit: "Accepter et générer",
    saving: "Enregistrement…",
    cancel: "Annuler",
    needFile: "Choisissez une photo ou une vidéo avant de générer.",
    mediaError: "Ce format n’est pas pris en charge. Utilisez une image ou une vidéo.",
    uploadError: "La sauvegarde a échoué. Vérifiez votre connexion puis réessayez.",
    photo: "Photo",
    video: "Vidéo",
    formats: "JPG, PNG, MP4 · depuis votre appareil",
  },
  EN: {
    back: "← Back to frames",
    studio: "YOUR STUDIO",
    title: "Personalize your wishes.",
    intro: "Add a campaign frame to your photo or video.",
    frame: "YOUR FRAME",
    tip: "Tip",
    tipText: "A portrait photo fits the story format best.",
    chooseFrame: "Choose another frame",
    private: "Your media is only uploaded when you save it.",
    canvas: "YOUR CREATION",
    choose: "Choose a photo or video",
    browse: "Browse",
    adjust: "Adjust your framing",
    zoom: "Zoom",
    x: "Horizontal position",
    y: "Vertical position",
    generate: "Generate and save",
    preparing: "Preparing your creation…",
    uploading: "Securely saving to the cloud…",
    transcode: "Converting video to MP4…",
    formTitle: "Before you continue",
    formText: "Enter at least one contact: if you already have an account, you will be reconnected automatically. Then confirm your campaign consent.",
    email: "Email",
    phone: "Phone",
    pinLabel: "Secret PIN code (4 digits — optional)",
    pinLabelExisting: "Your account PIN code (4 digits)",
    pinPlaceholder: "E.g. 2027 (to find your creations on another device)",
    pinError: "The PIN code must contain exactly 4 digits.",
    pinHint: "Leave empty for direct access with your email or phone.",
    pinHintExisting: "This account already exists: your PIN code protects your creations.",
    existingPin: "This account already exists. Enter your 4-digit PIN code to reconnect and generate your visual.",
    pinWrong: "Incorrect PIN code. Try again.",
    pinLocked: "Too many attempts. Try again in a few minutes.",
    accountConflict: "This email and phone number belong to two different accounts. Use only one of these contacts.",
    consent: "I agree to have my photo/video published on the public campaign wall and used by the organizer. I can delete it at any time from “My creations”.",
    consentError: "Tick the publication consent to continue: you can delete your visual at any time from “My creations”.",
    submit: "Agree and generate",
    saving: "Saving…",
    cancel: "Cancel",
    needFile: "Choose a photo or video before generating.",
    mediaError: "This format is not supported. Choose an image or video.",
    uploadError: "Saving failed. Check your connection and try again.",
    photo: "Photo",
    video: "Video",
    formats: "JPG, PNG, MP4 · from your device",
  },
} as const;

const MAX_SOURCE_BYTES = 100 * 1024 * 1024;
const MAX_OUTPUT_BYTES = 50 * 1024 * 1024;

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function canvasBlob(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Impossible de générer l’image."));
    }, "image/jpeg", 0.94);
  });
}

export default function MediaEditor({ template }: { template: Template }) {
  const router = useRouter();
  const { language, setLanguage } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaElementRef = useRef<HTMLImageElement | HTMLVideoElement | null>(null);
  const frameRef = useRef<HTMLImageElement | null>(null);
  const drawPreviewRef = useRef<() => void>(() => {});
  const [media, setMedia] = useState<Media | null>(null);
  const [zoom, setZoom] = useState(100);
  const [positionX, setPositionX] = useState(0);
  const [positionY, setPositionY] = useState(0);
  const [hasSession, setHasSession] = useState(false);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [leadOpen, setLeadOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneCountry, setPhoneCountry] = useState(DEFAULT_COUNTRY);
  const [pin, setPin] = useState("");
  const [pinRequired, setPinRequired] = useState(false);
  const [consentGiven, setConsentGiven] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const pinInputRef = useRef<HTMLInputElement>(null);
  const t = copy[language];
  const setupWarning = template.setupWarning
    ? language === "FR"
      ? template.setupWarning
      : "Database migrations must be applied before creations can be saved."
    : "";

  useEffect(() => {
    let active = true;
    void fetch("/api/auth/session", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error(t.uploadError);
        const result = await readJsonResponse<{ authenticated?: boolean }>(response);
        if (active) setHasSession(result.authenticated === true);
      })
      .catch(() => {
        if (active) setHasSession(false);
      })
      .finally(() => {
        if (active) setSessionChecked(true);
      });
    return () => {
      active = false;
    };
  }, [t.uploadError]);

  useEffect(() => {
    const frame = new window.Image();
    frame.crossOrigin = "anonymous";
    frame.onload = () => {
      frameRef.current = frame;
      const canvas = canvasRef.current;
      const context = canvas?.getContext("2d");
      if (canvas && context) context.drawImage(frame, 0, 0, canvas.width, canvas.height);
    };
    frame.src = template.overlayUrl;
  }, [template.overlayUrl]);

  useEffect(() => {
    if (!media) {
      mediaElementRef.current = null;
      return;
    }

    let active = true;
    let frameId = 0;
    const element = media.type === "video" ? document.createElement("video") : new window.Image();
    mediaElementRef.current = element;

    if (element instanceof HTMLVideoElement) {
      element.muted = true;
      element.loop = true;
      element.playsInline = true;
      element.onloadeddata = () => {
        if (!active) return;
        const drawVideo = () => {
          drawPreviewRef.current();
          if (!element.paused && !element.ended) frameId = requestAnimationFrame(drawVideo);
        };
        void element.play().then(drawVideo);
      };
    } else {
      element.onload = () => {
        if (active) drawPreviewRef.current();
      };
    }
    element.src = media.url;

    return () => {
      active = false;
      cancelAnimationFrame(frameId);
      element.src = "";
    };
  }, [media]);

  const drawPreview = useCallback(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const source = mediaElementRef.current;
    if (!canvas || !context || !source || !frameRef.current) return;
    const width = source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth;
    const height = source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight;
    if (!width || !height) return;

    const scale = Math.max(canvas.width / width, canvas.height / height) * (zoom / 100);
    const drawWidth = width * scale;
    const drawHeight = height * scale;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(
      source,
      (canvas.width - drawWidth) / 2 + positionX,
      (canvas.height - drawHeight) / 2 + positionY,
      drawWidth,
      drawHeight,
    );
    context.drawImage(frameRef.current, 0, 0, canvas.width, canvas.height);
  }, [positionX, positionY, zoom]);

  drawPreviewRef.current = drawPreview;

  useEffect(() => {
    drawPreview();
  }, [drawPreview]);

  useEffect(() => () => {
    if (media?.url) URL.revokeObjectURL(media.url);
  }, [media]);

  function chooseMedia(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    if (file.size > MAX_SOURCE_BYTES || (!file.type.startsWith("image/") && !file.type.startsWith("video/"))) {
      setError(language === "FR" ? "Fichier invalide ou trop volumineux (100 Mo maximum)." : "Invalid or oversized file (100 MB maximum).");
      event.target.value = "";
      return;
    }
    if (media?.url) URL.revokeObjectURL(media.url);
    setMedia({
      file,
      url: URL.createObjectURL(file),
      type: file.type.startsWith("video/") ? "video" : "image",
    });
    setZoom(100);
    setPositionX(0);
    setPositionY(0);
  }

  async function renderVideo(): Promise<Blob> {
    const video = mediaElementRef.current;
    const canvas = canvasRef.current;
    if (!(video instanceof HTMLVideoElement) || !canvas) throw new Error(t.mediaError);
    if (typeof MediaRecorder === "undefined") {
      throw new Error(language === "FR" ? "L’enregistrement vidéo n’est pas pris en charge par ce navigateur." : "Video recording is not supported by this browser.");
    }

    const mimeType = [
      "video/mp4;codecs=avc1.42E01F,mp4a.40.2",
      "video/mp4",
      "video/webm;codecs=vp9,opus",
      "video/webm",
    ].find((candidate) => MediaRecorder.isTypeSupported(candidate));
    if (!mimeType) throw new Error(language === "FR" ? "Votre navigateur ne peut pas encoder cette vidéo." : "Your browser cannot encode this video.");

    const stream = canvas.captureStream(30);
    const videoWithCapture = video as HTMLVideoElement & {
      captureStream?: () => MediaStream;
      mozCaptureStream?: () => MediaStream;
    };
    const sourceStream = videoWithCapture.captureStream?.() ?? videoWithCapture.mozCaptureStream?.();
    sourceStream?.getAudioTracks().forEach((track) => stream.addTrack(track));
    const recorder = new MediaRecorder(stream, { mimeType });
    const chunks: BlobPart[] = [];

    return new Promise((resolve, reject) => {
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      recorder.onerror = () => {
        sourceStream?.getTracks().forEach((track) => track.stop());
        stream.getTracks().forEach((track) => track.stop());
        reject(new Error(t.uploadError));
      };
      recorder.onstop = () => {
        video.onended = null;
        sourceStream?.getTracks().forEach((track) => track.stop());
        stream.getTracks().forEach((track) => track.stop());
        resolve(new Blob(chunks, { type: recorder.mimeType }));
      };
      video.currentTime = 0;
      video.muted = false;
      video.loop = false;
      video.onended = () => {
        if (recorder.state === "recording") recorder.stop();
      };
      recorder.start();
      if (video.paused) {
        void video.play().catch((caught: unknown) => {
          if (recorder.state === "recording") recorder.stop();
          reject(caught);
        });
      }
    });
  }

  async function convertToMp4(blob: Blob): Promise<Blob> {
    setStatus(t.transcode);
    const [{ FFmpeg }, { toBlobURL }] = await Promise.all([
      import("@ffmpeg/ffmpeg"),
      import("@ffmpeg/util"),
    ]);
    const ffmpeg = new FFmpeg();
    const corePath = `${window.location.origin}/ffmpeg`;
    const inputName = `source-${Date.now()}.webm`;
    const outputName = `wishes-${Date.now()}.mp4`;
    try {
      await ffmpeg.load({
        coreURL: await toBlobURL(`${corePath}/ffmpeg-core.js`, "text/javascript"),
        wasmURL: await toBlobURL(`${corePath}/ffmpeg-core.wasm`, "application/wasm"),
      });
      await ffmpeg.writeFile(inputName, new Uint8Array(await blob.arrayBuffer()));
      const exitCode = await ffmpeg.exec([
        "-i", inputName,
        "-c:v", "libx264",
        "-preset", "ultrafast",
        "-crf", "26",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-movflags", "+faststart",
        outputName,
      ]);
      if (exitCode !== 0) throw new Error(language === "FR" ? "La conversion MP4 a échoué." : "MP4 conversion failed.");
      const output = await ffmpeg.readFile(outputName);
      if (typeof output === "string") throw new Error(t.uploadError);
      const bytes = Uint8Array.from(output);
      return new Blob([bytes.buffer as ArrayBuffer], { type: "video/mp4" });
    } finally {
      await ffmpeg.terminate();
    }
  }

  async function generateAndSave() {
    if (!media) {
      setError(t.needFile);
      return;
    }

    setBusy(true);
    setError("");
    setStatus(t.preparing);
    try {
      let blob = media.type === "image" ? await canvasBlob(canvasRef.current!) : await renderVideo();
      if (media.type === "video" && !blob.type.startsWith("video/mp4")) {
        blob = await convertToMp4(blob);
      }
      if (blob.size > MAX_OUTPUT_BYTES) throw new Error(language === "FR" ? "Le fichier dépasse la limite de 50 Mo." : "The file exceeds the 50 MB limit.");
      const contentType = media.type === "image"
        ? "image/jpeg"
        : blob.type.startsWith("video/mp4") ? "video/mp4" : "video/webm";

      setStatus(t.uploading);
      const signatureResponse = await fetch("/api/cloudinary/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "creation", templateId: template.id, contentType, fileSize: blob.size }),
      });
      const prepared = await readJsonResponse<{
        api_key?: string;
        cloud_name?: string;
        folder?: string;
        overwrite?: boolean;
        public_id?: string;
        signature?: string;
        timestamp?: number;
        templateId?: string;
        error?: string;
      }>(signatureResponse);
      if (
        !signatureResponse.ok ||
        !prepared.api_key ||
        !prepared.cloud_name ||
        !prepared.folder ||
        typeof prepared.overwrite !== "boolean" ||
        !prepared.public_id ||
        !prepared.signature ||
        typeof prepared.timestamp !== "number" ||
        !prepared.templateId
      ) {
        throw new Error(prepared.error ?? t.uploadError);
      }

      const uploaded = await uploadToCloudinary(blob, {
        api_key: prepared.api_key,
        cloud_name: prepared.cloud_name,
        folder: prepared.folder,
        overwrite: prepared.overwrite,
        public_id: prepared.public_id,
        signature: prepared.signature,
        timestamp: prepared.timestamp,
      });

      const finalizeResponse = await fetch("/api/creations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicId: uploaded.publicId, templateId: prepared.templateId, contentType }),
      });
      const result = await readJsonResponse<{ creationId?: string; error?: string }>(finalizeResponse);
      if (!finalizeResponse.ok || !result.creationId) throw new Error(result.error ?? t.uploadError);
      trackEvent("creation_generated", {
        media_type: media.type === "video" ? "VIDEO" : "IMAGE",
        template_title: template.title,
      });
      router.push(`/creation/${result.creationId}`);
    } catch (caught) {
      setError(getErrorMessage(caught, t.uploadError));
      setStatus("");
    } finally {
      setBusy(false);
    }
  }

  async function submitLead(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const emailCheck = email ? validateEmail(email, language) : null;
    const phoneCheck = phone ? validatePhone(phoneCountry, phone, language) : null;
    if (!emailCheck && !phoneCheck) {
      setError(language === "FR" ? "Renseignez un email ou un téléphone." : "Enter an email or a phone number.");
      return;
    }
    if (emailCheck && !emailCheck.valid) {
      setError(emailCheck.message ?? t.uploadError);
      return;
    }
    if (phoneCheck && !phoneCheck.valid) {
      setError(phoneCheck.message ?? t.uploadError);
      return;
    }
    if (pin && !/^\d{4}$/.test(pin)) {
      setError(t.pinError);
      return;
    }
    if (!consentGiven) {
      setError(t.consentError);
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/auth/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, phone, countryCode: phoneCountry, consentGiven, pin }),
      });
      const result = await readJsonResponse<{
        error?: string;
        existing?: boolean;
        pinRequired?: boolean;
        pinInvalid?: boolean;
        consentRequired?: boolean;
        accountConflict?: boolean;
      }>(response);
      if (!response.ok) {
        if (result.consentRequired) {
          setError(t.consentError);
          return;
        }
        if (result.pinRequired) {
          // Compte existant protégé par un code PIN : on guide vers le champ PIN
          // au lieu de bloquer le parcours.
          setPinRequired(true);
          setError(
            response.status === 429 ? t.pinLocked : result.pinInvalid ? t.pinWrong : t.existingPin,
          );
          window.setTimeout(() => pinInputRef.current?.focus(), 60);
          return;
        }
        if (result.accountConflict) {
          setError(t.accountConflict);
          return;
        }
        throw new Error(result.error ?? t.uploadError);
      }
      trackEvent("lead_submitted", {
        has_email: Boolean(email.trim()),
        has_phone: Boolean(phone.trim()),
        has_pin: Boolean(pin),
        existing_account: result.existing === true,
      });
      setPinRequired(false);
      setHasSession(true);
      setSessionChecked(true);
      setLeadOpen(false);
      await generateAndSave();
    } catch (caught) {
      setError(getErrorMessage(caught, t.uploadError));
    } finally {
      setBusy(false);
    }
  }

  async function requestGeneration() {
    if (setupWarning) {
      setError(setupWarning);
      return;
    }
    if (!media) {
      setError(t.needFile);
      return;
    }
    if (hasSession) {
      void generateAndSave();
      return;
    }
    // Si la vérification de session n'est pas encore terminée, on la refait :
    // un utilisateur déjà connecté ne doit pas revoir le formulaire de contact.
    if (!sessionChecked) {
      try {
        const response = await fetch("/api/auth/session", { cache: "no-store" });
        const result = await readJsonResponse<{ authenticated?: boolean }>(response);
        setSessionChecked(true);
        if (response.ok && result.authenticated === true) {
          setHasSession(true);
          void generateAndSave();
          return;
        }
      } catch {
        setSessionChecked(true);
      }
    }
    setError("");
    setPinRequired(false);
    setLeadOpen(true);
  }

  return (
    <main className="editor-page" id="top">
      <header className="editor-topbar">
        <Link className="brand" href="/">
          <span className="brand-mark">✦</span>
          <span>DECOR<span className="brand-light">-ADD</span></span>
        </Link>
        <Link className="editor-back-link" href="/">{t.back}</Link>
        <div className="editor-language">
          <button className={`lang-btn ${language === "FR" ? "active" : ""}`} onClick={() => setLanguage("FR")} type="button">FR</button>
          <button className={`lang-btn ${language === "EN" ? "active" : ""}`} onClick={() => setLanguage("EN")} type="button">EN</button>
        </div>
      </header>

      <div className="editor-content">
        <div className="editor-title-row">
          <div>
            <p className="eyebrow"><span className="status-dot" /> {t.studio}</p>
            <h1>{t.title}</h1>
            <p className="editor-intro">{t.intro}</p>
          </div>
        </div>

        <div className="editor-layout">
          <aside className="editor-sidebar">
            <div className="sidebar-label">{t.frame} <span>01</span></div>
            <div className="selected-template">
              <NextImage src={template.overlayUrl} alt="" width={96} height={160} unoptimized crossOrigin="anonymous" />
              <div>
                <span className="template-category">{template.category}</span>
                <h2>{template.title}</h2>
                <p>{template.description}</p>
              </div>
            </div>
            <div className="editor-tip">
              <span>✳</span>
              <div><strong>{t.tip}</strong><p>{t.tipText}</p></div>
            </div>
            <Link className="change-template-link" href="/#templates">{t.chooseFrame} <span>↗</span></Link>
            <div className="editor-security"><span>◎</span> {t.private}</div>
          </aside>

          <section className="editor-workarea" aria-label="Photo and video editor">
            <div className="workarea-head">
              <div><span className="workarea-kicker">CANVAS · 9:16</span><h2>{t.canvas}</h2></div>
              <span className="local-badge"><i /> {language === "FR" ? "PRIVÉ" : "PRIVATE"}</span>
            </div>
            <label className="editor-upload" htmlFor="mediaInput">
              <span className="upload-icon">↑</span>
              <span><strong>{media?.file.name ?? t.choose}</strong><small>{t.formats}</small></span>
              <span className="upload-action">{t.browse}</span>
              <input type="file" id="mediaInput" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime" onChange={chooseMedia} />
            </label>
            <p className="editor-status" aria-live="polite">{status}</p>
            {setupWarning && <p className="template-load-error" role="status">{setupWarning}</p>}
            <div className="editor-preview" style={{ display: media ? "block" : "none" }}>
              <canvas ref={canvasRef} width={720} height={1280} />
            </div>
            <div className="editor-controls" style={{ display: media ? "block" : "none" }}>
              <div className="controls-heading"><h3>{t.adjust}</h3><span>{language === "FR" ? "GLISSER POUR AJUSTER" : "DRAG TO ADJUST"}</span></div>
              <div className="editor-range"><label htmlFor="zoomRange">{t.zoom}: {zoom}%</label><input id="zoomRange" type="range" min="10" max="300" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} /></div>
              <div className="editor-range"><label htmlFor="posXRange">{t.x}: {positionX}</label><input id="posXRange" type="range" min="-500" max="500" value={positionX} onChange={(event) => setPositionX(Number(event.target.value))} /></div>
              <div className="editor-range"><label htmlFor="posYRange">{t.y}: {positionY}</label><input id="posYRange" type="range" min="-500" max="500" value={positionY} onChange={(event) => setPositionY(Number(event.target.value))} /></div>
            </div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="editor-export" style={{ display: "flex" }} disabled={busy || !media || Boolean(setupWarning)} onClick={() => void requestGeneration()} type="button">
              {busy ? t.saving : t.generate} <span>↗</span>
            </button>
          </section>
        </div>
      </div>

      {leadOpen && (
        <div className="modal-backdrop" role="presentation">
          <section className="lead-modal" role="dialog" aria-modal="true" aria-labelledby="lead-title">
            <button
              className="modal-close"
              type="button"
              aria-label={t.cancel}
              onClick={() => {
                setLeadOpen(false);
                setError("");
                setPinRequired(false);
              }}
            >×</button>
            <span className="modal-mark">✳</span>
            <p className="eyebrow">{language === "FR" ? "AVANT L’EXPORT" : "BEFORE EXPORT"}</p>
            <h2 id="lead-title">{t.formTitle}</h2>
            <p className="modal-description">{t.formText}</p>
            <form className="lead-form" onSubmit={submitLead}>
              <EmailField
                label={t.email}
                value={email}
                onChange={(value) => {
                  setEmail(value);
                  if (pinRequired) setPinRequired(false);
                }}
                language={language}
              />
              <PhoneField
                label={t.phone}
                countryCode={phoneCountry}
                national={phone}
                onCountryChange={setPhoneCountry}
                onNationalChange={(value) => {
                  setPhone(value);
                  if (pinRequired) setPinRequired(false);
                }}
                language={language}
              />
              <div className={`field ${pinRequired ? "field-invalid" : ""}`}>
                <label htmlFor="lead-pin">{pinRequired ? t.pinLabelExisting : t.pinLabel}</label>
                <div className="field-control">
                  <input
                    id="lead-pin"
                    ref={pinInputRef}
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={4}
                    placeholder={t.pinPlaceholder}
                    value={pin}
                    onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 4))}
                    aria-invalid={pinRequired || undefined}
                  />
                  <span className="field-state" aria-hidden="true">#</span>
                </div>
                <p className="field-hint">{pinRequired ? t.pinHintExisting : t.pinHint}</p>
              </div>
              <label className="consent-row">
                <input
                  type="checkbox"
                  checked={consentGiven}
                  onChange={(event) => {
                    setConsentGiven(event.target.checked);
                    if (error && event.target.checked) setError("");
                  }}
                />
                <span>{t.consent}</span>
              </label>
              {error && <p className="form-error" role="alert">{error}</p>}
              <button className="button button-primary lead-submit" disabled={busy} type="submit">{busy ? t.saving : t.submit} <span>↗</span></button>
              <button
                className="text-link modal-cancel"
                type="button"
                onClick={() => {
                  setLeadOpen(false);
                  setError("");
                  setPinRequired(false);
                }}
              >{t.cancel}</button>
            </form>
          </section>
        </div>
      )}
      <EditorialCallToAction />
      <EditorialFooter />
    </main>
  );
}
