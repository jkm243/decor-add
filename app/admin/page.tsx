import Link from "next/link";
import { redirect } from "next/navigation";
import AdminCreationsTable from "@/app/components/AdminCreationsTable";
import type { AdminCreationRow } from "@/app/components/AdminCreationsTable";
import AdminTemplatesManager from "@/app/components/AdminTemplatesManager";
import type { AdminTemplateRow } from "@/app/components/AdminTemplatesManager";
import AdminMessages from "@/app/components/AdminMessages";
import type { AdminMessageRow } from "@/app/components/AdminMessages";
import AdminLogoutButton from "@/app/components/AdminLogoutButton";
import { hasAdminSession } from "@/app/lib/admin-auth";
import { getAdminStats } from "@/app/lib/admin-data";
import { prisma } from "@/app/lib/prisma";

export const dynamic = "force-dynamic";

function formatBytes(bytes: number) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

export default async function AdminPage() {
  if (!(await hasAdminSession())) redirect("/admin/login");

  const [stats, creations, templates, messages, participants] = await Promise.all([
    getAdminStats(),
    prisma.creation.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
      include: {
        user: { select: { email: true, phone: true } },
        template: { select: { title: true } },
      },
    }),
    prisma.template.findMany({
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { creations: true } } },
    }),
    prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.user.findMany({
      where: { OR: [{ email: { not: null } }, { phone: { not: null } }] },
      orderBy: { createdAt: "desc" },
      take: 60,
      select: {
        id: true,
        email: true,
        phone: true,
        consentDate: true,
        createdAt: true,
        storageUsed: true,
        _count: { select: { creations: true } },
      },
    }),
  ]);

  const rows: AdminCreationRow[] = creations.map((creation) => ({
    id: creation.id,
    mediaType: creation.mediaType,
    isPublic: creation.isPublic,
    createdAt: creation.createdAt.toISOString(),
    templateTitle: creation.template.title,
    contact: creation.user.email ?? creation.user.phone ?? "Contact indisponible",
    mediaUrl: creation.mediaUrl,
    fileSize: creation.fileSize,
  }));
  const templateRows: AdminTemplateRow[] = templates.map((template) => ({
    id: template.id,
    title: template.title,
    category: template.category,
    overlayUrl: template.overlayUrl,
    isActive: template.isActive,
    createdAt: template.createdAt.toISOString(),
    creationCount: template._count.creations,
  }));
  const messageRows: AdminMessageRow[] = messages.map((message) => ({
    id: message.id,
    name: message.name,
    email: message.email,
    phone: message.phone,
    subject: message.subject,
    message: message.message,
    status: message.status,
    createdAt: message.createdAt.toISOString(),
  }));
  const storageMb = (stats.storageUsed / (1024 * 1024)).toFixed(1);
  const storagePercent = stats.storageLimit
    ? Math.min((stats.storageUsed / stats.storageLimit) * 100, 100)
    : 0;

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="brand" href="/">
          <span className="brand-mark">✦</span>
          <span>DECOR<span className="brand-light">-ADD</span></span>
        </Link>
        <span className="admin-nav-label">CAMPAGNE</span>
        <a className="admin-nav-item active" href="#overview"><span>◫</span> Vue d’ensemble</a>
        <a className="admin-nav-item" href="#creations"><span>▧</span> Créations <b>{stats.creationCount}</b></a>
        <a className="admin-nav-item" href="#messages"><span>✉</span> Messages <b>{stats.newMessageCount}</b></a>
        <a className="admin-nav-item" href="#templates"><span>◇</span> Cadres <b>{stats.templateCount}</b></a>
        <a className="admin-nav-item" href="#participants"><span>◎</span> Participants <b>{stats.leadCount}</b></a>
        <a className="admin-nav-item" href="/api/admin/leads.csv"><span>↧</span> Export contacts</a>
        <div className="sidebar-bottom">
          <span className="sidebar-admin-avatar">A</span>
          <div><strong>Administrateur</strong><small>Accès sécurisé</small></div>
          <AdminLogoutButton />
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div className="admin-breadcrumb">CAMPAGNE <span>/</span> VUE D’ENSEMBLE</div>
          <Link className="admin-site-link" href="/">Voir le site <span>↗</span></Link>
        </header>
        <nav className="admin-mobile-nav" aria-label="Sections du dashboard">
          <a href="#overview">Vue d’ensemble</a>
          <a href="#messages">Messages <b>{stats.newMessageCount}</b></a>
          <a href="#creations">Créations</a>
          <a href="#templates">Cadres</a>
          <a href="#participants">Participants</a>
          <a href="/api/admin/leads.csv">Contacts CSV</a>
        </nav>
        <div className="admin-content" id="overview">
          <div className="admin-title-row">
            <div><p className="eyebrow"><span className="status-dot" /> CONSOLE ADMIN</p><h1>La campagne <span>en un regard.</span></h1><p>Suivez les créations, les messages, les contacts et les cadres de votre communauté.</p></div>
            <div className="admin-title-actions">
              <a className="button button-outline" href="/api/admin/messages.csv">Exporter les messages <span>↓</span></a>
              <a className="button button-outline" href="/api/admin/leads.csv">Exporter les contacts <span>↓</span></a>
            </div>
          </div>

          <div className="stats-grid">
            <article className="stat-card stat-card-primary"><span className="stat-label">CRÉATIONS</span><span className="stat-icon">▧</span><strong>{stats.creationCount.toLocaleString("fr-FR")}</strong><span className="stat-foot">Visuels générés</span></article>
            <article className="stat-card"><span className="stat-label">TÉLÉCHARGEMENTS</span><span className="stat-icon">↓</span><strong>{stats.downloadCount.toLocaleString("fr-FR")}</strong><span className="stat-foot">Exports enregistrés</span></article>
            <article className="stat-card"><span className="stat-label">PARTAGES</span><span className="stat-icon">↗</span><strong>{stats.shareCount.toLocaleString("fr-FR")}</strong><span className="stat-foot">Partages enregistrés</span></article>
            <article className="stat-card"><span className="stat-label">CONTACTS</span><span className="stat-icon">◎</span><strong>{stats.leadCount.toLocaleString("fr-FR")}</strong><span className="stat-foot">Participants inscrits</span><a className="stat-link" href="/api/admin/leads.csv">Télécharger CSV ↗</a></article>
            <article className="stat-card"><span className="stat-label">MESSAGES</span><span className="stat-icon">✉</span><strong>{stats.messageCount.toLocaleString("fr-FR")}</strong><span className="stat-foot">{stats.newMessageCount} nouveau(x) · {stats.resolvedMessageCount} résolu(s)</span><a className="stat-link" href="#messages">Ouvrir la boîte ↗</a></article>
            <article className="stat-card"><span className="stat-label">STOCKAGE</span><span className="stat-icon">◒</span><strong>{storageMb}<small> Mo</small></strong><span className="stat-foot">Utilisation cloud enregistrée</span><div className="storage-track"><i style={{ width: `${storagePercent}%` }} /></div></article>
          </div>

          <section className="admin-panel" id="messages">
            <div className="panel-heading">
              <div><p className="eyebrow">CONTACT & RÉCLAMATIONS</p><h2>Boîte de réception</h2></div>
              <span className="panel-count">{stats.newMessageCount} NOUVEAU(X) / {stats.messageCount} TOTAL</span>
            </div>
            <AdminMessages initialRows={messageRows} />
          </section>

          <section className="admin-panel" id="creations">
            <div className="panel-heading"><div><p className="eyebrow">MODÉRATION</p><h2>Créations récentes</h2></div><span className="panel-count">{stats.creationCount} TOTAL</span></div>
            <AdminCreationsTable rows={rows} />
          </section>

          <section className="admin-panel templates-panel" id="templates">
            <div className="panel-heading"><div><p className="eyebrow">STUDIO</p><h2>Cadres de la campagne</h2></div><span className="panel-count">{stats.templateCount} ENREGISTRÉ(S)</span></div>
            <AdminTemplatesManager initialRows={templateRows} />
          </section>

          <section className="admin-panel" id="participants">
            <div className="panel-heading">
              <div><p className="eyebrow">LEADS & CONSENTEMENTS</p><h2>Participants</h2></div>
              <span className="panel-count">{stats.leadCount} CONTACT(S)</span>
            </div>
            {participants.length ? (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr><th>PARTICIPANT</th><th>EMAIL</th><th>TÉLÉPHONE</th><th>CONSENTEMENT</th><th>INSCRIPTION</th><th>CRÉATIONS</th><th>STOCKAGE</th></tr>
                  </thead>
                  <tbody>
                    {participants.map((participant) => (
                      <tr key={participant.id}>
                        <td><span className="participant-mark">{(participant.email ?? participant.phone ?? "?").slice(0, 1).toUpperCase()}</span>{participant.email ?? participant.phone}</td>
                        <td>{participant.email ? <a href={`mailto:${participant.email}`}>{participant.email}</a> : "—"}</td>
                        <td>{participant.phone ? <a href={`tel:${participant.phone}`}>{participant.phone}</a> : "—"}</td>
                        <td>{participant.consentDate ? `Oui · ${participant.consentDate.toLocaleDateString("fr-FR")}` : "Non"}</td>
                        <td>{participant.createdAt.toLocaleDateString("fr-FR")}</td>
                        <td>{participant._count.creations}</td>
                        <td>{formatBytes(participant.storageUsed)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="admin-empty">Aucun participant pour le moment. Les contacts collectés lors des créations apparaîtront ici.</div>
            )}
          </section>

          <footer className="admin-footer">DECORADD CAMPAIGN CONSOLE <span>DONNÉES ACTUALISÉES À CHAQUE VISITE</span></footer>
        </div>
      </section>
    </main>
  );
}
