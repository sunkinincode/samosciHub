"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
  Users,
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
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [listFilter, setListFilter] = useState<"all" | MemberGroup>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  const committeeCount = members.filter(
    (m) => m.group !== "subcommittee"
  ).length;
  const subcommitteeCount = members.filter(
    (m) => m.group === "subcommittee"
  ).length;

  const visibleMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return members.filter((m) => {
      if (listFilter === "committee" && m.group === "subcommittee") {
        return false;
      }
      if (listFilter === "subcommittee" && m.group !== "subcommittee") {
        return false;
      }
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.nickname.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q)
      );
    });
  }, [members, listFilter, searchQuery]);

  const openCreateDrawer = () => {
    setEditingId(null);
    setForm(EMPTY_MEMBER);
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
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
    setDrawerOpen(true);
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
      closeDrawer();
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
      if (editingId === id) closeDrawer();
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
    <>
      {/* Full-Width Proportional List Card */}
      <div className="border border-[#080B11]/[0.12] bg-white">
        {/* Toolbar Header + Filter Strip */}
        <div className="p-5 sm:p-6 pb-0 border-b border-[#080B11]/[0.12] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#080B11]">
                ทำเนียบสโมสรนักศึกษา ({visibleMembers.length} /{" "}
                {members.length})
              </h2>
              <p className="mt-0.5 text-xs text-[#475569]">
                แยกจัดการ กรรมการสโมสรฯ และ อนุกรรมการ พร้อมสลับลำดับและช่องทางติดต่อ
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:w-56 sm:flex-none">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#475569]" />
                <input
                  type="search"
                  aria-label="ค้นหารายชื่อในทำเนียบ"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาชื่อ หรือตำแหน่ง..."
                  className="w-full border border-[#080B11]/20 bg-[#F4F4F0]/60 pl-9 pr-3 py-2 text-xs text-[#080B11] placeholder:text-slate-500 focus:border-[#080B11] focus:bg-white focus:outline-none transition-colors"
                />
              </div>

              <button
                type="button"
                onClick={openCreateDrawer}
                className="inline-flex shrink-0 items-center gap-1.5 bg-[#080B11] px-4 py-2 font-display text-xs sm:text-sm font-semibold text-[#FFE600] hover:bg-[#FFE600] hover:text-[#080B11] transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>เพิ่มสมาชิกใหม่</span>
              </button>
            </div>
          </div>

          <div
            role="group"
            aria-label="กรองตามกลุ่มในทำเนียบ"
            className="flex items-center gap-6 overflow-x-auto no-scrollbar"
          >
            {[
              { id: "all" as const, label: "ทั้งหมด", count: members.length },
              {
                id: "committee" as const,
                label: "กรรมการสโมสรฯ",
                count: committeeCount,
              },
              {
                id: "subcommittee" as const,
                label: "อนุกรรมการ",
                count: subcommitteeCount,
              },
            ].map((tab) => {
              const active = listFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setListFilter(tab.id)}
                  className={`relative shrink-0 inline-flex items-baseline gap-1.5 pb-3 pt-1 font-display text-xs sm:text-sm transition-colors ${
                    active
                      ? "font-semibold text-[#080B11]"
                      : "font-medium text-[#475569] hover:text-[#080B11]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="font-mono text-[11px] tabular-nums text-[#475569]">
                    {tab.count}
                  </span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[#080B11]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Rows */}
        {visibleMembers.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Users className="mx-auto h-8 w-8 text-slate-400" />
            <p className="text-sm text-[#475569]">
              ไม่พบรายชื่อที่ตรงกับกลุ่มหรือคำค้นหาที่เลือก
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#080B11]/10">
            {visibleMembers.map((mem, visibleIdx) => {
              const isSub = mem.group === "subcommittee";
              const isSvg = mem.imageUrl.toLowerCase().endsWith(".svg");
              const isEditing = editingId === mem.id && drawerOpen;

              return (
                <div
                  key={mem.id}
                  className={`flex flex-col sm:flex-row gap-4 p-4 sm:px-6 items-start sm:items-center justify-between transition-colors ${
                    isEditing ? "bg-[#FFE600]/10" : "hover:bg-[#F4F4F0]/50"
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="h-16 w-14 shrink-0 border border-[#080B11]/[0.12] bg-[#080B11] overflow-hidden flex items-center justify-center">
                      <img
                        src={mem.imageUrl}
                        alt={mem.name}
                        className={`h-full w-full ${
                          isSvg
                            ? "object-contain p-0.5"
                            : "object-cover object-top"
                        }`}
                      />
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 font-mono text-[11px] font-bold ${
                            isSub
                              ? "bg-[#080B11] text-white"
                              : "bg-[#FFE600] text-[#080B11] border border-[#080B11]/20"
                          }`}
                        >
                          {isSub ? "อนุกรรมการ" : "กรรมการสโมสรฯ"}
                        </span>
                        <span className="border border-[#080B11]/15 bg-[#F4F4F0] px-2 py-0.5 text-[11px] font-medium text-[#080B11]">
                          {mem.department}
                        </span>
                        <span className="text-xs font-semibold text-[#080B11]">
                          · {mem.role}
                        </span>
                      </div>

                      <h3 className="font-display text-sm sm:text-base font-bold text-[#080B11] truncate">
                        {mem.name} {mem.nickname ? `(${mem.nickname})` : ""}
                      </h3>

                      <p className="text-xs text-[#475569] truncate">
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
                      className="flex h-9 w-9 items-center justify-center border border-[#080B11]/15 bg-white text-[#080B11] hover:border-[#080B11] hover:bg-[#F4F4F0] disabled:opacity-30 transition-colors"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={visibleIdx >= visibleMembers.length - 1}
                      onClick={() => handleMove(visibleIdx, 1)}
                      aria-label="เลื่อนลง"
                      className="flex h-9 w-9 items-center justify-center border border-[#080B11]/15 bg-white text-[#080B11] hover:border-[#080B11] hover:bg-[#F4F4F0] disabled:opacity-30 transition-colors"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(mem)}
                      aria-label="แก้ไข"
                      className="flex h-9 w-9 items-center justify-center border border-[#080B11] bg-[#FFE600] text-[#080B11] hover:bg-[#080B11] hover:text-[#FFE600] transition-colors"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(mem.id, mem.name)}
                      aria-label="ลบ"
                      className="flex h-9 w-9 items-center justify-center border border-rose-500/30 bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Right Slide-Over Form Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            editingId ? "แก้ไขข้อมูลสมาชิก" : "เพิ่มรายชื่อในทำเนียบสโมสร"
          }
          onClick={(e) => {
            if (e.target === e.currentTarget) closeDrawer();
          }}
          className="fixed inset-0 z-50 flex justify-end bg-[#080B11]/45 backdrop-blur-[2px] animate-modal-backdrop"
        >
          <div className="w-full max-w-xl bg-white border-l border-[#080B11]/15 h-full flex flex-col shadow-2xl">
            <form onSubmit={handleSubmit} className="flex flex-col h-full">
              {/* Drawer Header */}
              <div className="px-6 py-4 border-b border-[#080B11]/[0.12] flex items-center justify-between gap-3 shrink-0">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#080B11]">
                    {editingId
                      ? "แก้ไขข้อมูลสมาชิก"
                      : "เพิ่มรายชื่อในทำเนียบสโมสร"}
                  </h3>
                  <p className="text-xs text-[#475569]">
                    ระบุกลุ่มทำเนียบ ตำแหน่ง หน้าที่ความรับผิดชอบ และช่องทางติดต่อ
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="ปิดหน้าต่าง"
                  className="flex h-9 w-9 items-center justify-center border border-[#080B11]/15 bg-[#F4F4F0] text-[#080B11] hover:bg-[#080B11] hover:text-[#FFE600] transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Drawer Scrollable Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block font-display text-xs font-semibold text-[#080B11] mb-1.5">
                      ชื่อ - นามสกุล *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      placeholder="เช่น ธนกฤต ศรีสุวรรณ"
                      className="w-full border border-[#080B11]/20 bg-[#F4F4F0]/60 px-3.5 py-2.5 text-sm text-[#080B11] focus:border-[#080B11] focus:bg-white focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block font-display text-xs font-semibold text-[#080B11] mb-1.5">
                      ชื่อเล่น
                    </label>
                    <input
                      type="text"
                      value={form.nickname}
                      onChange={(e) =>
                        setForm({ ...form, nickname: e.target.value })
                      }
                      placeholder="เช่น ภูมิ"
                      className="w-full border border-[#080B11]/20 bg-[#F4F4F0]/60 px-3.5 py-2.5 text-sm text-[#080B11] focus:border-[#080B11] focus:bg-white focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-display text-xs font-semibold text-[#080B11] mb-1.5">
                    กลุ่มในทำเนียบสโมสร *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, group: "committee" })}
                      className={`border px-3 py-2 font-display text-xs font-bold transition-colors ${
                        form.group === "committee"
                          ? "border-[#080B11] bg-[#FFE600] text-[#080B11]"
                          : "border-[#080B11]/15 bg-[#F4F4F0]/60 text-[#475569] hover:border-[#080B11] hover:text-[#080B11]"
                      }`}
                    >
                      กรรมการสโมสรฯ
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({ ...form, group: "subcommittee" })
                      }
                      className={`border px-3 py-2 font-display text-xs font-bold transition-colors ${
                        form.group === "subcommittee"
                          ? "border-[#080B11] bg-[#080B11] text-[#FFE600]"
                          : "border-[#080B11]/15 bg-[#F4F4F0]/60 text-[#475569] hover:border-[#080B11] hover:text-[#080B11]"
                      }`}
                    >
                      อนุกรรมการ
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-display text-xs font-semibold text-[#080B11] mb-1.5">
                      ตำแหน่ง *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.role}
                      onChange={(e) =>
                        setForm({ ...form, role: e.target.value })
                      }
                      placeholder="เช่น นายกสโมสรนักศึกษา"
                      className="w-full border border-[#080B11]/20 bg-[#F4F4F0]/60 px-3.5 py-2.5 text-sm text-[#080B11] focus:border-[#080B11] focus:bg-white focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block font-display text-xs font-semibold text-[#080B11] mb-1.5">
                      ฝ่าย (Department)
                    </label>
                    <input
                      type="text"
                      list="member-departments"
                      value={form.department}
                      onChange={(e) =>
                        setForm({ ...form, department: e.target.value })
                      }
                      className="w-full border border-[#080B11]/20 bg-[#F4F4F0]/60 px-3.5 py-2.5 text-sm text-[#080B11] focus:border-[#080B11] focus:bg-white focus:outline-none transition-colors"
                    />
                    <datalist id="member-departments">
                      {DEPARTMENT_SUGGESTIONS.map((d) => (
                        <option key={d} value={d} />
                      ))}
                    </datalist>
                  </div>
                </div>

                <div>
                  <label className="block font-display text-xs font-semibold text-[#080B11] mb-1.5">
                    ชั้นปีและสาขาวิชา
                  </label>
                  <input
                    type="text"
                    value={form.yearAndMajor}
                    onChange={(e) =>
                      setForm({ ...form, yearAndMajor: e.target.value })
                    }
                    placeholder="เช่น ชั้นปีที่ 3 · วิทยาการคอมพิวเตอร์"
                    className="w-full border border-[#080B11]/20 bg-[#F4F4F0]/60 px-3.5 py-2.5 text-sm text-[#080B11] focus:border-[#080B11] focus:bg-white focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block font-display text-xs font-semibold text-[#080B11] mb-1.5">
                    รายละเอียดหน้าที่ความรับผิดชอบ
                  </label>
                  <textarea
                    rows={3}
                    value={form.bio}
                    onChange={(e) =>
                      setForm({ ...form, bio: e.target.value })
                    }
                    className="w-full border border-[#080B11]/20 bg-[#F4F4F0]/60 px-3.5 py-2.5 text-sm text-[#080B11] focus:border-[#080B11] focus:bg-white focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block font-display text-xs font-semibold text-[#080B11] mb-1.5">
                    คติประจำใจ (ไม่บังคับ)
                  </label>
                  <input
                    type="text"
                    value={form.quote}
                    onChange={(e) =>
                      setForm({ ...form, quote: e.target.value })
                    }
                    className="w-full border border-[#080B11]/20 bg-[#F4F4F0]/60 px-3.5 py-2.5 text-sm text-[#080B11] focus:border-[#080B11] focus:bg-white focus:outline-none transition-colors"
                  />
                </div>

                <ImageField
                  label="รูปภาพประจำตัว (แสดงในหน้าเว็บและป๊อปอัป)"
                  value={form.imageUrl}
                  onChange={(url) => setForm({ ...form, imageUrl: url })}
                  aspectClass="aspect-[4/5]"
                />

                <div className="pt-3 border-t border-[#080B11]/[0.12] space-y-3">
                  <p className="font-mono text-xs font-bold text-[#080B11]">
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
                      className="w-full border border-[#080B11]/20 bg-[#F4F4F0]/60 px-3.5 py-2 text-xs text-[#080B11] focus:border-[#080B11] focus:bg-white focus:outline-none transition-colors"
                    />
                    <input
                      type="text"
                      value={form.contacts.instagram || ""}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          contacts: {
                            ...form.contacts,
                            instagram: e.target.value,
                          },
                        })
                      }
                      placeholder="Instagram (เช่น @name หรือ URL)"
                      className="w-full border border-[#080B11]/20 bg-[#F4F4F0]/60 px-3.5 py-2 text-xs text-[#080B11] focus:border-[#080B11] focus:bg-white focus:outline-none transition-colors"
                    />
                    <input
                      type="text"
                      value={form.contacts.facebook || ""}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          contacts: {
                            ...form.contacts,
                            facebook: e.target.value,
                          },
                        })
                      }
                      placeholder="Facebook (URL หรือชื่อ)"
                      className="w-full border border-[#080B11]/20 bg-[#F4F4F0]/60 px-3.5 py-2 text-xs text-[#080B11] focus:border-[#080B11] focus:bg-white focus:outline-none transition-colors"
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
                      className="w-full border border-[#080B11]/20 bg-[#F4F4F0]/60 px-3.5 py-2 text-xs text-[#080B11] focus:border-[#080B11] focus:bg-white focus:outline-none transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Drawer Sticky Footer */}
              <div className="px-6 py-4 border-t border-[#080B11]/[0.12] bg-[#F4F4F0]/70 flex items-center justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={closeDrawer}
                  className="border border-[#080B11]/20 bg-white px-4 py-2.5 font-display text-xs sm:text-sm font-medium text-[#080B11] hover:border-[#080B11] transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 bg-[#080B11] px-5 py-2.5 font-display text-xs sm:text-sm font-semibold text-[#FFE600] hover:bg-[#FFE600] hover:text-[#080B11] disabled:opacity-50 transition-colors"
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
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
