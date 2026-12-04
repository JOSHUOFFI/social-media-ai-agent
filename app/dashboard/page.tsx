import { redirect } from "next/navigation";
import Link from "next/link";
import { signOut } from "@/app/actions/auth";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { getCampaignForUser } from "@/lib/campaigns/data";
import Image from "next/image";

export default async function DashboardPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/sign-in?next=%2Fdashboard");
  const campaign = await getCampaignForUser(user.id);
  if (!campaign) redirect("/create-campaign");

  const name = user.profile?.name || user.email.split("@")[0];
  const initial = name.trim().charAt(0).toUpperCase() || "S";
  const createdLabel = new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(campaign.createdAt);

  return (
    <main className="dashboard-page">
      <aside className="workspace-sidebar">
        <Link className="brand-lockup" href="/dashboard"><span className="brand-mark" aria-hidden="true">s</span><span>socially</span></Link>
        <div className="workspace-switcher"><span className="workspace-switcher-icon">{initial}</span><span><small>WORKSPACE</small><b>{campaign.name}</b></span><span className="workspace-chevron">⌄</span></div>
        <span className="workspace-nav-label">MENU</span>
        <Link className="workspace-nav-item is-active" href="/dashboard"><span className="workspace-nav-icon">▦</span>Overview<span className="workspace-nav-indicator" /></Link>
        <div className="sidebar-bottom-card"><span className="sidebar-spark">✦</span><b>Your workspace is ready</b><p>Your campaign and AI office are set up. You’re all set to start creating.</p></div>
      </aside>

      <div className="workspace-main">
        <header className="workspace-topbar">
          <div className="workspace-breadcrumb"><span>Workspace</span><span>/</span><b>Overview</b></div>
          <div className="workspace-user"><span className="user-avatar">{initial}</span><span className="user-name">{name}</span><form action={signOut}><button className="sign-out-button" type="submit">Sign out</button></form></div>
        </header>

        <section className="workspace-content">
          <div className="workspace-title-row">
            <div><span className="workspace-eyebrow">YOUR CREATIVE HQ</span><h1>Welcome in, {name}.</h1><p>Here’s the latest from your social workspace.</p></div>
            <span className="campaign-status"><i />Campaign active</span>
          </div>

          <article className="workspace-hero">
            <Image className="workspace-hero-image" src={campaign.officeImage} alt={`${campaign.name} AI agent office`} fill priority sizes="(max-width: 900px) 100vw, 1200px" />
            <div className="workspace-hero-wash" />
            <div className="workspace-hero-content">
              <span className="hero-overline">CAMPAIGN OVERVIEW</span>
              <div className="hero-campaign-icon">{campaign.icon.startsWith("data:image/") ? <Image src={campaign.icon} alt="" width={38} height={38} unoptimized /> : campaign.icon}</div>
              <h2>{campaign.name}</h2>
              <p>Your campaign has a home. The next great idea starts here.</p>
            </div>
            <span className="hero-photo-credit">AI AGENT OFFICE</span>
          </article>

          <div className="workspace-detail-grid">
            <article className="workspace-detail-card campaign-details-card">
              <div className="detail-card-heading"><span className="detail-icon">✦</span><div><h3>Campaign details</h3><p>Your brand’s dedicated space</p></div></div>
              <div className="detail-row"><span>Campaign name</span><b>{campaign.name}</b></div>
              <div className="detail-row"><span>Created</span><b>{createdLabel}</b></div>
              <div className="detail-row"><span>Status</span><b className="detail-status"><i /> Active</b></div>
            </article>

            <article className="workspace-detail-card office-details-card">
              <div className="detail-card-heading"><span className="detail-icon office-detail-icon">⌂</span><div><h3>Your AI agent office</h3><p>A place for your ideas to come together</p></div></div>
              <div className="office-detail-photo"><Image src={campaign.officeImage} alt="Selected AI agent office" fill sizes="(max-width: 700px) 100vw, 420px" /></div>
              <div className="office-detail-caption"><span><b>Creative workspace</b><small>Your agents are ready when you are</small></span><span className="office-ready-pill"><i /> Ready</span></div>
            </article>
          </div>
        </section>
      </div>
    </main>
  );
}
