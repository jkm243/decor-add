"use client";

import Link from "next/link";
import NextImage from "next/image";
import { ChangeEvent, FormEvent, type PointerEvent as ReactPointerEvent, useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/app/components/LanguageProvider";
import { EmailField, PhoneField } from "@/app/components/ContactFields";
import { DEFAULT_COUNTRY, validateEmail, validatePhone } from "@/app/lib/contact-validation";
import EditorialFooter, { EditorialCallToAction } from "@/app/components/EditorialFooter";
import GenerationOverlay from "@/app/components/GenerationOverlay";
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
type ExtraAudio = {
  file: File;
  url: string;
  name: string;
};
type AudioGraph = {
  ctx: AudioContext;
  dest: MediaStreamAudioDestinationNode;
  videoSource: MediaElementAudioSourceNode;
  videoElement: HTMLVideoElement;
  audioSource: MediaElementAudioSourceNode | null;
  audioElement: HTMLAudioElement | null;
  videoGain: GainNode;
  audioGain: GainNode;
};
type PreviewGesture = {
  pointers: Map<number, { x: number; y: number }>;
  startX: number;
  startY: number;
  startPosX: number;
  startPosY: number;
  startDist: number;
  startZoom: number;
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
    formats: "Images & vidéos · tous formats",
    fileError: "Ce fichier n’est pas une image ou une vidéo. Choisis un autre fichier.",
    imageTooLarge: "Cette image dépasse 100 Mo. Choisis une image plus légère.",
    mediaDecodeError: "Ton navigateur ne peut pas lire ce format. Essaie une vidéo MP4 ou MOV.",
    mediaLoadingVideo: "Chargement de la vidéo…",
    mediaLoadingImage: "Chargement de la photo…",
    mediaLoadingHint: "Préparation de l’aperçu, merci de patienter quelques instants.",
    mediaTimeout: "Le chargement prend trop de temps. La vidéo est peut-être trop lourde ou dans un format non pris en charge. Essaie une autre vidéo (MP4 ou MOV).",
    mediaLoadErrorTitle: "Impossible de charger ce média",
    mediaLoadAnother: "Choisis un autre fichier ci-dessus pour réessayer.",
    mediaReadyVideo: "Vidéo chargée ✓ — tu peux la déplacer et la recadrer.",
    mediaReadyImage: "Photo chargée ✓ — tu peux la déplacer et la recadrer.",
    gestureHintTouch: "💡 Astuce : Glisse ta photo/vidéo avec un doigt pour la placer et pince avec deux doigts pour zoomer.",
    gestureHintDesktop: "Glisse aussi ta photo/vidéo à la souris dans l’aperçu.",
    resetMedia: "Recentrer",
    mediaTitle: "Ta photo / ta vidéo",
    recording: "Enregistrement de la vidéo…",
    audioTitle: "Ajouter une musique / un audio",
    audioHint: "Choisis un fichier depuis ton téléphone : pour une vidéo, il se mixe avec le son d’origine ; pour une photo, il crée une vidéo.",
    audioAdd: "Choisir un fichier audio",
    audioReplace: "Remplacer",
    audioRemove: "Retirer",
    audioActive: "Audio ajouté",
    audioOriginal: "Aucun audio ajouté",
    audioError: "Ce fichier audio n’est pas pris en charge. Essaie un MP3, M4A, WAV ou AAC.",
    audioDecodeError: "Impossible de lire ce fichier audio. Essaie un MP3, M4A ou WAV.",
    photoMusicNote: "Avec une musique ajoutée, votre photo sera exportée en vidéo MP4 (15s max).",
    videoVolume: "Volume de la vidéo originale",
    musicVolume: "Volume de la musique ajoutée",
    mute: "Muet",
    unmute: "Rétablir",
    overlayPreparing: "Préparation de votre visuel...",
    overlayEncoding: "Encodage vidéo & mixage audio en cours (ne fermez pas la page)...",
    overlaySaving: "Sauvegarde dans votre espace cloud...",
    overlayReady: "C'est prêt ! Lancement du téléchargement...",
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
    formats: "Images & videos · all formats",
    fileError: "This file is not an image or a video. Choose another file.",
    imageTooLarge: "This image exceeds 100 MB. Choose a lighter image.",
    mediaDecodeError: "Your browser cannot read this format. Try an MP4 or MOV video.",
    mediaLoadingVideo: "Loading the video…",
    mediaLoadingImage: "Loading the photo…",
    mediaLoadingHint: "Preparing the preview, please wait a moment.",
    mediaTimeout: "Loading is taking too long. The video may be too large or in an unsupported format. Try another video (MP4 or MOV).",
    mediaLoadErrorTitle: "Unable to load this media",
    mediaLoadAnother: "Choose another file above to try again.",
    mediaReadyVideo: "Video loaded ✓ — you can move and reframe it.",
    mediaReadyImage: "Photo loaded ✓ — you can move and reframe it.",
    gestureHintTouch: "💡 Tip: Drag your photo/video with one finger to place it and pinch with two fingers to zoom.",
    gestureHintDesktop: "You can also drag your photo/video with the mouse in the preview.",
    resetMedia: "Recenter",
    mediaTitle: "Your photo / video",
    recording: "Recording the video…",
    audioTitle: "Add music / audio",
    audioHint: "Choose a file from your phone: for a video it mixes with the original sound; for a photo it creates a video.",
    audioAdd: "Choose an audio file",
    audioReplace: "Replace",
    audioRemove: "Remove",
    audioActive: "Audio added",
    audioOriginal: "No audio added",
    audioError: "This audio file is not supported. Try MP3, M4A, WAV or AAC.",
    audioDecodeError: "Unable to read this audio file. Try MP3, M4A or WAV.",
    photoMusicNote: "With added music, your photo will be exported as an MP4 video (15s max).",
    videoVolume: "Original video volume",
    musicVolume: "Added music volume",
    mute: "Mute",
    unmute: "Restore",
    overlayPreparing: "Preparing your visual...",
    overlayEncoding: "Video encoding & audio mixing in progress (do not close the page)...",
    overlaySaving: "Saving to your cloud space...",
    overlayReady: "It's ready! Starting the download...",
  },
} as const;

