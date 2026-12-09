"use client";

import Image from "next/image";
import { FormEvent, useState } from "react";

export type AdminTemplateRow = {
  id: string;
  title: string;
  category: string;
  overlayUrl: string;
  isActive: boolean;
  createdAt: string;
};

export default function AdminTemplatesManager({ initialRows }: { initialRows: AdminTemplateRow[] }) {
  const [rows, setRows] = useState(initialRows);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Noël");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function addTemplate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setError("Sélectionnez un cadre PNG.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const uploadUrlResponse = await fetch("/api/admin/templates/upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentType: file.type, fileSize: file.size }),
      });
      const upload = (await uploadUrlResponse.json()) as { uploadUrl?: string; headers?: Record<string, string>; objectKey?: string; error?: string };
      if (!uploadUrlResponse.ok || !upload.uploadUrl || !upload.headers || !upload.objectKey) {
        throw new Error(upload.error ?? "Impossible de préparer le téléversement.");
      }

      const uploaded = await fetch(upload.uploadUrl, {
        method: "PUT",
        headers: upload.headers,
        body: file,
      });
      if (!uploaded.ok) throw new Error("Échec du téléversement. Vérifiez la configuration CORS du stockage.");

      const response = await fetch("/api/admin/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ objectKey: upload.objectKey, title, category, description }),
      });
      const result = (await response.json()) as { templateId?: string; error?: string };
      if (!response.ok || !result.templateId) throw new Error(result.error ?? "Impossible d’enregistrer le cadre.");
      window.location.reload();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Erreur inattendue.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleTemplate(row: AdminTemplateRow) {
    setError("");
    try {
      const response = await fetch(`/api/admin/templates/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !row.isActive }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Impossible de modifier ce cadre.");
      setRows((current) => current.map((item) => item.id === row.id ? { ...item, isActive: !row.isActive } : item));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Erreur inattendue.");
    }
  }

  return (
    <>
      <form className="template-upload-form" onSubmit={addTemplate}>
        <label>Titre<input required minLength={2} maxLength={100} value={title} onChange={(event) => setTitle(event.target.value)} /></label>
        <label>Catégorie<select value={category} onChange={(event) => setCategory(event.target.value)}><option>Noël</option><option>Nouvel An</option><option>Fêtes</option></select></label>
        <label>Description<input maxLength={240} value={description} onChange={(event) => setDescription(event.target.value)} /></label>
        <label>Cadre PNG transparent<input type="file" accept="image/png" required onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></label>
        <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Téléversement…" : "Ajouter le cadre"} <span>↗</span></button>
      </form>
      {error && <p className="form-error" role="alert">{error}</p>}
      {rows.length ? (
        <div className="admin-template-list">
          {rows.map((row) => (
            <div className="admin-template-row" key={row.id}>
              <span className="template-thumb"><Image src={row.overlayUrl} alt="" width={48} height={48} unoptimized crossOrigin="anonymous" /></span>
              <span><strong>{row.title}</strong><small>{row.category} · {new Date(row.createdAt).toLocaleDateString("fr-FR")}</small></span>
              <span className={`visibility-pill ${row.isActive ? "is-public" : "is-hidden"}`}><i />{row.isActive ? "Actif" : "Inactif"}</span>
              <button className="table-action" type="button" onClick={() => void toggleTemplate(row)}>{row.isActive ? "Désactiver" : "Activer"}</button>
            </div>
          ))}
        </div>
      ) : <div className="admin-empty">Aucun cadre enregistré. Ajoutez vos PNG festifs ci-dessus.</div>}
    </>
  );
}
