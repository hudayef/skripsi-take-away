"use client";

/**
 * =========================================
 * Skripizee — Dashboard Layout
 * -----------------------------------------
 * Layout wrapper for authenticated pages
 * with sidebar and header navigation.
 * =========================================
 */

import { useState } from "react";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="dashboard-layout">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <Header sidebarCollapsed={sidebarCollapsed} />
      <main
        className={`dashboard-main ${sidebarCollapsed ? "collapsed" : ""}`}
      >
        <div className="dashboard-content">{children}</div>
      </main>
    </div>
  );
}
