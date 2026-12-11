"use client";

import { useMemo, useState } from "react";

export type AdminMessageRow = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  subject: string;
  message: string;
  status: "NEW" | "IN_PROGRESS" | "RESOLVED";
  createdAt: string;
};

const FILTERS = [
  { value: "ALL", label: "Tous" },
  { value: "NEW", label: "Nouveaux" },
  { value: "IN_PROGRESS", label: "En cours" },
  { value: "RESOLVED", label: "Résolus" },
] as const;

const STATUS_LABELS: Record<AdminMessageRow["status"], string> = {
  NEW: "Nouveau",
  IN_PROGRESS: "En cours",
  RESOLVED: "Résolu",
};

export default function AdminMessages({ initialRows }: { initialRows: AdminMessageRow[] }) {
  const [rows, setRows] = useState(initialRows);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["value"]>("ALL");
  const [error, setError] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);

  const filtered = useMemo(
    () => (filter === "ALL" ? rows : rows.filter((row) => row.status === filter)),
    [filter, rows],
  );

  async function updateStatus(row: AdminMessageRow, status: AdminMessageRow["status"]) {
    setError("");
    setPendingId(row.id);
    try {
      const response = await fetch(`/api/admin/messages/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        const result = (await response.json()) as { error?: string };
        setError(result.error ?? "Impossible de mettre à jour le message.");
        return;
      }
      setRows((current) => current.map((item) => item.id === row.id ? { ...item, status } : item));
    } catch {
      setError("Connexion impossible. Réessayez.");
    } finally {
      setPendingId(null);
    }
  }

  async function removeMessage(row: AdminMessageRow) {
    if (!window.confirm("Supprimer définitivement ce message ?")) return;
    setError("");
    setPendingId(row.id);
    try {
      const response = await fetch(`/api/admin/messages/${row.id}`, { method: "DELETE" });
      if (!response.ok) {
        const result = (await response.json()) as { error?: string };
        setError(result.error ?? "Suppression impossible.");
        return;
      }
      setRows((current) => current.filter((item) => item.id !== row.id));
    } catch {
      setError("Connexion impossible. Réessayez.");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <>
      <div className="admin-message-tools">
        <div className="template-filters" aria-label="Filtrer les messages">
          {FILTERS.map((item) => {
            const count = item.value === "ALL" ? rows.length : rows.filter((row) => row.status === item.value).length;
            return (
              <button
                className={filter === item.value ? "filter-chip selected" : "filter-chip"}
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
              >
                {item.label} <b>{count}</b>
              </button>
            );
          })}
        </div>
        <a className="admin-site-link" href="/api/admin/messages.csv">Exporter CSV <span>↓</span></a>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}

      {filtered.length ? (
        <div className="admin-message-list">
          {filtered.map((row) => (
            <article className={`admin-message ${row.status === "NEW" ? "is-new" : ""}`} key={row.id}>
              <header>
                <div>
                  <span className="admin-message-subject">{row.subject}</span>
                  <strong>{row.name}</strong>
                  <div className="admin-message-contact">
                    {row.email && <a href={`mailto:${row.email}`}>{row.email}</a>}
                    {row.phone && <a href={`tel:${row.phone}`}>{row.phone}</a>}
                    <time dateTime={row.createdAt}>{new Date(row.createdAt).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" })}</time>
                  </div>
                </div>
                <span className={`visibility-pill status-${row.status.toLowerCase()}`}><i />{STATUS_LABELS[row.status]}</span>
              </header>
              <p>{row.message}</p>
              <footer>
                <div className="admin-message-actions">
                  {row.status !== "IN_PROGRESS" && (
                    <button className="table-action" type="button" disabled={pendingId === row.id} onClick={() => void updateStatus(row, "IN_PROGRESS")}>Marquer en cours</button>
                  )}
                  {row.status !== "RESOLVED" ? (
                    <button className="table-action" type="button" disabled={pendingId === row.id} onClick={() => void updateStatus(row, "RESOLVED")}>Marquer résolu</button>
                  ) : (
                    <button className="table-action" type="button" disabled={pendingId === row.id} onClick={() => void updateStatus(row, "NEW")}>Rouvrir</button>
                  )}
                  <button className="table-action danger-action" type="button" disabled={pendingId === row.id} onClick={() => void removeMessage(row)}>Supprimer</button>
                </div>
                <span>{pendingId === row.id ? "Traitement…" : ""}</span>
              </footer>
            </article>
          ))}
        </div>
      ) : (
        <div className="admin-empty">Aucun message dans cette vue. Les demandes envoyées depuis la page contact apparaissent ici.</div>
      )}
    </>
  );
}