const MAX_IMAGE_BYTES = 100 * 1024 * 1024;
const MAX_OUTPUT_BYTES = 100 * 1024 * 1024;
const PHOTO_MUSIC_MAX_SECONDS = 15;
const VIDEO_EXTENSIONS = /\.(mp4|m4v|mov|webm|mkv|avi|3gp|3g2|mts|m2ts|ts|flv|ogv|wmv|asf|hevc)$/i;
const IMAGE_EXTENSIONS = /\.(jpe?g|png|webp|gif|bmp|avif|heic|heif|tiff?)$/i;
const AUDIO_EXTENSIONS = /\.(mp3|m4a|aac|wav|ogg|oga|opus|flac|amr|wma|aiff?|3gp)$/i;

/* FFmpeg.wasm est chargé une seule fois puis réutilisé : on évite de retélécharger
   et recompiler le cœur (~30 Mo) à chaque conversion de vidéo. */
let ffmpegPromise: Promise<import("@ffmpeg/ffmpeg").FFmpeg> | null = null;
let ffmpegProgressHandler: ((progress: number) => void) | null = null;

async function getFfmpeg() {
  if (!ffmpegPromise) {
    ffmpegPromise = (async () => {
      const [{ FFmpeg }] = await Promise.all([import("@ffmpeg/ffmpeg")]);
      const instance = new FFmpeg();
      instance.on("progress", ({ progress }) => {
        if (Number.isFinite(progress)) ffmpegProgressHandler?.(progress);
      });
      const corePath = `${window.location.origin}/ffmpeg`;
      // Le cœur est servi depuis notre propre domaine : inutile de le convertir en
      // blob URLs (la CSP de production n'autorise pas les scripts blob:).
      await instance.load({
        coreURL: `${corePath}/ffmpeg-core.js`,
        wasmURL: `${corePath}/ffmpeg-core.wasm`,
      });
      return instance;
    })().catch((error) => {
      ffmpegPromise = null;
      throw error;
    });
  }
  return ffmpegPromise;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/** Encode un AudioBuffer (déjà décodé par le navigateur) en WAV PCM 16 bits
 *  limité à `maxSeconds`, pour le mixer avec une photo via FFmpeg. */
function encodeWav(buffer: AudioBuffer, maxSeconds: number): Blob {
  const channels = Math.min(2, buffer.numberOfChannels);
  const sampleRate = buffer.sampleRate;
  const frameCount = Math.min(buffer.length, Math.ceil(maxSeconds * sampleRate));
  const bytesPerSample = 2;
  const blockAlign = channels * bytesPerSample;
  const dataSize = frameCount * blockAlign;
  const out = new ArrayBuffer(44 + dataSize);
  const view = new DataView(out);
  const writeString = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i += 1) view.setUint8(offset + i, text.charCodeAt(i));
  };
  writeString(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, dataSize, true);
  const channelData: Float32Array[] = [];
  for (let c = 0; c < channels; c += 1) channelData.push(buffer.getChannelData(c));
  let offset = 44;
  for (let i = 0; i < frameCount; i += 1) {
    for (let c = 0; c < channels; c += 1) {
      const sample = Math.max(-1, Math.min(1, channelData[c][i] ?? 0));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([out], { type: "audio/wav" });
}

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
  const [extraAudio, setExtraAudio] = useState<ExtraAudio | null>(null);
  const [videoVolume, setVideoVolume] = useState(100);
  const [musicVolume, setMusicVolume] = useState(100);
  const lastVideoVolumeRef = useRef(100);
  const [isMobileUi, setIsMobileUi] = useState(false);
  const extraAudioElementRef = useRef<HTMLAudioElement | null>(null);
  const audioGraphRef = useRef<AudioGraph | null>(null);
  const gestureRef = useRef<PreviewGesture | null>(null);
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
  const [progress, setProgress] = useState<number | null>(null);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [mediaLoadProgress, setMediaLoadProgress] = useState<number | null>(null);
  const [mediaLoadError, setMediaLoadError] = useState("");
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
    const coarse = window.matchMedia("(pointer: coarse)");
    const narrow = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobileUi(coarse.matches || narrow.matches);
    update();
    coarse.addEventListener?.("change", update);
    narrow.addEventListener?.("change", update);
    return () => {
      coarse.removeEventListener?.("change", update);
      narrow.removeEventListener?.("change", update);
    };
  }, []);

  useEffect(() => {
    if (!media) {
      mediaElementRef.current = null;
      return;
    }

    let active = true;
    let loaded = false;
    let frameId = 0;
    const element = media.type === "video" ? document.createElement("video") : new window.Image();
    mediaElementRef.current = element;
    // Filet de sécurité : si le navigateur n'émet ni loadeddata ni error (codec
    // exotique, fichier corrompu…), on affiche un message clair au bout de 30 s.
    const loadingTimeout = window.setTimeout(() => {
      if (!active || loaded) return;
      setMediaLoading(false);
      setMediaLoadError(t.mediaTimeout);
    }, 30000);

    const markLoaded = () => {
      loaded = true;
      window.clearTimeout(loadingTimeout);
      if (!active) return;
      setMediaLoading(false);
      setMediaLoadProgress(100);
      setMediaLoadError("");
    };
    const markFailed = (message: string) => {
      loaded = true;
      window.clearTimeout(loadingTimeout);
      if (!active) return;
      setMediaLoading(false);
      setMediaLoadError(message);
    };

    let progressListener: (() => void) | null = null;
    if (element instanceof HTMLVideoElement) {
      element.muted = true;
      element.loop = true;
      element.playsInline = true;
      element.preload = "auto";
      element.onerror = () => markFailed(t.mediaDecodeError);
      progressListener = () => {
        if (!active) return;
        try {
          const duration = element.duration;
          if (Number.isFinite(duration) && duration > 0 && element.buffered.length > 0) {
            const end = element.buffered.end(element.buffered.length - 1);
            setMediaLoadProgress(Math.min(99, Math.max(0, Math.round((end / duration) * 100))));
          }
        } catch { /* ignore */ }
      };
      element.addEventListener("progress", progressListener);
      element.onloadeddata = () => {
        markLoaded();
        if (!active) return;
        const drawVideo = () => {
          drawPreviewRef.current();
          if (!element.paused && !element.ended) frameId = requestAnimationFrame(drawVideo);
        };
        void element.play().then(drawVideo).catch(() => {
          // Lecture automatique bloquée : le canvas s'affichera au premier geste.
        });
      };
    } else {
      element.onload = () => {
        markLoaded();
        if (active) drawPreviewRef.current();
      };
      element.onerror = () => markFailed(t.mediaError);
    }
    element.src = media.url;

    return () => {
      active = false;
      window.clearTimeout(loadingTimeout);
      cancelAnimationFrame(frameId);
      if (element instanceof HTMLVideoElement) {
        if (progressListener) element.removeEventListener("progress", progressListener);
        element.pause();
      }
      element.src = "";
      // Le nouveau média créera un nouvel élément : on repart d'un graphe audio neuf.
      if (audioGraphRef.current) {
        try { void audioGraphRef.current.ctx.close(); } catch { /* ignore */ }
        audioGraphRef.current = null;
      }
    };
  }, [media, t.mediaDecodeError, t.mediaError, t.mediaTimeout]);

  useEffect(() => {
    if (!extraAudio) {
      extraAudioElementRef.current = null;
      return;
    }
    const audio = new window.Audio(extraAudio.url);
    audio.preload = "auto";
    audio.loop = true;
    extraAudioElementRef.current = audio;
    return () => {
      audio.pause();
      audio.removeAttribute("src");
      extraAudioElementRef.current = null;
    };
  }, [extraAudio]);

  useEffect(() => () => {
    if (extraAudio?.url) URL.revokeObjectURL(extraAudio.url);
  }, [extraAudio]);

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
    // Le cadre décoratif est verrouillé en plein format au-dessus du média.
    context.drawImage(frameRef.current, 0, 0, canvas.width, canvas.height);
  }, [positionX, positionY, zoom]);

  drawPreviewRef.current = drawPreview;

  useEffect(() => {
    drawPreview();
  }, [drawPreview]);

  useEffect(() => () => {
    if (media?.url) URL.revokeObjectURL(media.url);
  }, [media]);

  function resetMedia() {
    setZoom(100);
    setPositionX(0);
    setPositionY(0);
  }

  function chooseMedia(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    const isVideo = file.type.startsWith("video/") || VIDEO_EXTENSIONS.test(file.name);
    const isImage = !isVideo && (file.type.startsWith("image/") || IMAGE_EXTENSIONS.test(file.name));
    if (!isVideo && !isImage) {
      setError(t.fileError);
      event.target.value = "";
      return;
    }
    if (isImage && file.size > MAX_IMAGE_BYTES) {
      setError(t.imageTooLarge);
      event.target.value = "";
      return;
    }
    // Les vidéos sont acceptées quelle que soit leur taille : elles sont réduites
    // au format 9:16 puis ré-encodées légèrement pendant le traitement.
    if (media?.url) URL.revokeObjectURL(media.url);
    setExtraAudio(null);
    setMediaLoading(true);
    setMediaLoadProgress(null);
    setMediaLoadError("");
    setMedia({
      file,
      url: URL.createObjectURL(file),
      type: isVideo ? "video" : "image",
    });
    setZoom(100);
    setPositionX(0);
    setPositionY(0);
    setVideoVolume(100);
    setMusicVolume(100);
    lastVideoVolumeRef.current = 100;
  }

  function chooseAudio(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    if (!(file.type.startsWith("audio/") || AUDIO_EXTENSIONS.test(file.name))) {
      setError(t.audioError);
      event.target.value = "";
      return;
    }
    setMusicVolume(100);
    setExtraAudio({ file, url: URL.createObjectURL(file), name: file.name });
    event.target.value = "";
  }

  function clearAudio() {
    setExtraAudio(null);
    const input = document.getElementById("audioInput") as HTMLInputElement | null;
    if (input) input.value = "";
  }

  function toggleMuteVideo() {
    if (videoVolume > 0) {
      lastVideoVolumeRef.current = videoVolume;
      setVideoVolume(0);
    } else {
      setVideoVolume(lastVideoVolumeRef.current || 100);
    }
  }

  function onPreviewPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const gesture = gestureRef.current;
    const pointers = gesture?.pointers ?? new Map<number, { x: number; y: number }>();
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 1) {
      gestureRef.current = {
        pointers,
        startX: event.clientX,
        startY: event.clientY,
        startPosX: positionX,
        startPosY: positionY,
        startDist: 0,
        startZoom: zoom,
      };
    } else if (pointers.size === 2) {
      const [first, second] = [...pointers.values()];
      gestureRef.current = {
        pointers,
        startX: event.clientX,
        startY: event.clientY,
        startPosX: positionX,
        startPosY: positionY,
        startDist: Math.hypot(first.x - second.x, first.y - second.y) || 1,
        startZoom: zoom,
      };
    }
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* ignore */ }
  }

  function onPreviewPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const gesture = gestureRef.current;
    const canvas = canvasRef.current;
    if (!gesture || !canvas || !gesture.pointers.has(event.pointerId)) return;
    gesture.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    if (gesture.pointers.size === 1) {
      // Déplacer le média (photo ou vidéo) : pixels écran → pixels du canvas 720 × 1280.
      const ratio = canvas.width / rect.width;
      setPositionX(clamp(Math.round(gesture.startPosX + (event.clientX - gesture.startX) * ratio), -500, 500));
      setPositionY(clamp(Math.round(gesture.startPosY + (event.clientY - gesture.startY) * ratio), -500, 500));
    } else if (gesture.pointers.size >= 2) {
      const [first, second] = [...gesture.pointers.values()];
      const distance = Math.hypot(first.x - second.x, first.y - second.y);
      setZoom(clamp(Math.round((gesture.startZoom * distance) / gesture.startDist), 10, 300));
    }
  }

  function onPreviewPointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    const gesture = gestureRef.current;
    if (!gesture) return;
    gesture.pointers.delete(event.pointerId);
    if (gesture.pointers.size === 0) {
      gestureRef.current = null;
    } else if (gesture.pointers.size === 1) {
      const remaining = [...gesture.pointers.values()][0];
      gesture.startX = remaining.x;
      gesture.startY = remaining.y;
      gesture.startPosX = positionX;
      gesture.startPosY = positionY;
      gesture.startZoom = zoom;
      gesture.startDist = 0;
    }
  }

  function ensureAudioGraph(video: HTMLVideoElement, audioEl: HTMLAudioElement | null): AudioGraph | null {
    const Ctor = window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    let graph = audioGraphRef.current;
    if (!graph || graph.ctx.state === "closed" || graph.videoElement !== video) {
      try { void graph?.ctx.close(); } catch { /* ignore */ }
      const ctx = new Ctor();
      const dest = ctx.createMediaStreamDestination();
      const videoSource = ctx.createMediaElementSource(video);
      const videoGain = ctx.createGain();
      const audioGain = ctx.createGain();
      videoSource.connect(videoGain);
      videoGain.connect(dest);
      audioGain.connect(dest);
      graph = { ctx, dest, videoSource, videoElement: video, audioSource: null, audioElement: null, videoGain, audioGain };
      audioGraphRef.current = graph;
    }
    if (audioEl) {
      // Audio personnalisé : il remplace le son d'origine de la vidéo via les gains.
      if (graph.audioElement !== audioEl || !graph.audioSource) {
        if (graph.audioSource) {
          try { graph.audioSource.disconnect(); } catch { /* ignore */ }
        }
        graph.audioSource = graph.ctx.createMediaElementSource(audioEl);
        graph.audioSource.connect(graph.audioGain);
        graph.audioElement = audioEl;
      }
    }
    // Les gains (volumes) sont appliqués au moment de l'enregistrement par renderVideo.
    return graph;
  }

  async function renderVideo(onPercent?: (percent: number) => void): Promise<Blob> {
    const video = mediaElementRef.current;
    const canvas = canvasRef.current;
    if (!(video instanceof HTMLVideoElement) || !canvas) throw new Error(t.mediaError);
    if (typeof MediaRecorder === "undefined") {
      throw new Error(language === "FR" ? "L’enregistrement vidéo n’est pas pris en charge par ce navigateur." : "Video recording is not supported by this browser.");
    }

    const mimeType = [
      "video/mp4;codecs=avc1.42E01F,mp4a.40.2",
      "video/mp4",
      "video/webm;codecs=vp8,opus",
      "video/webm;codecs=vp9,opus",
      "video/webm",
    ].find((candidate) => MediaRecorder.isTypeSupported(candidate));
    if (!mimeType) throw new Error(language === "FR" ? "Votre navigateur ne peut pas encoder cette vidéo." : "Your browser cannot encode this video.");

    const audioEl = extraAudio ? extraAudioElementRef.current : null;
    let graph: AudioGraph | null = null;
    try {
      const nextGraph = ensureAudioGraph(video, audioEl);
      graph = nextGraph;
      if (nextGraph) {
        // Mixeur : volume du son d'origine et volume de la musique ajoutée (0–100 %).
        nextGraph.videoGain.gain.value = clamp(videoVolume, 0, 100) / 100;
        nextGraph.audioGain.gain.value = audioEl ? clamp(musicVolume, 0, 100) / 100 : 0;
      }
    } catch {
      graph = null;
    }

    const stream = canvas.captureStream(30);
    const audioTracks = graph?.dest.stream.getAudioTracks() ?? [];
    audioTracks.forEach((track) => stream.addTrack(track));
    if (!graph && !audioEl) {
      // Repli pour les navigateurs sans Web Audio : l'ancienne capture du son de la vidéo.
      const videoWithCapture = video as HTMLVideoElement & {
        captureStream?: () => MediaStream;
        mozCaptureStream?: () => MediaStream;
      };
      const sourceStream = videoWithCapture.captureStream?.() ?? videoWithCapture.mozCaptureStream?.();
      sourceStream?.getAudioTracks().forEach((track) => stream.addTrack(track));
    }

    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 2_200_000,
        audioBitsPerSecond: 128_000,
      });
    } catch {
      recorder = new MediaRecorder(stream, { mimeType });
    }
    const chunks: BlobPart[] = [];

    return new Promise<Blob>((resolve, reject) => {
      let settled = false;
      let timer: number | null = null;
      const cleanup = () => {
        if (timer !== null) window.clearInterval(timer);
        video.onended = null;
        if (audioEl) {
          audioEl.pause();
          try { audioEl.currentTime = 0; } catch { /* ignore */ }
        }
        // On garde la piste audio du graphe pour les prochains enregistrements ;
        // seule la piste vidéo du canvas est arrêtée.
        stream.getVideoTracks().forEach((track) => track.stop());
        video.pause();
        video.loop = true;
        video.muted = true;
        try { video.currentTime = 0; } catch { /* ignore */ }
        // Recharge le média pour relancer l'aperçu (boucle de dessin) après l'enregistrement.
        try { video.load(); } catch { /* ignore */ }
      };

      recorder.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      recorder.onerror = () => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error(t.uploadError));
      };
      recorder.onstop = () => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(new Blob(chunks, { type: recorder.mimeType || mimeType }));
      };

      video.onended = () => {
        if (recorder.state !== "inactive") recorder.stop();
      };

      (async () => {
        try {
          // À appeler dans le geste utilisateur (clic sur Générer) pour débloquer l'audio.
          if (graph) void graph.ctx.resume();
          video.pause();
          video.loop = false;
          video.muted = false;
          try { video.currentTime = 0; } catch { /* ignore */ }
          if (audioEl) {
            audioEl.pause();
            audioEl.loop = true;
            try { audioEl.currentTime = 0; } catch { /* ignore */ }
          }
          recorder.start(250);
          const playVideo = video.play();
          if (audioEl) void audioEl.play().catch(() => { /* silencieux si bloqué */ });
          await playVideo;
          const total = Number.isFinite(video.duration) ? video.duration : 0;
          timer = window.setInterval(() => {
            if (total > 0) {
              const percent = Math.min(99, Math.max(0, Math.round((video.currentTime / total) * 100)));
              onPercent?.(percent);
            }
          }, 250);
        } catch (caught) {
          if (settled) return;
          settled = true;
          try { if (recorder.state !== "inactive") recorder.stop(); } catch { /* ignore */ }
          cleanup();
          reject(caught instanceof Error ? caught : new Error(t.uploadError));
        }
      })();
    });
  }

  async function convertToMp4(blob: Blob, onProgress?: (progress: number) => void): Promise<Blob> {
    setStatus(t.transcode);
    const ffmpeg = await getFfmpeg();
    const inputName = `source-${Date.now()}.webm`;
    const outputName = `wishes-${Date.now()}.mp4`;
    ffmpegProgressHandler = onProgress ?? null;
    try {
      await ffmpeg.writeFile(inputName, new Uint8Array(await blob.arrayBuffer()));
      const exitCode = await ffmpeg.exec([
        "-i", inputName,
        // La sortie est réduite à 540 × 960 (format story) : le fichier final reste
        // léger et l'encodage est nettement plus rapide, même sur téléphone.
        "-vf", "scale=540:960",
        "-c:v", "libx264",
        "-preset", "ultrafast",
        "-crf", "28",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "128k",
        "-movflags", "+faststart",
        outputName,
      ]);
      if (exitCode !== 0) throw new Error(language === "FR" ? "La conversion MP4 a échoué." : "MP4 conversion failed.");
      const output = await ffmpeg.readFile(outputName);
      if (typeof output === "string") throw new Error(t.uploadError);
      const bytes = Uint8Array.from(output);
      return new Blob([bytes.buffer as ArrayBuffer], { type: "video/mp4" });
    } catch (error) {
      // Une instance FFmpeg en erreur peut rester bloquée : on en recréera une.
      try { await ffmpeg.terminate(); } catch { /* ignore */ }
      ffmpegPromise = null;
      throw error;
    } finally {
      ffmpegProgressHandler = null;
      try { await ffmpeg.deleteFile(inputName); } catch { /* ignore */ }
      try { await ffmpeg.deleteFile(outputName); } catch { /* ignore */ }
    }
  }

  /** Photo + musique → vidéo MP4 540×960 (H.264 + AAC), 15 s maximum. */
  async function renderPhotoMusicVideo(onProgress?: (percent: number) => void): Promise<Blob> {
    const audio = extraAudio;
    const canvas = canvasRef.current;
    if (!audio || !canvas) throw new Error(t.audioError);
    const Ctor = window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    let decoded: AudioBuffer;
    const decoder = new Ctor();
    try {
      decoded = await decoder.decodeAudioData(await audio.file.arrayBuffer());
    } catch {
      throw new Error(t.audioDecodeError);
    } finally {
      try { void decoder.close(); } catch { /* ignore */ }
    }
    if (!decoded || !Number.isFinite(decoded.duration) || decoded.duration <= 0.1) {
      throw new Error(t.audioDecodeError);
    }
    const duration = Math.min(PHOTO_MUSIC_MAX_SECONDS, decoded.duration);
    const wav = encodeWav(decoded, duration);
    const jpeg = await canvasBlob(canvas);
    const ffmpeg = await getFfmpeg();
    const imageName = `photo-${Date.now()}.jpg`;
    const audioName = `music-${Date.now()}.wav`;
    const outputName = `photo-video-${Date.now()}.mp4`;
    ffmpegProgressHandler = (progress) => {
      if (Number.isFinite(progress)) onProgress?.(Math.min(99, Math.max(0, Math.round(progress * 100))));
    };
    try {
      await ffmpeg.writeFile(imageName, new Uint8Array(await jpeg.arrayBuffer()));
      await ffmpeg.writeFile(audioName, new Uint8Array(await wav.arrayBuffer()));
      const volume = clamp(musicVolume, 0, 100) / 100;
      const exitCode = await ffmpeg.exec([
        "-loop", "1", "-framerate", "30", "-i", imageName,
        "-i", audioName,
        "-t", String(duration),
        "-vf", "scale=540:960",
        "-c:v", "libx264", "-preset", "ultrafast", "-crf", "28", "-pix_fmt", "yuv420p", "-r", "30",
        "-af", `volume=${volume.toFixed(2)}`,
        "-c:a", "aac", "-b:a", "128k",
        "-movflags", "+faststart",
        outputName,
      ]);
      if (exitCode !== 0) throw new Error(language === "FR" ? "La création de la vidéo a échoué." : "Video creation failed.");
      const output = await ffmpeg.readFile(outputName);
      if (typeof output === "string") throw new Error(t.uploadError);
      const bytes = Uint8Array.from(output);
      return new Blob([bytes.buffer as ArrayBuffer], { type: "video/mp4" });
    } catch (error) {
      try { await ffmpeg.terminate(); } catch { /* ignore */ }
      ffmpegPromise = null;
      throw error;
    } finally {
      ffmpegProgressHandler = null;
      try { await ffmpeg.deleteFile(imageName); } catch { /* ignore */ }
      try { await ffmpeg.deleteFile(audioName); } catch { /* ignore */ }
      try { await ffmpeg.deleteFile(outputName); } catch { /* ignore */ }
    }
  }

  async function generateAndSave() {
    if (!media) {
      setError(t.needFile);
      return;
    }
    if (mediaLoading || mediaLoadError) {
      setError(mediaLoadError || t.mediaLoadingHint);
      return;
    }

    setBusy(true);
    setError("");
    setProgress(2);
    setStatus(t.overlayPreparing);
    const setStage = (percent: number, message?: string) => {
      if (message) setStatus(message);
      setProgress((current) => Math.max(current ?? 0, Math.min(100, Math.round(percent))));
    };

    setStage(2, t.overlayPreparing);
    // Laisse l'overlay s'afficher au moins un instant avec le message de préparation.
    await new Promise((resolve) => setTimeout(resolve, 380));

    try {
      let blob: Blob;
      if (media.type === "image") {
        if (extraAudio) {
          setStage(4, t.overlayEncoding);
          blob = await renderPhotoMusicVideo((percent) => setStage(4 + Math.round(percent * 0.85)));
        } else {
          setStage(20);
          blob = await canvasBlob(canvasRef.current!);
          setStage(35);
        }
      } else {
        setStage(4, t.overlayEncoding);
        blob = await renderVideo((percent) => setStage(4 + Math.round(percent * 0.52)));
        if (!blob.type.startsWith("video/mp4")) {
          setStage(56, t.overlayEncoding);
          blob = await convertToMp4(blob, (progress) => {
            const percent = Math.min(100, Math.max(0, progress * 100));
            setStage(56 + Math.round(percent * 0.32));
          });
        }
      }
      if (blob.size > MAX_OUTPUT_BYTES) throw new Error(language === "FR" ? "Le fichier dépasse la limite de 100 Mo." : "The file exceeds the 100 MB limit.");
      const contentType = blob.type.startsWith("image/") ? "image/jpeg" : "video/mp4";

      setStage(90, t.overlaySaving);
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

      setStage(96);
      const finalizeResponse = await fetch("/api/creations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicId: uploaded.publicId, templateId: prepared.templateId, contentType }),
      });
      const result = await readJsonResponse<{ creationId?: string; error?: string }>(finalizeResponse);
      if (!finalizeResponse.ok || !result.creationId) throw new Error(result.error ?? t.uploadError);
      setStage(100, t.overlayReady);
      trackEvent("creation_generated", {
        media_type: contentType === "video/mp4" ? "VIDEO" : "IMAGE",
        template_title: template.title,
      });
      // Laisse le temps de lire « C'est prêt ! » avant d'ouvrir la création.
      await new Promise((resolve) => setTimeout(resolve, 650));
      router.push(`/creation/${result.creationId}`);
    } catch (caught) {
      setError(getErrorMessage(caught, t.uploadError));
      setStatus("");
      setProgress(null);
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
    if (mediaLoading) {
      setError(t.mediaLoadingHint);
      return;
    }
    if (mediaLoadError) {
      setError(mediaLoadError);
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
              <input type="file" id="mediaInput" accept="image/*,video/*" onChange={chooseMedia} />
            </label>
            <p className="editor-status" aria-live="polite">{status}</p>
            {setupWarning && <p className="template-load-error" role="status">{setupWarning}</p>}
            {media && !mediaLoading && !mediaLoadError && (
              <div className="editor-audio">
                <div className="editor-audio-head">
                  <div>
                    <strong>{t.audioTitle}</strong>
                    <p>{t.audioHint}</p>
                  </div>
                  <div className="editor-audio-actions">
                    <label className="editor-audio-btn" htmlFor="audioInput">
                      {extraAudio ? t.audioReplace : t.audioAdd}
                    </label>
                    {extraAudio && (
                      <button className="editor-audio-remove" type="button" onClick={clearAudio}>
                        {t.audioRemove}
                      </button>
                    )}
                  </div>
                </div>
                <p className="editor-audio-state">
                  {extraAudio ? `♪ ${t.audioActive} : ${extraAudio.name}` : `♪ ${t.audioOriginal}`}
                </p>
                {extraAudio && (
                  <audio className="editor-audio-player" controls preload="metadata" src={extraAudio.url} />
                )}
                <input
                  id="audioInput"
                  className="editor-audio-input"
                  type="file"
                  accept="audio/*,.mp3,.m4a,.wav,.aac,.ogg,.oga,.opus,.flac,.amr,.3gp"
                  onChange={chooseAudio}
                />
                {media.type === "image" && (
                  <p className="editor-audio-note">{t.photoMusicNote}</p>
                )}
                {media.type === "video" && (
                  <div className="editor-range editor-mixer">
                    <div className="volume-label-row">
                      <label htmlFor="videoVolumeRange">{t.videoVolume}: {videoVolume}%</label>
                      <button className="volume-mute" type="button" onClick={toggleMuteVideo}>
                        {videoVolume === 0 ? t.unmute : t.mute}
                      </button>
                    </div>
                    <input
                      id="videoVolumeRange"
                      type="range"
                      min="0"
                      max="100"
                      value={videoVolume}
                      onChange={(event) => {
                        const value = Number(event.target.value);
                        setVideoVolume(value);
                        lastVideoVolumeRef.current = value;
                      }}
                    />
                  </div>
                )}
                {extraAudio && (
                  <div className="editor-range">
                    <label htmlFor="musicVolumeRange">{t.musicVolume}: {musicVolume}%</label>
                    <input
                      id="musicVolumeRange"
                      type="range"
                      min="0"
                      max="100"
                      value={musicVolume}
                      onChange={(event) => setMusicVolume(Number(event.target.value))}
                    />
                  </div>
                )}
              </div>
            )}
            {isMobileUi && media && !mediaLoading && !mediaLoadError && <p className="editor-gesture-hint">{t.gestureHintTouch}</p>}
            <div
              className={`editor-preview ${isMobileUi ? "is-touch" : "is-desktop"}${mediaLoading ? " is-loading" : ""}`}
              style={{ display: media ? "block" : "none" }}
              aria-busy={mediaLoading || undefined}
              onPointerDown={onPreviewPointerDown}
              onPointerMove={onPreviewPointerMove}
              onPointerUp={onPreviewPointerEnd}
              onPointerCancel={onPreviewPointerEnd}
            >
              <canvas ref={canvasRef} width={720} height={1280} />
              <div className="editor-watermark" aria-hidden="true">
                {Array.from({ length: 8 }).map((_, index) => (
                  <span key={index}>APERÇU • DECOR.JKMCONCEPTION.COM&nbsp;&nbsp;•&nbsp;&nbsp;APERÇU • DECOR.JKMCONCEPTION.COM</span>
                ))}
              </div>
              {mediaLoading && media && (
                <div className="media-loading" role="status" aria-live="polite">
                  <div className="media-loading-spinner" aria-hidden="true" />
                  <p className="media-loading-title">
                    {media.type === "video" ? t.mediaLoadingVideo : t.mediaLoadingImage}
                    {mediaLoadProgress !== null ? ` ${mediaLoadProgress} %` : ""}
                  </p>
                  <p className="media-loading-hint">{t.mediaLoadingHint}</p>
                  <div className="media-loading-bar" aria-hidden="true">
                    <span style={{ width: `${mediaLoadProgress ?? 8}%` }} />
                  </div>
                  <p className="media-loading-file">{media.file.name}</p>
                </div>
              )}
              {mediaLoadError && media && (
                <div className="media-loading media-load-error" role="alert">
                  <div className="media-error-icon" aria-hidden="true">!</div>
                  <p className="media-loading-title">{t.mediaLoadErrorTitle}</p>
                  <p className="media-loading-hint">{mediaLoadError}</p>
                  <p className="media-loading-file">{t.mediaLoadAnother}</p>
                </div>
              )}
            </div>
            {media && !mediaLoading && !mediaLoadError && (
              <p className="editor-media-ready" role="status">
                {media.type === "video" ? t.mediaReadyVideo : t.mediaReadyImage}
              </p>
            )}
            {!isMobileUi && media && !mediaLoading && !mediaLoadError && (
              <div className="editor-controls">
                <div className="controls-heading">
                  <h3>{t.mediaTitle}</h3>
                  <span>{language === "FR" ? "CURSEURS" : "SLIDERS"}</span>
                </div>
                <p className="frame-hint">{t.gestureHintDesktop}</p>
                <div className="editor-range"><label htmlFor="zoomRange">{t.zoom}: {zoom}%</label><input id="zoomRange" type="range" min="10" max="300" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} /></div>
                <div className="editor-range"><label htmlFor="posXRange">{t.x}: {positionX}</label><input id="posXRange" type="range" min="-500" max="500" value={positionX} onChange={(event) => setPositionX(Number(event.target.value))} /></div>
                <div className="editor-range"><label htmlFor="posYRange">{t.y}: {positionY}</label><input id="posYRange" type="range" min="-500" max="500" value={positionY} onChange={(event) => setPositionY(Number(event.target.value))} /></div>
                <button className="text-link frame-reset" type="button" onClick={resetMedia}>{t.resetMedia} ↺</button>
              </div>
            )}
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="editor-export" style={{ display: "flex" }} disabled={busy || !media || mediaLoading || Boolean(mediaLoadError) || Boolean(setupWarning)} onClick={() => void requestGeneration()} type="button">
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
      {progress !== null && <GenerationOverlay percent={progress} message={status} />}
      <EditorialCallToAction />
      <EditorialFooter />
    </main>
  );
}
