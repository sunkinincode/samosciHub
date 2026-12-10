"use client";

import React, { useState } from "react";
import { Eye, EyeOff, KeyRound, Loader2, ShieldCheck } from "lucide-react";

interface SecurityTabProps {
  onNotify: (type: "success" | "error", text: string) => void;
}

export function SecurityTab({ onNotify }: SecurityTabProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.trim().length < 6) {
      onNotify("error", "รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร");
      return;
    }
    if (newPassword !== confirmPassword) {
      onNotify("error", "รหัสผ่านใหม่และการยืนยันรหัสผ่านไม่ตรงกัน");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/auth", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword: newPassword.trim(),
        }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        onNotify("error", data.error || "เปลี่ยนรหัสผ่านไม่สำเร็จ");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowPasswords(false);
      onNotify("success", data.message || "เปลี่ยนรหัสผ่านแอดมินเรียบร้อยแล้ว");
    } catch {
      onNotify("error", "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl border border-[#080B11]/[0.12] border-t-4 border-t-[#FFE600] bg-white p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#FFE600] text-[#080B11]">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#080B11]">
              เปลี่ยนรหัสผ่านแอดมิน
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#475569]">
              ใช้สำหรับส่งต่อสิทธิ์การดูแลระบบหลังบ้านให้คณะกรรมการสโมสรรุ่นถัดไป
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowPasswords((prev) => !prev)}
          className="inline-flex items-center gap-1.5 border border-[#080B11]/15 bg-[#F4F4F0]/60 px-3 py-1.5 font-mono text-xs font-medium text-[#080B11] hover:border-[#080B11] hover:bg-[#F4F4F0] transition-colors"
        >
          {showPasswords ? (
            <>
              <EyeOff className="h-3.5 w-3.5" />
              <span>ซ่อนรหัสผ่าน</span>
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" />
              <span>แสดงรหัสผ่าน</span>
            </>
          )}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="sec-current-password"
            className="block font-display text-xs font-semibold text-[#080B11] mb-1.5"
          >
            รหัสผ่านปัจจุบัน
          </label>
          <input
            id="sec-current-password"
            type={showPasswords ? "text" : "password"}
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full border border-[#080B11]/20 bg-[#F4F4F0]/60 px-4 py-2.5 text-sm text-[#080B11] focus:border-[#080B11] focus:bg-white focus:outline-none transition-colors"
          />
        </div>

        <div>
          <label
            htmlFor="sec-new-password"
            className="block font-display text-xs font-semibold text-[#080B11] mb-1.5"
          >
            รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)
          </label>
          <input
            id="sec-new-password"
            type={showPasswords ? "text" : "password"}
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full border border-[#080B11]/20 bg-[#F4F4F0]/60 px-4 py-2.5 text-sm text-[#080B11] focus:border-[#080B11] focus:bg-white focus:outline-none transition-colors"
          />
        </div>

        <div>
          <label
            htmlFor="sec-confirm-password"
            className="block font-display text-xs font-semibold text-[#080B11] mb-1.5"
          >
            ยืนยันรหัสผ่านใหม่
          </label>
          <input
            id="sec-confirm-password"
            type={showPasswords ? "text" : "password"}
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full border border-[#080B11]/20 bg-[#F4F4F0]/60 px-4 py-2.5 text-sm text-[#080B11] focus:border-[#080B11] focus:bg-white focus:outline-none transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#080B11] px-5 py-2.5 font-display text-sm font-semibold text-[#FFE600] hover:bg-[#FFE600] hover:text-[#080B11] disabled:opacity-50 transition-colors"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ShieldCheck className="h-4 w-4" />
          )}
          <span>{saving ? "กำลังบันทึก..." : "บันทึกรหัสผ่านใหม่"}</span>
        </button>
      </form>
    </div>
  );
}
