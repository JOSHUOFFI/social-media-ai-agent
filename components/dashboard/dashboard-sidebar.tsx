"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Activity,
  Bot,
  CalendarDays,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  CirclePlus,
  LayoutDashboard,
  MessageSquareText,
  Settings2,
  Share2,
  Sparkles,
} from "lucide-react";

const navigation = [
  { label: "Overview", icon: LayoutDashboard, color: "blue", href: "/dashboard", active: true },
  { label: "AI Agent", icon: Bot, color: "violet", href: "/dashboard#ai-agent" },
  { label: "Posts", icon: MessageSquareText, color: "coral", href: "/dashboard#posts" },
  { label: "Calendar", icon: CalendarDays, color: "amber", href: "/dashboard#calendar" },
  { label: "Analytics", icon: Activity, color: "mint", href: "/dashboard#analytics" },
  { label: "Accounts", icon: Share2, color: "pink", href: "/dashboard#accounts" },
  { label: "Settings", icon: Settings2, color: "slate", href: "/dashboard#settings" },
];

export function DashboardSidebar({ campaignName }: { campaignName: string }) {
  const [expanded, setExpanded] = useState(false);
  const [campaignMenuOpen, setCampaignMenuOpen] = useState(false);

  return (
    <aside className={`dash-sidebar${expanded ? " is-expanded" : ""}`}>
      <div className="dash-sidebar-top">
        <Link className="dash-brand" href="/dashboard" aria-label="Socially home">
          <span className="dash-brand-mark">s</span>
          <span className="dash-brand-name">socially</span>
        </Link>
        <button
          className="dash-collapse-button"
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
          title={expanded ? "Collapse sidebar" : "Expand sidebar"}
        >
          {expanded ? <ChevronsLeft size={17} /> : <ChevronsRight size={17} />}
        </button>
      </div>

      <div className="dash-campaign-area">
        <button
          className="dash-campaign-switcher"
          type="button"
          onClick={() => setCampaignMenuOpen((value) => !value)}
          aria-expanded={campaignMenuOpen}
          aria-label={`Current campaign: ${campaignName}`}
          title={campaignName}
        >
          <span className="dash-campaign-avatar">{campaignName.trim().charAt(0).toUpperCase() || "C"}</span>
          <span className="dash-campaign-copy"><small>CAMPAIGN</small><b>{campaignName}</b></span>
          <ChevronDown className="dash-campaign-chevron" size={15} />
        </button>
        {campaignMenuOpen && (
          <div className="dash-campaign-menu">
            <div className="dash-campaign-menu-current"><span className="dash-campaign-avatar">{campaignName.trim().charAt(0).toUpperCase() || "C"}</span><span><small>Current campaign</small><b>{campaignName}</b></span></div>
            <Link href="/create-campaign" className="dash-create-campaign" onClick={() => setCampaignMenuOpen(false)}>
              <CirclePlus size={16} /> Create a new campaign
            </Link>
          </div>
        )}
      </div>

      <span className="dash-nav-label">WORKSPACE</span>
      <nav className="dash-nav" aria-label="Main navigation">
        {navigation.map(({ label, icon: Icon, color, href, active }) => (
          <Link
            key={label}
            href={href}
            className={`dash-nav-item${active ? " is-active" : ""}`}
            aria-current={active ? "page" : undefined}
            title={label}
          >
            <span className={`dash-nav-icon icon-${color}`}><Icon size={18} strokeWidth={1.8} /></span>
            <span className="dash-nav-text">{label}</span>
            {active && <span className="dash-nav-active-dot" />}
          </Link>
        ))}
      </nav>

      <div className="dash-sidebar-bottom">
        <span className="dash-sidebar-spark"><Sparkles size={16} /></span>
        <span className="dash-sidebar-note"><b>Your workspace is ready</b><small>Your campaign and AI office are set up.</small></span>
      </div>
    </aside>
  );
}
