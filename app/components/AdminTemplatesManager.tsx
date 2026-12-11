"use client";

import Image from "next/image";
import { FormEvent, useState } from "react";
import { uploadToCloudinary } from "@/app/lib/cloudinary-upload";
import { readJsonResponse } from "@/app/lib/read-json-response";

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
      const signatureResponse = await fetch("/api/cloudinary/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "template", contentType: file.type, fileSize: file.size }),
      });
      const prepared = await readJsonResponse<{
        api_key?: string;
        cloud_name?: string;
        folder?: string;
        overwrite?: boolean;
        public_id?: string;
        signature?: string;
        timestamp?: number;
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
        typeof prepared.timestamp !== "number"
      ) {
        throw new Error(prepared.error ?? "Impossible de préparer le téléversement.");
      }

      const uploaded = await uploadToCloudinary(file, {
        api_key: prepared.api_key,
        cloud_name: prepared.cloud_name,
        folder: prepared.folder,
        overwrite: prepared.overwrite,
        public_id: prepared.public_id,
        signature: prepared.signature,
        timestamp: prepared.timestamp,
      });

      const response = await fetch("/api/admin/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicId: uploaded.publicId, title, category, description }),
      });
      const result = await readJsonResponse<{ templateId?: string; error?: string }>(response);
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
      const result = await readJsonResponse<{ error?: string }>(response);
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
