"use client";

import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { ImageField } from "@/components/admin/ImageField";
import { Member, MemberGroup } from "@/types/hub";

interface MembersTabProps {
  members: Member[];
  onUpdated: (members: Member[]) => void;
  onNotify: (type: "success" | "error", text: string) => void;
}

const EMPTY_MEMBER: Omit<Member, "id" | "order"> = {
  name: "",
  nickname: "",
  role: "",
  group: "committee",
  department: "ฝ่ายบริหาร",
  yearAndMajor: "",
  bio: "",
  quote: "",
  imageUrl: "/assets/members/member-1.svg",
  contacts: {
    instagram: "",
    facebook: "",
    line: "",
    email: "",
  },
};

const DEPARTMENT_SUGGESTIONS = [
  "ฝ่ายบริหาร",
  "ฝ่ายวิชาการ",
  "ฝ่ายกิจกรรมและสวัสดิการ",
  "ฝ่ายประชาสัมพันธ์และโสตฯ",
  "ฝ่ายพัสดุและสถานที่",
];

export function MembersTab({
  members,
  onUpdated,
  onNotify,
}: MembersTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_MEMBER);
  const [listFilter, setListFilter] = useState<"all" | MemberGroup>("all");
  const [saving, setSaving] = useState(false);

  const committeeCount = members.filter(
    (m) => m.group !== "subcommittee"
  ).length;
  const subcommitteeCount = members.filter(
    (m) => m.group === "subcommittee"
  ).length;
  const visibleMembers =
    listFilter === "all"
      ? members
      : members.filter((m) =>
          listFilter === "subcommittee"
            ? m.group === "subcommittee"
            : m.group !== "subcommittee"
        );

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_MEMBER);
  };

  const startEdit = (mem: Member) => {
    setEditingId(mem.id);
    setForm({
      name: mem.name,
      nickname: mem.nickname,
      role: mem.role,
      group: mem.group === "subcommittee" ? "subcommittee" : "committee",
      department: mem.department,
      yearAndMajor: mem.yearAndMajor,
      bio: mem.bio,
      quote: mem.quote,
      imageUrl: mem.imageUrl,
      contacts: {
        instagram: mem.contacts?.instagram || "",
        facebook: mem.contacts?.facebook || "",
        line: mem.contacts?.line || "",
        email: mem.contacts?.email || "",
      },
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.role.trim()) {
      onNotify("error", "กรุณากรอกชื่อ-นามสกุล และตำแหน่ง");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/members", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingId ? { id: editingId, ...form } : form),
      });
      const data = (await res.json()) as { members?: Member[]; error?: string };
      if (!res.ok || !data.members) {
        onNotify("error", data.error || "บันทึกข้อมูลกรรมการไม่สำเร็จ");
        return;
      }
      onUpdated(data.members);
      onNotify(
        "success",
        editingId ? "อัปเดตข้อมูลกรรมการแล้ว" : "เพิ่มรายชื่อกรรมการใหม่แล้ว"
      );
      resetForm();
    } catch {
      onNotify("error", "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`ต้องการลบ "${name}" ออกจากรายชื่อคณะกรรมการใช่หรือไม่?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/members?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { members?: Member[]; error?: string };
      if (!res.ok || !data.members) {
        onNotify("error", data.error || "ลบข้อมูลไม่สำเร็จ");
        return;
      }
      if (editingId === id) resetForm();
      onUpdated(data.members);
      onNotify("success", "ลบข้อมูลกรรมการเรียบร้อยแล้ว");
    } catch {
      onNotify("error", "เกิดข้อผิดพลาดในการลบข้อมูล");
    }
  };

  const handleMove = async (visibleIdx: number, direction: -1 | 1) => {
    const targetVisibleIdx = visibleIdx + direction;
    if (targetVisibleIdx < 0 || targetVisibleIdx >= visibleMembers.length) return;

    const currentMember = visibleMembers[visibleIdx];
    const swapMember = visibleMembers[targetVisibleIdx];
    const currentFullIdx = members.findIndex((m) => m.id === currentMember.id);
    const swapFullIdx = members.findIndex((m) => m.id === swapMember.id);
    if (currentFullIdx === -1 || swapFullIdx === -1) return;

    const previousMembers = members;
    const reordered = [...members];
    const temp = reordered[currentFullIdx];
    reordered[currentFullIdx] = reordered[swapFullIdx];
    reordered[swapFullIdx] = temp;
    const normalized = reordered.map((m, idx) => ({ ...m, order: idx + 1 }));

    onUpdated(normalized);
    try {
      const res = await fetch("/api/members", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ members: normalized }),
      });
      const data = (await res.json()) as { members?: Member[] };
      if (res.ok && data.members) {
        onUpdated(data.members);
        onNotify("success", "อัปเดตลำดับคณะกรรมการแล้ว");
      } else {
        onUpdated(previousMembers);
        onNotify("error", "จัดเรียงลำดับไม่สำเร็จ");
      }
    } catch {
      onUpdated(previousMembers);
      onNotify("error", "จัดเรียงลำดับไม่สำเร็จ");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Form Column */}
      <div className="lg:col-span-5 border border-white/15 bg-[#0D131F] p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-white/15 pb-3">
          <h2 className="text-lg font-bold text-white">
            {editingId ? "แก้ไขข้อมูลสมาชิก" : "เพิ่มรายชื่อในทำเนียบสโมสร"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 border border-white/20 px-2.5 py-1 text-xs text-slate-300 hover:border-[#FFE600] hover:text-[#FFE600]"
            >
              <X className="h-3.5 w-3.5" />
              <span>ยกเลิกแก้ไข</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                ชื่อ - นามสกุล *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="เช่น ธนกฤต ศรีสุวรรณ"
                className="w-full border border-white/20 bg-[#080B11] px-3.5 py-2.5 text-sm text-white focus:border-[#FFE600] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                ชื่อเล่น
              </label>
              <input
                type="text"
                value={form.nickname}
                onChange={(e) => setForm({ ...form, nickname: e.target.value })}
                placeholder="เช่น ภูมิ"
                className="w-full border border-white/20 bg-[#080B11] px-3.5 py-2.5 text-sm text-white focus:border-[#FFE600] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              กลุ่มในทำเนียบสโมสร *
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setForm({ ...form, group: "committee" })}
                className={`border px-3 py-2 text-xs font-bold transition-colors ${
                  form.group === "committee"
                    ? "border-[#FFE600] bg-[#FFE600] text-[#080B11]"
                    : "border-white/20 bg-[#080B11] text-slate-300 hover:border-white/50"
                }`}
              >
                กรรมการสโมสรฯ
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, group: "subcommittee" })}
                className={`border px-3 py-2 text-xs font-bold transition-colors ${
                  form.group === "subcommittee"
                    ? "border-[#FFE600] bg-[#FFE600] text-[#080B11]"
                    : "border-white/20 bg-[#080B11] text-slate-300 hover:border-white/50"
                }`}
              >
                อนุกรรมการ
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                ตำแหน่ง *
              </label>
              <input
                type="text"
                required
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                placeholder="เช่น นายกสโมสรนักศึกษา"
                className="w-full border border-white/20 bg-[#080B11] px-3.5 py-2.5 text-sm text-white focus:border-[#FFE600] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                ฝ่าย (Department)
              </label>
              <input
                type="text"
                list="member-departments"
                value={form.department}
                onChange={(e) =>
                  setForm({ ...form, department: e.target.value })
                }
                className="w-full border border-white/20 bg-[#080B11] px-3.5 py-2.5 text-sm text-white focus:border-[#FFE600] focus:outline-none"
              />
              <datalist id="member-departments">
                {DEPARTMENT_SUGGESTIONS.map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              ชั้นปีและสาขาวิชา
            </label>
            <input
              type="text"
              value={form.yearAndMajor}
              onChange={(e) =>
                setForm({ ...form, yearAndMajor: e.target.value })
              }
              placeholder="เช่น ชั้นปีที่ 3 · วิทยาการคอมพิวเตอร์"
              className="w-full border border-white/20 bg-[#080B11] px-3.5 py-2.5 text-sm text-white focus:border-[#FFE600] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              รายละเอียดหน้าที่ความรับผิดชอบ
            </label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full border border-white/20 bg-[#080B11] px-3.5 py-2.5 text-sm text-white focus:border-[#FFE600] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              คติประจำใจ (ไม่บังคับ)
            </label>
            <input
              type="text"
              value={form.quote}
              onChange={(e) => setForm({ ...form, quote: e.target.value })}
              className="w-full border border-white/20 bg-[#080B11] px-3.5 py-2.5 text-sm text-white focus:border-[#FFE600] focus:outline-none"
            />
          </div>

          <ImageField
            label="รูปภาพประจำตัว (แสดงในหน้าเว็บและป๊อปอัป)"
            value={form.imageUrl}
            onChange={(url) => setForm({ ...form, imageUrl: url })}
            aspectClass="aspect-[4/5]"
          />

          <div className="pt-3 border-t border-white/15 space-y-3">
            <p className="font-mono text-xs font-semibold text-[#FFE600]">
              ช่องทางติดต่อส่วนตัว (แสดงเมื่อกดที่รูปภาพ)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={form.contacts.line || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    contacts: { ...form.contacts, line: e.target.value },
                  })
                }
                placeholder="LINE ID"
                className="w-full border border-white/20 bg-[#080B11] px-3.5 py-2 text-xs text-white focus:border-[#FFE600] focus:outline-none"
              />
              <input
                type="text"
                value={form.contacts.instagram || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    contacts: { ...form.contacts, instagram: e.target.value },
                  })
                }
                placeholder="Instagram (เช่น @name หรือ URL)"
                className="w-full border border-white/20 bg-[#080B11] px-3.5 py-2 text-xs text-white focus:border-[#FFE600] focus:outline-none"
              />
              <input
                type="text"
                value={form.contacts.facebook || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    contacts: { ...form.contacts, facebook: e.target.value },
                  })
                }
                placeholder="Facebook (URL หรือชื่อ)"
                className="w-full border border-white/20 bg-[#080B11] px-3.5 py-2 text-xs text-white focus:border-[#FFE600] focus:outline-none"
              />
              <input
                type="email"
                value={form.contacts.email || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    contacts: { ...form.contacts, email: e.target.value },
                  })
                }
                placeholder="Email (เช่น name@psu.ac.th)"
                className="w-full border border-white/20 bg-[#080B11] px-3.5 py-2 text-xs text-white focus:border-[#FFE600] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#FFE600] px-5 py-3 text-sm font-bold text-[#080B11] hover:bg-white disabled:opacity-50 transition-colors"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : editingId ? (
              <Save className="h-4 w-4" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            <span>
              {saving
                ? "กำลังบันทึก..."
                : editingId
                  ? "บันทึกการแก้ไขข้อมูล"
                  : "เพิ่มรายชื่อในทำเนียบ"}
            </span>
          </button>
        </form>
      </div>

      {/* List Column */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-white">
            ทำเนียบสโมสรนักศึกษา ({visibleMembers.length} / {members.length})
          </h2>
          <span className="text-xs text-slate-400">
            คลิกแก้ไขเพื่อเปลี่ยนกลุ่ม รูป หรือช่องทางติดต่อได้ทันที
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setListFilter("all")}
            className={`border px-3 py-1.5 font-mono text-xs transition-colors ${
              listFilter === "all"
                ? "border-[#FFE600] bg-[#FFE600] text-[#080B11] font-bold"
                : "border-white/15 bg-[#0D131F] text-slate-300 hover:border-white/40 hover:text-white"
            }`}
          >
            ทั้งหมด ({members.length})
          </button>
          <button
            type="button"
            onClick={() => setListFilter("committee")}
            className={`border px-3 py-1.5 font-mono text-xs transition-colors ${
              listFilter === "committee"
                ? "border-[#FFE600] bg-[#FFE600] text-[#080B11] font-bold"
                : "border-white/15 bg-[#0D131F] text-slate-300 hover:border-white/40 hover:text-white"
            }`}
          >
            กรรมการสโมสรฯ ({committeeCount})
          </button>
          <button
            type="button"
            onClick={() => setListFilter("subcommittee")}
            className={`border px-3 py-1.5 font-mono text-xs transition-colors ${
              listFilter === "subcommittee"
                ? "border-[#FFE600] bg-[#FFE600] text-[#080B11] font-bold"
                : "border-white/15 bg-[#0D131F] text-slate-300 hover:border-white/40 hover:text-white"
            }`}
          >
            อนุกรรมการ ({subcommitteeCount})
          </button>
        </div>

        <div className="space-y-3">
          {visibleMembers.map((mem, visibleIdx) => {
            const isSub = mem.group === "subcommittee";
            return (
              <div
                key={mem.id}
                className={`flex flex-col sm:flex-row gap-4 border p-4 items-start sm:items-center justify-between transition-colors ${
                  editingId === mem.id
                    ? "border-[#FFE600] bg-[#111A2B]"
                    : "border-white/15 bg-[#0D131F]"
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={mem.imageUrl}
                    alt={mem.name}
                    className={`h-16 w-14 shrink-0 border border-white/15 bg-[#080B11] ${
                      mem.imageUrl.toLowerCase().endsWith(".svg")
                        ? "object-contain p-0.5"
                        : "object-cover object-top"
                    }`}
                  />
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 font-mono text-[11px] font-bold ${
                          isSub
                            ? "bg-white text-[#080B11]"
                            : "bg-[#FFE600] text-[#080B11]"
                        }`}
                      >
                        {isSub ? "อนุกรรมการ" : "กรรมการสโมสรฯ"}
                      </span>
                      <span className="border border-white/15 bg-[#080B11] px-2 py-0.5 text-[11px] font-medium text-slate-200">
                        {mem.department}
                      </span>
                      <span className="text-[11px] font-semibold text-[#FFE600]">
                        {mem.role}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-white truncate">
                      {mem.name} {mem.nickname ? `(${mem.nickname})` : ""}
                    </h3>
                    <p className="text-xs text-slate-400 truncate">
                      {mem.yearAndMajor}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                  <button
                    type="button"
                    disabled={visibleIdx <= 0}
                    onClick={() => handleMove(visibleIdx, -1)}
                    aria-label="เลื่อนขึ้น"
                    className="flex h-9 w-9 items-center justify-center border border-white/20 bg-[#080B11] text-slate-300 hover:border-[#FFE600] hover:text-[#FFE600] disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={visibleIdx >= visibleMembers.length - 1}
                    onClick={() => handleMove(visibleIdx, 1)}
                    aria-label="เลื่อนลง"
                    className="flex h-9 w-9 items-center justify-center border border-white/20 bg-[#080B11] text-slate-300 hover:border-[#FFE600] hover:text-[#FFE600] disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(mem)}
                    aria-label="แก้ไข"
                    className="flex h-9 w-9 items-center justify-center border border-[#FFE600]/40 bg-[#FFE600]/10 text-[#FFE600] hover:bg-[#FFE600] hover:text-[#080B11]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(mem.id, mem.name)}
                    aria-label="ลบ"
                    className="flex h-9 w-9 items-center justify-center border border-rose-400/35 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
