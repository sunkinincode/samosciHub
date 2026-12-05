"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Settings,
  Users,
  XCircle,
} from "lucide-react";
import { MembersTab } from "@/components/admin/MembersTab";
import { SecurityTab } from "@/components/admin/SecurityTab";
import { ServicesTab } from "@/components/admin/ServicesTab";
import { SiteConfigTab } from "@/components/admin/SiteConfigTab";
import { PublicHubData } from "@/types/hub";

type AdminTab = "services" | "members" | "config" | "security";

function AdminConsoleInner() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as AdminTab) || "services";

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>(
    ["services", "members", "config", "security"].includes(initialTab)
      ? initialTab
      : "services"
  );
  const [hubData, setHubData] = useState<PublicHubData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((type: "success" | "error", text: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ type, text });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const loadHubData = useCallback(async () => {
    setLoadError(null);
    try {
      const res = await fetch("/api/hub", { cache: "no-store" });
      if (!res.ok) {
        setLoadError("โหลดข้อมูลเว็บไซต์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
        notify("error", "โหลดข้อมูลเว็บไซต์ไม่สำเร็จ");
        return;
      }
      const data = (await res.json()) as PublicHubData;
      setHubData(data);
    } catch {
      setLoadError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่อโหลดข้อมูลได้");
      notify("error", "โหลดข้อมูลเว็บไซต์ไม่สำเร็จ");
    }
  }, [notify]);

  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch("/api/auth", { cache: "no-store" });
        const data = (await res.json()) as { authenticated?: boolean };
        if (data.authenticated) {
          setAuthenticated(true);
          await loadHubData();
        }
      } finally {
        setCheckingAuth(false);
      }
    };
    void check();
  }, [loadHubData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        error?: string;
      };
      if (!res.ok || !data.authenticated) {
        setLoginError(data.error || "รหัสผ่านไม่ถูกต้อง");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      setShowPassword(false);
      await loadHubData();
    } catch {
      setLoginError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout" }),
      });
      if (!res.ok) {
        notify("error", "ออกจากระบบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
        return;
      }
      setAuthenticated(false);
      setHubData(null);
      setLoadError(null);
    } catch {
      notify("error", "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#080B11] flex items-center justify-center">
        <div className="flex items-center gap-3 text-[#FFE600]">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span className="font-mono text-sm">กำลังตรวจสอบสิทธิ์ระบบหลังบ้าน...</span>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#080B11] bg-architectural-grid-dark flex items-center justify-center p-4">
        <div className="w-full max-w-md border border-white/15 border-t-2 border-t-[#FFE600] bg-[#0D131F] p-7 sm:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.75)] space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <img
              src="/assets/logo-text-white.svg"
              alt="SAMO SCI PSU"
              className="h-9 w-auto object-contain"
            />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-[#FFE600]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>กลับหน้าหลัก</span>
            </Link>
          </div>

          <div>
            <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2.5">
              <Lock className="h-5 w-5 text-[#FFE600]" />
              <span>เข้าสู่ระบบหลังบ้านสโมสร</span>
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              จัดการเว็บไซต์บริการ รายชื่อกรรมการ และช่องทางติดต่อ
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                รหัสผ่านผู้ดูแลระบบ
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="กรอกรหัสผ่านแอดมิน..."
                  className="w-full border border-white/20 bg-[#080B11] pl-4 pr-11 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#FFE600] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center text-slate-400 hover:text-[#FFE600] transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {loginError && (
              <p className="border border-rose-400/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#FFE600] px-5 py-3 text-sm font-bold text-[#080B11] hover:bg-white disabled:opacity-50 transition-colors"
            >
              {loggingIn && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{loggingIn ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบหลังบ้าน"}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const activeServicesCount =
    hubData?.services.filter((s) => s.status === "active").length ?? 0;
  const committeeCount =
    hubData?.members.filter((m) => m.group !== "subcommittee").length ?? 0;
  const subcommitteeCount =
    hubData?.members.filter((m) => m.group === "subcommittee").length ?? 0;

  return (
    <div className="min-h-screen bg-[#080B11] bg-architectural-grid-dark text-slate-50 flex flex-col">
      {/* Admin Topbar */}
      <header className="sticky top-0 z-40 border-b border-white/15 bg-[#080B11]/[0.97] backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <LayoutDashboard className="h-5 w-5 shrink-0 text-[#FFE600]" />
            <h1 className="font-display font-bold text-white text-sm sm:text-base truncate">
              SAMO SCI PSU · ระบบจัดการหลังบ้าน
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/"
              className="inline-flex min-h-[40px] items-center gap-1.5 border border-white/20 bg-[#0D131F] px-3 sm:px-3.5 py-2 font-mono text-xs font-medium text-slate-200 hover:border-[#FFE600] hover:text-[#FFE600] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">ดูหน้าเว็บไซต์จริง</span>
              <span className="sm:hidden">หน้าเว็บ</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[40px] items-center gap-1.5 border border-rose-400/35 bg-rose-500/10 px-3 sm:px-3.5 py-2 font-mono text-xs font-medium text-rose-200 hover:bg-rose-500/20 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">ออกจากระบบ</span>
              <span className="sm:hidden">ออก</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-4 z-50 max-w-sm"
        >
          <div
            className={`flex items-center gap-2.5 border px-4 py-3 text-sm shadow-2xl backdrop-blur-md ${
              toast.type === "success"
                ? "border-emerald-400/50 bg-[#0A1F1C]/95 text-emerald-200"
                : "border-rose-400/50 bg-[#240B14]/95 text-rose-200"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
            )}
            <span>{toast.text}</span>
          </div>
        </div>
      )}

      {/* Main Container */}
      <main className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex-1 space-y-6 sm:space-y-8">
        {/* Overview KPI Telemetry Strip */}
        {hubData && (
          <section
            aria-label="ภาพรวมข้อมูลระบบ"
            className="grid grid-cols-2 lg:grid-cols-4 border border-white/15 bg-[#0D131F] divide-x divide-y lg:divide-y-0 divide-white/15"
          >
            <div className="p-4 sm:p-5">
              <p className="font-display text-xs text-slate-400">
                บริการที่เปิดใช้งาน
              </p>
              <p className="mt-1.5 font-mono text-xl sm:text-2xl font-bold text-[#FFE600] tabular-nums">
                {activeServicesCount} / {hubData.services.length}
              </p>
            </div>
            <div className="p-4 sm:p-5">
              <p className="font-display text-xs text-slate-400">
                กรรมการสโมสรฯ
              </p>
              <p className="mt-1.5 font-mono text-xl sm:text-2xl font-bold text-white tabular-nums">
                {committeeCount}
              </p>
            </div>
            <div className="p-4 sm:p-5">
              <p className="font-display text-xs text-slate-400">
                อนุกรรมการ
              </p>
              <p className="mt-1.5 font-mono text-xl sm:text-2xl font-bold text-white tabular-nums">
                {subcommitteeCount}
              </p>
            </div>
            <div className="p-4 sm:p-5">
              <p className="font-display text-xs text-slate-400">
                รุ่น LINE ที่ตั้งค่า
              </p>
              <p className="mt-1.5 font-mono text-xl sm:text-2xl font-bold text-white tabular-nums">
                {hubData.siteConfig.lineBatches.length}
              </p>
            </div>
          </section>
        )}

        {/* Architectural Underline Tab Bar */}
        <div
          role="tablist"
          aria-label="หมวดหมู่การจัดการระบบหลังบ้าน"
          className="flex items-center gap-6 overflow-x-auto no-scrollbar border-b border-white/15"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "services"}
            onClick={() => setActiveTab("services")}
            className={`relative shrink-0 inline-flex items-center gap-2 pb-3 pt-1 font-display text-sm whitespace-nowrap transition-colors ${
              activeTab === "services"
                ? "font-semibold text-white"
                : "font-medium text-slate-400 hover:text-slate-200"
            }`}
          >
            <Globe className="h-4 w-4" />
            <span>เว็บไซต์บริการ</span>
            <span
              className={`font-mono text-xs tabular-nums ${
                activeTab === "services" ? "text-[#FFE600]" : "text-slate-500"
              }`}
            >
              {hubData?.services.length ?? 0}
            </span>
            {activeTab === "services" && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] bg-[#FFE600]"
              />
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "members"}
            onClick={() => setActiveTab("members")}
            className={`relative shrink-0 inline-flex items-center gap-2 pb-3 pt-1 font-display text-sm whitespace-nowrap transition-colors ${
              activeTab === "members"
                ? "font-semibold text-white"
                : "font-medium text-slate-400 hover:text-slate-200"
            }`}
          >
            <Users className="h-4 w-4" />
            <span>ทำเนียบสโมสรฯ</span>
            <span
              className={`font-mono text-xs tabular-nums ${
                activeTab === "members" ? "text-[#FFE600]" : "text-slate-500"
              }`}
            >
              {hubData?.members.length ?? 0}
            </span>
            {activeTab === "members" && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] bg-[#FFE600]"
              />
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "config"}
            onClick={() => setActiveTab("config")}
            className={`relative shrink-0 inline-flex items-center gap-2 pb-3 pt-1 font-display text-sm whitespace-nowrap transition-colors ${
              activeTab === "config"
                ? "font-semibold text-white"
                : "font-medium text-slate-400 hover:text-slate-200"
            }`}
          >
            <Settings className="h-4 w-4" />
            <span>เนื้อหา &amp; ช่องทางติดต่อ</span>
            {activeTab === "config" && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] bg-[#FFE600]"
              />
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "security"}
            onClick={() => setActiveTab("security")}
            className={`relative shrink-0 inline-flex items-center gap-2 pb-3 pt-1 font-display text-sm whitespace-nowrap transition-colors ${
              activeTab === "security"
                ? "font-semibold text-white"
                : "font-medium text-slate-400 hover:text-slate-200"
            }`}
          >
            <KeyRound className="h-4 w-4" />
            <span>รหัสผ่านแอดมิน</span>
            {activeTab === "security" && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] bg-[#FFE600]"
              />
            )}
          </button>
        </div>

        {/* Active Tab Content */}
        {!hubData ? (
          loadError ? (
            <div className="border border-rose-400/35 bg-[#0D131F] p-8 text-center space-y-4">
              <p className="text-sm text-rose-200">{loadError}</p>
              <button
                type="button"
                onClick={() => void loadHubData()}
                className="inline-flex items-center gap-2 bg-[#FFE600] px-5 py-2.5 text-xs font-bold text-[#080B11] hover:bg-white transition-colors"
              >
                <span>ลองโหลดใหม่</span>
              </button>
            </div>
          ) : (
            <div className="py-16 flex items-center justify-center text-[#FFE600] gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span className="font-mono text-sm">กำลังโหลดข้อมูล...</span>
            </div>
          )
        ) : (
          <>
            {activeTab === "services" && (
              <ServicesTab
                services={hubData.services}
                onUpdated={(services) =>
                  setHubData((prev) => (prev ? { ...prev, services } : prev))
                }
                onNotify={notify}
              />
            )}

            {activeTab === "members" && (
              <MembersTab
                members={hubData.members}
                onUpdated={(members) =>
                  setHubData((prev) => (prev ? { ...prev, members } : prev))
                }
                onNotify={notify}
              />
            )}

            {activeTab === "config" && (
              <SiteConfigTab
                config={hubData.siteConfig}
                onUpdated={(siteConfig) =>
                  setHubData((prev) => (prev ? { ...prev, siteConfig } : prev))
                }
                onNotify={notify}
              />
            )}

            {activeTab === "security" && <SecurityTab onNotify={notify} />}
          </>
        )}
      </main>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#080B11] flex items-center justify-center text-[#FFE600]">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      }
    >
      <AdminConsoleInner />
    </Suspense>
  );
}
