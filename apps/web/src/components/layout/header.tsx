"use client";

/**
 * =========================================
 * Skripizee — Header Component
 * -----------------------------------------
 * Top header bar with search, notifications,
 * dark mode toggle, and user menu.
 * No Line Design Rule — shadow instead of border.
 * =========================================
 */

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Bell,
  Sun,
  Moon,
  ChevronDown,
  LogOut,
  Settings,
} from "lucide-react";
import { getInitials } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";
import { apiClient } from "@/lib/axios";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
}

interface HeaderProps {
  sidebarCollapsed: boolean;
}

export default function Header({ sidebarCollapsed }: HeaderProps) {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [darkMode, setDarkMode] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(true);

  const notifRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Load real notifications from the backend
  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const res = await apiClient.get("/users/notifications");
        setNotifications(res.data?.data ?? []);
      } catch (e) {
        console.warn("Gagal memuat notifikasi", e);
      } finally {
        setIsLoadingNotifications(false);
      }
    };

    loadNotifications();
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.setAttribute(
      "data-theme",
      darkMode ? "light" : "dark"
    );
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  // Use auth store user, fallback to placeholder if not loaded yet
  const displayName = user?.name || "Pengguna";
  const displayUniversity = user?.university || "Universitas";

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkRead = async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    try {
      await apiClient.put(`/users/notifications/${id}/read`);
    } catch {
      // best-effort; the UI already reflects the change
    }
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      await apiClient.put("/users/notifications/read-all");
    } catch {
      // best-effort
    }
  };

  return (
    <header
      style={{
        position: "fixed",
        top: 0,
        right: 0,
        left: sidebarCollapsed ? "72px" : "280px",
        height: "var(--header-height)",
        background: "rgba(255, 255, 255, 0.85)",
        boxShadow: "0 2px 12px rgba(0, 0, 0, 0.04)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 1.5rem",
        zIndex: 40,
        transition: "left var(--transition-slow)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
    >
      {/* Search */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "420px",
        }}
      >
        <Search
          size={18}
          style={{
            position: "absolute",
            left: "14px",
            top: "50%",
            transform: "translateY(-50%)",
            color: "var(--text-light)",
          }}
        />
        <input
          type="text"
          placeholder="Cari fitur, bab, atau referensi..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input"
          style={{
            paddingLeft: "42px",
            background: "var(--bg-soft)",
            borderRadius: "var(--radius-full)",
            height: "40px",
            fontSize: "0.8125rem",
          }}
        />
      </div>

      {/* Right actions */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        {/* Dark mode toggle */}
        <button
          onClick={toggleDarkMode}
          className="btn btn-ghost btn-icon"
          style={{ borderRadius: "var(--radius-full)" }}
          title={darkMode ? "Light Mode" : "Dark Mode"}
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notifications */}
        <div style={{ position: "relative" }} ref={notifRef}>
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowUserMenu(false);
            }}
            className="btn btn-ghost btn-icon"
            style={{ borderRadius: "var(--radius-full)", position: "relative" }}
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "4px",
                  right: "4px",
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  background: "var(--error)",
                }}
              />
            )}
          </button>

          {/* Notification dropdown */}
          {showNotifications && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 8px)",
                right: 0,
                width: "360px",
                background: "var(--bg-white)",
                borderRadius: "var(--radius-lg)",
                boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
                overflow: "hidden",
                animation: "fadeInUp 0.2s ease",
              }}
            >
              <div
                style={{
                  padding: "1rem 1.25rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <h4 style={{ fontSize: "0.9375rem", fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>
                  Notifikasi
                </h4>
                <span className="badge badge-primary">
                  {unreadCount} baru
                </span>
              </div>
              {isLoadingNotifications ? (
                <div style={{ padding: "1.25rem", textAlign: "center", color: "var(--text-muted)", fontSize: "0.8125rem" }}>
                  Memuat notifikasi...
                </div>
              ) : notifications.length === 0 ? (
                <div style={{ padding: "1.25rem", textAlign: "center", color: "var(--text-muted)", fontSize: "0.8125rem" }}>
                  Belum ada notifikasi
                </div>
              ) : (
                notifications.map((notif) => (
                  <div
                    key={notif.id}
                    onClick={() => handleMarkRead(notif.id)}
                    style={{
                      padding: "0.875rem 1.25rem",
                      background: notif.read ? "transparent" : "var(--primary-light)",
                      cursor: "pointer",
                      transition: "background var(--transition-fast)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "var(--bg-soft)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = notif.read
                        ? "transparent"
                        : "var(--primary-light)";
                    }}
                  >
                    <p
                      style={{
                        fontSize: "0.8125rem",
                        fontWeight: notif.read ? 400 : 500,
                        color: "var(--text-dark)",
                      }}
                    >
                      {notif.title}
                    </p>
                    <p
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--text-muted)",
                        marginTop: "2px",
                      }}
                    >
                      {notif.message}
                    </p>
                  </div>
                ))
              )}
              <div style={{ padding: "0.75rem 1.25rem", textAlign: "center" }}>
                <button
                  onClick={handleMarkAllRead}
                  disabled={unreadCount === 0}
                  style={{
                    fontSize: "0.8125rem",
                    color: "var(--primary)",
                    fontWeight: 500,
                    background: "transparent",
                    border: "none",
                    cursor: unreadCount === 0 ? "default" : "pointer",
                    opacity: unreadCount === 0 ? 0.5 : 1,
                  }}
                >
                  Tandai semua sudah dibaca
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User menu */}
        <div style={{ position: "relative" }} ref={userMenuRef}>
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowNotifications(false);
            }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.625rem",
              padding: "0.375rem 0.75rem 0.375rem 0.375rem",
              borderRadius: "var(--radius-full)",
              background: "var(--bg-soft)",
              border: "none",
              cursor: "pointer",
              transition: "all var(--transition-fast)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "var(--bg-muted)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "var(--bg-soft)";
            }}
          >
            <div
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                background: "linear-gradient(135deg, #2563EB, #1E40AF)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontSize: "0.75rem",
                fontWeight: 600,
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              {getInitials(displayName)}
            </div>
            <div style={{ textAlign: "left" }}>
              <p
                style={{
                  fontSize: "0.8125rem",
                  fontWeight: 500,
                  color: "var(--text-dark)",
                  lineHeight: 1.2,
                }}
              >
                {displayName}
              </p>
              <p
                style={{
                  fontSize: "0.6875rem",
                  color: "var(--text-light)",
                  lineHeight: 1.2,
                }}
              >
                {displayUniversity}
              </p>
            </div>
            <ChevronDown size={14} style={{ color: "var(--text-light)" }} />
          </button>

          {/* User dropdown */}
          {showUserMenu && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 8px)",
                right: 0,
                width: "200px",
                background: "var(--bg-white)",
                borderRadius: "var(--radius-lg)",
                boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
                overflow: "hidden",
                animation: "fadeInUp 0.2s ease",
              }}
            >
              <a
                href="/settings"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.75rem 1rem",
                  fontSize: "0.8125rem",
                  color: "var(--text-dark)",
                  textDecoration: "none",
                  transition: "background var(--transition-fast)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "var(--bg-soft)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                }}
              >
                <Settings size={16} />
                Pengaturan
              </a>
              <button
                onClick={handleLogout}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.75rem 1rem",
                  fontSize: "0.8125rem",
                  color: "var(--error)",
                  textDecoration: "none",
                  transition: "background var(--transition-fast)",
                  width: "100%",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "var(--error-light)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                }}
              >
                <LogOut size={16} />
                Keluar
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
