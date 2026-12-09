"use client";

import Image from "next/image";
import { useState } from "react";

export type AdminCreationRow = {
  id: string;
  mediaType: "IMAGE" | "VIDEO";
  isPublic: boolean;
  createdAt: string;
  templateTitle: string;
  contact: string;
  mediaUrl: string;
  fileSize: number;
};

export default function AdminCreationsTable({
  rows,
}: {
  rows: AdminCreationRow[];
}) {
  const [creations, setCreations] = useState(rows);
  const [error, setError] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function updateCreation(creation: AdminCreationRow, action: "visibility" | "delete") {
    setError("");
    setPendingId(creation.id);
    try {
      const response = await fetch(`/api/admin/creations/${creation.id}`, {
        method: action === "delete" ? "DELETE" : "PATCH",
        headers: { "Content-Type": "application/json" },
        ...(action === "visibility" ? { body: JSON.stringify({ isPublic: !creation.isPublic }) } : {}),
      });

      if (!response.ok) {
        const result = (await response.json()) as { error?: string };
        setError(result.error ?? "Impossible de modifier la visibilité.");
        return;
      }

      setCreations((current) => action === "delete"
        ? current.filter((item) => item.id !== creation.id)
        : current.map((item) => item.id === creation.id ? { ...item, isPublic: !item.isPublic } : item));
    } catch {
      setError("Connexion impossible. Réessayez.");
    } finally {
      setPendingId(null);
    }
  }

  if (creations.length === 0) {
    return <div className="admin-empty">Aucune création pour le moment. Les nouveaux visuels apparaîtront ici.</div>;
  }

  return (
    <>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr><th>MÉDIA</th><th>PARTICIPANT</th><th>CADRE</th><th>TYPE</th><th>DATE</th><th>VISIBILITÉ</th><th>ACTIONS</th></tr>
          </thead>
          <tbody>
            {creations.map((creation) => (
              <tr key={creation.id}>
                <td>
                  <a className="admin-media-preview" href={creation.mediaUrl} target="_blank" rel="noreferrer">
                    {creation.mediaType === "VIDEO"
                      ? <video src={creation.mediaUrl} muted playsInline preload="metadata" crossOrigin="anonymous" />
                      : <Image src={creation.mediaUrl} alt={`Création de ${creation.contact}`} width={720} height={1280} loading="lazy" unoptimized crossOrigin="anonymous" />}
                  </a>
                </td>
                <td><span className="participant-mark">{creation.contact.slice(0, 1).toUpperCase() || "?"}</span>{creation.contact}</td>
                <td>{creation.templateTitle}</td>
                <td><span className="media-type">{creation.mediaType === "VIDEO" ? "VIDÉO" : "PHOTO"}</span></td>
                <td>{new Date(creation.createdAt).toLocaleDateString("fr-FR")}</td>
                <td><span className={`visibility-pill ${creation.isPublic ? "is-public" : "is-hidden"}`}><i />{creation.isPublic ? "Publiée" : "Masquée"}</span></td>
                <td>
                  <button className="table-action" type="button" disabled={pendingId === creation.id} onClick={() => void updateCreation(creation, "visibility")}>{pendingId === creation.id ? "…" : creation.isPublic ? "Masquer" : "Publier"}</button>
                  <button className="table-action danger-action" type="button" disabled={pendingId === creation.id} onClick={() => {
                    if (window.confirm("Supprimer définitivement ce média ?")) void updateCreation(creation, "delete");
                  }}>Supprimer</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
