import Link from "next/link";
import { redirect } from "next/navigation";
import { hasAdminSession } from "@/app/lib/admin-auth";
import AdminLoginForm from "@/app/components/AdminLoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if (await hasAdminSession()) redirect("/admin");

  return (
    <main className="admin-login-page">
      <Link className="brand" href="/">
        <span className="brand-mark">d<span>+</span></span>
        <span>decor<span className="brand-light">add</span></span>
      </Link>
      <section className="admin-login-card">
        <span className="login-icon">⌘</span>
        <p className="eyebrow">ESPACE PRIVÉ</p>
        <h1>Console <span>campagne.</span></h1>
        <p className="login-description">Connectez-vous avec les identifiants administrateur configurés pour ce projet.</p>
        <AdminLoginForm />
        <Link className="login-back" href="/">← Retour au site</Link>
      </section>
      <span className="login-footer">DECORADD · ADMINISTRATION</span>
    </main>
  );
}
