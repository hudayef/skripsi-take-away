"use client";

/**
 * =========================================
 * Skripizee — Sidebar Component
 * -----------------------------------------
 * Collapsible sidebar navigation with icons,
 * active state tracking, floating style,
 * and No Line Design Rule compliance.
 * =========================================
 */

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Lightbulb,
  FileText,
  BookOpen,
  Library,
  Quote,
  Search,
  ClipboardList,
  BarChart3,
  GraduationCap,
  Presentation,
  MonitorPlay,
  Shield,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";

const ICON_MAP: Record<string, React.ComponentType<{ size?: number }>> = {
  LayoutDashboard,
  Lightbulb,
  FileText,
  BookOpen,
  Library,
  Quote,
  Search,
  ClipboardList,
  BarChart3,
  GraduationCap,
  Presentation,
  MonitorPlay,
  Shield,
};

const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
  { label: "Generator Judul", href: "/judul", icon: "Lightbulb" },
  { label: "Proposal", href: "/proposal", icon: "FileText" },
  { label: "Skripsi", href: "/skripsi", icon: "BookOpen" },
  { label: "Literature Review", href: "/literature", icon: "Library" },
  { label: "Sitasi", href: "/citation", icon: "Quote" },
  { label: "Research Gap", href: "/research-gap", icon: "Search" },
  { label: "Kuesioner", href: "/questionnaire", icon: "ClipboardList" },
  { label: "Analisis Data", href: "/analysis", icon: "BarChart3" },
  { label: "AI Dosen", href: "/dosen-ai", icon: "GraduationCap" },
  { label: "Sidang", href: "/sidang", icon: "Presentation" },
  { label: "Presentasi", href: "/presentasi", icon: "MonitorPlay" },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const navItems =
    user?.role === "ADMIN"
      ? [...NAV_ITEMS, { label: "Admin", href: "/admin", icon: "Shield" }]
      : NAV_ITEMS;

  return (
    <aside
      className={cn(
        "sidebar-container",
        collapsed && "sidebar-collapsed"
      )}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        bottom: 0,
        width: collapsed ? "72px" : "280px",
        background: "linear-gradient(180deg, #1E3A5F 0%, #1E40AF 100%)",
        color: "white",
        display: "flex",
        flexDirection: "column",
        transition: "width var(--transition-slow)",
        zIndex: 50,
        overflowX: "hidden",
      }}
    >
      {/* Logo */}
      <div
        style={{
          padding: collapsed ? "1.5rem 0.75rem" : "1.5rem",
          display: "flex",
          alignItems: "center",
          gap: "0.75rem",
          minHeight: "var(--header-height)",
        }}
      >
        <div
          style={{
            width: "36px",
            height: "36px",
            borderRadius: "var(--radius-md)",
            background: "linear-gradient(135deg, #2563EB 0%, #60A5FA 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Sparkles size={20} />
        </div>
        {!collapsed && (
          <div style={{ overflow: "hidden", whiteSpace: "nowrap" }}>
            <h1
              style={{
                fontSize: "1.25rem",
                fontWeight: 700,
                fontFamily: "'DM Sans', sans-serif",
                letterSpacing: "-0.02em",
              }}
            >
              Skripizee
            </h1>
            <p
              style={{
                fontSize: "0.6875rem",
                opacity: 0.6,
                marginTop: "-2px",
              }}
            >
              AI Thesis Platform
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav
        style={{
          flex: 1,
          padding: "0.5rem 0.75rem",
          paddingTop: "1rem",
          overflowY: "auto",
          overflowX: "hidden",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          {navItems.map((item) => {
            const Icon = ICON_MAP[item.icon] || LayoutDashboard;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  padding: collapsed ? "0.625rem" : "0.625rem 0.875rem",
                  borderRadius: "var(--radius-md)",
                  color: isActive ? "white" : "rgba(255,255,255,0.7)",
                  background: isActive
                    ? "rgba(37, 99, 235, 0.3)"
                    : "transparent",
                  textDecoration: "none",
                  fontSize: "0.875rem",
                  fontWeight: isActive ? 500 : 400,
                  transition: "all var(--transition-fast)",
                  justifyContent: collapsed ? "center" : "flex-start",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = "rgba(255,255,255,0.08)";
                    e.currentTarget.style.color = "white";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = "rgba(255,255,255,0.7)";
                  }
                }}
              >
                <Icon size={20} />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Bottom section — separated by space, not border */}
      <div
        style={{
          padding: "0.75rem",
          paddingTop: "1rem",
        }}
      >
        <Link
          href="/settings"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            padding: collapsed ? "0.625rem" : "0.625rem 0.875rem",
            borderRadius: "var(--radius-md)",
            color: "rgba(255,255,255,0.7)",
            textDecoration: "none",
            fontSize: "0.875rem",
            transition: "all var(--transition-fast)",
            justifyContent: collapsed ? "center" : "flex-start",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(255,255,255,0.08)";
            e.currentTarget.style.color = "white";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "rgba(255,255,255,0.7)";
          }}
        >
          <Settings size={20} />
          {!collapsed && <span>Pengaturan</span>}
        </Link>

        {/* Collapse toggle */}
        <button
          onClick={onToggle}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            padding: collapsed ? "0.625rem" : "0.625rem 0.875rem",
            borderRadius: "var(--radius-md)",
            color: "rgba(255,255,255,0.5)",
            background: "transparent",
            border: "none",
            cursor: "pointer",
            fontSize: "0.8125rem",
            width: "100%",
            transition: "all var(--transition-fast)",
            justifyContent: collapsed ? "center" : "flex-start",
            marginTop: "2px",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(255,255,255,0.08)";
            e.currentTarget.style.color = "white";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "rgba(255,255,255,0.5)";
          }}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          {!collapsed && <span>Ciutkan</span>}
        </button>
      </div>
    </aside>
  );
}
