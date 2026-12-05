"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  Instagram,
  Mail,
  Maximize2,
  MessageCircle,
  Quote,
  Search,
  Share2,
  X,
} from "lucide-react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Member, MemberGroup } from "@/types/hub";

const FALLBACK_MEMBER_IMG = "/assets/members/member-1.svg";

function getMemberGroup(member: Member): MemberGroup {
  return member.group === "subcommittee" ? "subcommittee" : "committee";
}

interface MemberContactActionsProps {
  member: Member;
  copiedKey: string | null;
  keyPrefix: string;
  onCopy: (value: string, key: string) => void;
}

function MemberContactActions({
  member,
  copiedKey,
  keyPrefix,
  onCopy,
}: MemberContactActionsProps) {
  const lineKey = `${keyPrefix}-line`;
  const hasAny = Boolean(
    member.contacts.line ||
      member.contacts.instagram ||
      member.contacts.facebook ||
      member.contacts.email
  );

  return (
    <div className="space-y-3">
      <h4 className="font-display text-xs font-semibold text-slate-300">
        ช่องทางติดต่อส่วนตัว
      </h4>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {member.contacts.line && (
          <button
            type="button"
            onClick={() => onCopy(member.contacts.line!, lineKey)}
            className="group flex items-center justify-between gap-2 border border-[var(--accent)]/50 bg-[var(--accent)]/10 px-3.5 py-2.5 text-left text-xs sm:text-sm text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--ink-primary)] active:scale-[0.98] transition-[transform,background-color,color] duration-150"
          >
            <span className="flex items-center gap-2 truncate">
              <MessageCircle className="h-4 w-4 shrink-0" />
              <span className="font-mono truncate">
                LINE: {member.contacts.line}
              </span>
            </span>
            {copiedKey === lineKey ? (
              <Check className="h-4 w-4 shrink-0 animate-copy-pop" />
            ) : (
              <Copy className="h-3.5 w-3.5 shrink-0 opacity-75" />
            )}
          </button>
        )}

        {member.contacts.instagram && (
          <a
            href={
              member.contacts.instagram.startsWith("http")
                ? member.contacts.instagram
                : `https://instagram.com/${member.contacts.instagram.replace(
                    /^@/,
                    ""
                  )}`
            }
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-2 border border-[var(--border-dark)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs sm:text-sm text-white hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.98] transition-[transform,border-color,color] duration-150"
          >
            <span className="flex items-center gap-2 truncate">
              <Instagram className="h-4 w-4 shrink-0" />
              <span className="truncate">Instagram</span>
            </span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        )}

        {member.contacts.facebook && (
          <a
            href={
              member.contacts.facebook.startsWith("http")
                ? member.contacts.facebook
                : `https://facebook.com/${member.contacts.facebook}`
            }
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-2 border border-[var(--border-dark)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs sm:text-sm text-white hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.98] transition-[transform,border-color,color] duration-150"
          >
            <span className="flex items-center gap-2 truncate">
              <Share2 className="h-4 w-4 shrink-0" />
              <span className="truncate">Facebook</span>
            </span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        )}

        {member.contacts.email && (
          <a
            href={`mailto:${member.contacts.email}`}
            className="group flex items-center justify-between gap-2 border border-[var(--border-dark)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs sm:text-sm text-white hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.98] transition-[transform,border-color,color] duration-150"
          >
            <span className="flex items-center gap-2 truncate">
              <Mail className="h-4 w-4 shrink-0" />
              <span className="truncate">{member.contacts.email}</span>
            </span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        )}
      </div>

      {!hasAny && (
        <p className="text-xs text-slate-400">
          ยังไม่ได้ระบุช่องทางติดต่อส่วนตัว สามารถติดต่อผ่านช่องทางกลางของสโมสรในส่วนท้ายได้
        </p>
      )}

      <span className="sr-only" role="status" aria-live="polite">
        {copiedKey === lineKey ? "คัดลอกข้อมูลติดต่อเรียบร้อยแล้ว" : ""}
      </span>
    </div>
  );
}

interface MembersSectionProps {
  members: Member[];
  onModalOpenChange?: (isOpen: boolean) => void;
}

export function MembersSection({
  members,
  onModalOpenChange,
}: MembersSectionProps) {
  const [activeGroup, setActiveGroup] = useState<"all" | MemberGroup>("all");
  const [activeDept, setActiveDept] = useState<string>("ทั้งหมด");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeDossierId, setActiveDossierId] = useState<string | null>(
    members[0]?.id ?? null
  );
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [closingModal, setClosingModal] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const closeTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const modalPanelRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const wasModalOpenRef = useRef(false);

  const committeeCount = useMemo(
    () => members.filter((m) => getMemberGroup(m) === "committee").length,
    [members]
  );
  const subcommitteeCount = useMemo(
    () => members.filter((m) => getMemberGroup(m) === "subcommittee").length,
    [members]
  );

  const groupMembers = useMemo(() => {
    if (activeGroup === "all") return members;
    return members.filter((m) => getMemberGroup(m) === activeGroup);
  }, [members, activeGroup]);

  const departmentOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const m of groupMembers) {
      if (m.department) {
        counts.set(m.department, (counts.get(m.department) ?? 0) + 1);
      }
    }
    const items = Array.from(counts.entries()).map(([name, count]) => ({
      name,
      count,
    }));
    return [{ name: "ทั้งหมด", count: groupMembers.length }, ...items];
  }, [groupMembers]);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return groupMembers.filter((m) => {
      const matchDept = activeDept === "ทั้งหมด" || m.department === activeDept;
      const matchSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.nickname.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q) ||
        m.yearAndMajor.toLowerCase().includes(q);
      return matchDept && matchSearch;
    });
  }, [groupMembers, activeDept, searchQuery]);

  const committeeList = useMemo(
    () => filteredMembers.filter((m) => getMemberGroup(m) === "committee"),
    [filteredMembers]
  );

  const subcommitteeList = useMemo(
    () => filteredMembers.filter((m) => getMemberGroup(m) === "subcommittee"),
    [filteredMembers]
  );

  const orderedVisibleMembers = useMemo(
    () => [...committeeList, ...subcommitteeList],
    [committeeList, subcommitteeList]
  );

  const activeDossierMember = useMemo(() => {
    if (orderedVisibleMembers.length === 0) return null;
    return (
      orderedVisibleMembers.find((m) => m.id === activeDossierId) ||
      orderedVisibleMembers[0]
    );
  }, [orderedVisibleMembers, activeDossierId]);

  const dossierIndex = useMemo(() => {
    if (!activeDossierMember) return -1;
    return orderedVisibleMembers.findIndex(
      (m) => m.id === activeDossierMember.id
    );
  }, [orderedVisibleMembers, activeDossierMember]);

  const selectedIndex = useMemo(() => {
    if (!selectedMember) return -1;
    return orderedVisibleMembers.findIndex((m) => m.id === selectedMember.id);
  }, [orderedVisibleMembers, selectedMember]);

  const handleSelectGroup = (group: "all" | MemberGroup) => {
    setActiveGroup(group);
    setActiveDept("ทั้งหมด");
  };

  const openModal = useCallback((member: Member) => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    triggerRef.current = document.activeElement as HTMLElement | null;
    setClosingModal(false);
    setSelectedMember(member);
  }, []);

  const handleSelectMember = useCallback(
    (member: Member) => {
      setActiveDossierId(member.id);
      setCopiedKey(null);
      if (window.innerWidth < 1024) {
        openModal(member);
      }
    },
    [openModal]
  );

  const goPrevDossier = useCallback(() => {
    if (orderedVisibleMembers.length <= 1 || dossierIndex < 0) return;
    const prevIdx =
      (dossierIndex - 1 + orderedVisibleMembers.length) %
      orderedVisibleMembers.length;
    setCopiedKey(null);
    setActiveDossierId(orderedVisibleMembers[prevIdx].id);
  }, [orderedVisibleMembers, dossierIndex]);

  const goNextDossier = useCallback(() => {
    if (orderedVisibleMembers.length <= 1 || dossierIndex < 0) return;
    const nextIdx = (dossierIndex + 1) % orderedVisibleMembers.length;
    setCopiedKey(null);
    setActiveDossierId(orderedVisibleMembers[nextIdx].id);
  }, [orderedVisibleMembers, dossierIndex]);

  const restoreFocus = useCallback(() => {
    const trigger = triggerRef.current;
    triggerRef.current = null;
    if (trigger && typeof trigger.focus === "function") {
      window.requestAnimationFrame(() => trigger.focus());
    }
  }, []);

  const closeModal = useCallback(() => {
    if (!selectedMember || closingModal) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSelectedMember(null);
      setClosingModal(false);
      restoreFocus();
      return;
    }
    setClosingModal(true);
    closeTimerRef.current = window.setTimeout(() => {
      setSelectedMember(null);
      setClosingModal(false);
      closeTimerRef.current = null;
      restoreFocus();
    }, 180);
  }, [selectedMember, closingModal, restoreFocus]);

  const goPrevMember = useCallback(() => {
    if (orderedVisibleMembers.length <= 1 || selectedIndex < 0) return;
    const prevIdx =
      (selectedIndex - 1 + orderedVisibleMembers.length) %
      orderedVisibleMembers.length;
    const target = orderedVisibleMembers[prevIdx];
    setCopiedKey(null);
    setActiveDossierId(target.id);
    setSelectedMember(target);
  }, [orderedVisibleMembers, selectedIndex]);

  const goNextMember = useCallback(() => {
    if (orderedVisibleMembers.length <= 1 || selectedIndex < 0) return;
    const nextIdx = (selectedIndex + 1) % orderedVisibleMembers.length;
    const target = orderedVisibleMembers[nextIdx];
    setCopiedKey(null);
    setActiveDossierId(target.id);
    setSelectedMember(target);
  }, [orderedVisibleMembers, selectedIndex]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
      }
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    onModalOpenChange?.(Boolean(selectedMember));
  }, [selectedMember, onModalOpenChange]);

  // Body scroll lock & initial focus when modal opens
  useEffect(() => {
    const isOpen = Boolean(selectedMember);
    if (!isOpen) {
      wasModalOpenRef.current = false;
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    if (!wasModalOpenRef.current) {
      wasModalOpenRef.current = true;
      window.requestAnimationFrame(() => {
        closeBtnRef.current?.focus();
      });
    }

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [selectedMember]);

  useEffect(() => {
    if (!selectedMember) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeModal();
      } else if (e.key === "ArrowLeft") {
        goPrevMember();
      } else if (e.key === "ArrowRight") {
        goNextMember();
      } else if (e.key === "Tab" && modalPanelRef.current) {
        const focusable = Array.from(
          modalPanelRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);

        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedMember, closeModal, goPrevMember, goNextMember]);

  const handleCopy = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
      setCopiedKey(key);
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedKey(null);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section
      id="members"
      aria-label="ทำเนียบสโมสรนักศึกษา กรรมการและอนุกรรมการ"
      className="w-full bg-[var(--bg-paper)] bg-architectural-grid text-[var(--ink-primary)] py-20 sm:py-28 border-t border-[var(--border-light)]"
    >
      <div className="mx-auto max-w-[1280px] w-full px-5 sm:px-8 lg:px-12 space-y-8 sm:space-y-10">
        {/* Section Header */}
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-wider text-[var(--ink-secondary)]">
              <span className="h-2 w-2 bg-[var(--accent)] border border-[var(--ink-primary)]" />
              <span>03 · SAMO SCI 69 · DIRECTORY DOSSIER</span>
            </div>
            <ScrollReveal variant="clip-up">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.025em] text-[var(--ink-primary)]">
                ทำเนียบสโมสรนักศึกษา
              </h2>
            </ScrollReveal>
            <p className="text-sm sm:text-base text-[var(--ink-secondary)]">
              แยกโครงสร้างชัดเจนระหว่าง{" "}
              <strong className="font-semibold text-[var(--ink-primary)]">
                กรรมการสโมสรฯ
              </strong>{" "}
              และ{" "}
              <strong className="font-semibold text-[var(--ink-primary)]">
                อนุกรรมการ
              </strong>{" "}
              คลิกเลือกรายชื่อเพื่อดูแฟ้มประวัติ หน้าที่ และช่องทางติดต่อทันที
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="border border-[var(--border-light)] bg-[var(--bg-card)] px-3 py-1.5 font-mono text-xs text-[var(--ink-primary)]">
              กรรมการ {committeeCount} · อนุกรรมการ {subcommitteeCount}
            </span>
            <span className="bg-[var(--bg-ink)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--accent)]">
              แสดง {orderedVisibleMembers.length} คน
            </span>
          </div>
        </ScrollReveal>

        <ScrollReveal
          variant="line-x"
          className="h-[1px] w-full bg-[var(--border-light)]"
        />

        {/* Group Switch + Search + Department Chips */}
        <div className="space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div
              role="group"
              aria-label="กรองตามกลุ่มในทำเนียบสโมสร"
              className="inline-flex max-w-full overflow-x-auto no-scrollbar border border-[var(--ink-primary)]/25 bg-[var(--bg-card)] divide-x divide-black/15"
            >
              {(
                [
                  { id: "all", label: `ทั้งหมด (${members.length})` },
                  {
                    id: "committee",
                    label: `กรรมการสโมสรฯ (${committeeCount})`,
                  },
                  {
                    id: "subcommittee",
                    label: `อนุกรรมการ (${subcommitteeCount})`,
                  },
                ] as const
              ).map((tab) => {
                const active = activeGroup === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectGroup(tab.id)}
                    className={`shrink-0 px-4 py-2 font-display text-xs sm:text-sm active:scale-[0.98] transition-colors duration-150 ${
                      active
                        ? "bg-[var(--bg-ink)] text-[var(--accent)] font-semibold"
                        : "bg-[var(--bg-card)] text-[var(--ink-primary)] font-medium hover:bg-[var(--bg-paper)]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-72 shrink-0">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--ink-secondary)]" />
              <input
                type="search"
                aria-label="ค้นหาชื่อ ตำแหน่ง หรือฝ่าย"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาชื่อ ชื่อเล่น หรือตำแหน่ง..."
                className="w-full border border-[var(--border-light)] bg-[var(--bg-card)] pl-9 pr-3 py-2 text-xs sm:text-sm text-[var(--ink-primary)] placeholder:text-slate-500 focus:border-[var(--ink-primary)] focus:outline-none transition-colors duration-150"
              />
            </div>
          </div>

          <div className="relative">
            <div
              role="group"
              aria-label="กรองตามฝ่ายในสโมสร"
              className="flex overflow-x-auto no-scrollbar max-w-full sm:flex-wrap gap-2 pr-10 pb-1 sm:pr-0 sm:pb-0"
            >
              {departmentOptions.map((dept) => {
                const active = dept.name === activeDept;
                return (
                  <button
                    key={dept.name}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveDept(dept.name)}
                    className={`shrink-0 px-3 py-1.5 font-display text-xs border active:scale-[0.97] transition-[transform,background-color,border-color] duration-150 ${
                      active
                        ? "border-[var(--ink-primary)] bg-[var(--accent)] text-[var(--ink-primary)] font-semibold"
                        : "border-[var(--border-light)] bg-[var(--bg-card)] text-[var(--ink-secondary)] hover:border-[var(--ink-primary)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    <span>{dept.name}</span>
                    <span
                      className={`ml-1.5 font-mono text-[11px] ${
                        active ? "text-[var(--ink-primary)]/80" : "opacity-70"
                      }`}
                    >
                      ({dept.count})
                    </span>
                  </button>
                );
              })}
            </div>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-0 inset-y-0 w-10 bg-gradient-to-l from-[var(--bg-paper)] to-transparent sm:hidden"
            />
          </div>
        </div>

        {/* Editorial Split Dossier + Hybrid Hierarchy */}
        {orderedVisibleMembers.length === 0 ? (
          <div className="border border-dashed border-black/25 bg-[var(--bg-card)] p-12 text-center space-y-3">
            <p className="text-[var(--ink-secondary)]">
              ไม่พบรายชื่อที่ตรงกับเงื่อนไขการค้นหา
            </p>
            <button
              type="button"
              onClick={() => {
                handleSelectGroup("all");
                setSearchQuery("");
              }}
              className="border border-[var(--ink-primary)] bg-[var(--accent)] px-4 py-2 font-display text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-ink)] hover:text-[var(--accent)] transition-colors duration-150"
            >
              แสดงทำเนียบทั้งหมด
            </button>
          </div>
        ) : (
          <div
            key={`${activeGroup}-${activeDept}`}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-10 items-start"
          >
            {/* Left Column: Hybrid Hierarchy Roster */}
            <div className="lg:col-span-7 space-y-10 min-w-0">
              {/* Zone 01: Committee Portrait Grid */}
              {committeeList.length > 0 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border-light)] pb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-[var(--ink-primary)] bg-[var(--accent)] font-mono text-xs font-bold text-[var(--ink-primary)]">
                        01
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--ink-primary)] leading-tight">
                          คณะกรรมการสโมสรนักศึกษา
                        </h3>
                        <p className="text-xs text-[var(--ink-secondary)]">
                          บริหารงาน กำกับนโยบาย และขับเคลื่อนกิจกรรมสโมสรฯ
                        </p>
                      </div>
                    </div>
                    <span className="border border-[var(--border-light)] bg-[var(--bg-card)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--ink-primary)]">
                      {committeeList.length} คน
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {committeeList.map((member, index) => {
                      const isSelected = activeDossierMember?.id === member.id;
                      return (
                        <button
                          key={member.id}
                          type="button"
                          onClick={() => handleSelectMember(member)}
                          aria-pressed={isSelected}
                          aria-label={`ดูแฟ้มข้อมูล ${member.name} (${member.role})`}
                          style={{
                            animationDelay: `${Math.min(index, 7) * 35}ms`,
                          }}
                          className={`group relative min-w-0 flex flex-col text-left border transition-[transform,background-color,border-color,color] duration-200 animate-card-swap ${
                            isSelected
                              ? "border-[var(--ink-primary)] bg-[var(--bg-ink)] text-white shadow-[0_14px_32px_rgba(8,11,17,0.18)]"
                              : "border-[var(--border-light)] bg-[var(--bg-card)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)] hover:-translate-y-0.5"
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute top-0 inset-x-0 z-10 h-[2px] bg-[var(--accent)] transition-transform duration-300 origin-left ${
                              isSelected
                                ? "scale-x-100"
                                : "scale-x-0 group-hover:scale-x-100"
                            }`}
                          />

                          <div className="relative aspect-[4/5] w-full overflow-hidden bg-[var(--bg-ink)] border-b border-[var(--border-light)]">
                            <span
                              className={`absolute top-2 left-2 z-10 px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                                isSelected
                                  ? "bg-[var(--accent)] text-[var(--ink-primary)]"
                                  : "border border-white/20 bg-[#080B11]/85 text-[var(--accent)]"
                              }`}
                            >
                              #{String(index + 1).padStart(2, "0")}
                            </span>

                            <img
                              src={member.imageUrl || FALLBACK_MEMBER_IMG}
                              alt={`${member.name} (${member.nickname}) - ${member.role}`}
                              onError={(e) => {
                                if (
                                  !e.currentTarget.src.endsWith(FALLBACK_MEMBER_IMG)
                                ) {
                                  e.currentTarget.src = FALLBACK_MEMBER_IMG;
                                }
                              }}
                              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                            />

                            <span
                              aria-hidden="true"
                              className={`absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center transition-colors duration-150 ${
                                isSelected
                                  ? "bg-[var(--accent)] text-[var(--ink-primary)]"
                                  : "bg-[var(--bg-ink)]/85 text-white group-hover:bg-[var(--accent)] group-hover:text-[var(--ink-primary)]"
                              }`}
                            >
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </span>
                          </div>

                          <div className="p-3 space-y-1 min-w-0">
                            <span
                              className={`inline-block px-1.5 py-0.5 font-display text-[10px] font-semibold ${
                                isSelected
                                  ? "bg-[var(--accent)] text-[var(--ink-primary)]"
                                  : "bg-[var(--bg-paper)] border border-[var(--border-light)] text-[var(--ink-primary)]"
                              }`}
                            >
                              {member.role}
                            </span>
                            <p
                              className={`font-display text-sm font-bold leading-snug truncate ${
                                isSelected
                                  ? "text-white"
                                  : "text-[var(--ink-primary)]"
                              }`}
                            >
                              {member.name}
                              {member.nickname && (
                                <span
                                  className={`ml-1 text-xs font-medium ${
                                    isSelected
                                      ? "text-[var(--accent)]"
                                      : "text-[var(--ink-secondary)]"
                                  }`}
                                >
                                  ({member.nickname})
                                </span>
                              )}
                            </p>
                            <p
                              className={`text-[11px] truncate ${
                                isSelected
                                  ? "text-slate-300"
                                  : "text-[var(--ink-secondary)]"
                              }`}
                            >
                              {member.department}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Zone 02: Subcommittee Architectural Index Rows */}
              {subcommitteeList.length > 0 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border-light)] pb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-[var(--bg-ink)] font-mono text-xs font-bold text-[var(--accent)]">
                        02
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--ink-primary)] leading-tight">
                          คณะอนุกรรมการประจำฝ่าย
                        </h3>
                        <p className="text-xs text-[var(--ink-secondary)]">
                          ร่วมปฏิบัติงาน สนับสนุนโครงการ และประสานงานเฉพาะฝ่าย
                        </p>
                      </div>
                    </div>
                    <span className="border border-[var(--border-light)] bg-[var(--bg-card)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--ink-primary)]">
                      {subcommitteeList.length} คน
                    </span>
                  </div>

                  <div className="border border-[var(--border-light)] bg-[var(--bg-card)] divide-y divide-[var(--border-light)]">
                    {subcommitteeList.map((member, index) => {
                      const isSelected = activeDossierMember?.id === member.id;
                      return (
                        <button
                          key={member.id}
                          type="button"
                          onClick={() => handleSelectMember(member)}
                          aria-pressed={isSelected}
                          aria-label={`ดูแฟ้มข้อมูลอนุกรรมการ ${member.name}`}
                          style={{
                            animationDelay: `${Math.min(index, 7) * 25}ms`,
                          }}
                          className={`group w-full p-3 sm:p-3.5 flex items-center justify-between gap-3 text-left transition-colors duration-150 animate-card-swap ${
                            isSelected
                              ? "bg-[var(--bg-ink)] text-white border-l-4 border-l-[var(--accent)]"
                              : "hover:bg-[var(--bg-paper)] text-[var(--ink-primary)]"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`hidden sm:inline-flex w-7 shrink-0 font-mono text-xs font-bold ${
                                isSelected
                                  ? "text-[var(--accent)]"
                                  : "text-[var(--ink-secondary)]"
                              }`}
                            >
                              #{String(index + 1).padStart(2, "0")}
                            </span>

                            <img
                              src={member.imageUrl || FALLBACK_MEMBER_IMG}
                              alt={`${member.name} (${member.nickname})`}
                              onError={(e) => {
                                if (
                                  !e.currentTarget.src.endsWith(FALLBACK_MEMBER_IMG)
                                ) {
                                  e.currentTarget.src = FALLBACK_MEMBER_IMG;
                                }
                              }}
                              className="h-12 w-10 shrink-0 border border-[var(--border-light)] bg-[var(--bg-ink)] object-cover"
                            />

                            <div className="min-w-0 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`px-1.5 py-0.5 font-display text-[10px] font-semibold ${
                                    isSelected
                                      ? "bg-[var(--accent)] text-[var(--ink-primary)]"
                                      : "border border-[var(--border-light)] bg-[var(--bg-paper)] text-[var(--ink-primary)]"
                                  }`}
                                >
                                  {member.role}
                                </span>
                                <span
                                  className={`text-[11px] truncate ${
                                    isSelected
                                      ? "text-slate-300"
                                      : "text-[var(--ink-secondary)]"
                                  }`}
                                >
                                  {member.department}
                                </span>
                              </div>
                              <p
                                className={`font-display text-sm font-bold truncate ${
                                  isSelected
                                    ? "text-white"
                                    : "text-[var(--ink-primary)]"
                                }`}
                              >
                                {member.name}
                                {member.nickname && (
                                  <span
                                    className={`ml-1.5 text-xs font-medium ${
                                      isSelected
                                        ? "text-[var(--accent)]"
                                        : "text-[var(--ink-secondary)]"
                                    }`}
                                  >
                                    ({member.nickname})
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>

                          <span
                            aria-hidden="true"
                            className={`flex h-8 w-8 shrink-0 items-center justify-center transition-colors duration-150 ${
                              isSelected
                                ? "bg-[var(--accent)] text-[var(--ink-primary)]"
                                : "border border-[var(--border-light)] bg-[var(--bg-paper)] text-[var(--ink-primary)] group-hover:bg-[var(--accent)]"
                            }`}
                          >
                            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Sticky Dark Editorial Profile Dossier (Desktop) */}
            {activeDossierMember && (
              <aside
                aria-label="แฟ้มข้อมูลสมาชิกที่เลือก"
                className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24"
              >
                <div className="relative border border-white/20 bg-[var(--bg-ink)] text-[var(--ink-on-dark)] shadow-[0_24px_64px_rgba(8,11,17,0.22)] select-text">
                  {/* Architectural #FFE600 Corner Ticks */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-[1px] -left-[1px] z-20 h-2.5 w-2.5 border-t-2 border-l-2 border-[var(--accent)]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-[1px] -right-[1px] z-20 h-2.5 w-2.5 border-t-2 border-r-2 border-[var(--accent)]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-[1px] -left-[1px] z-20 h-2.5 w-2.5 border-b-2 border-l-2 border-[var(--accent)]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-[1px] -right-[1px] z-20 h-2.5 w-2.5 border-b-2 border-r-2 border-[var(--accent)]"
                  />

                  {/* Top Dossier HUD Bar */}
                  <div className="flex items-center justify-between gap-3 border-b border-[var(--border-dark)] bg-[var(--bg-surface)] px-4 py-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="h-2 w-2 shrink-0 bg-[var(--accent)]" />
                      <span className="font-mono text-[11px] font-semibold tracking-wider text-slate-200 truncate">
                        PROFILE DOSSIER · {dossierIndex + 1}/
                        {orderedVisibleMembers.length}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {orderedVisibleMembers.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={goPrevDossier}
                            aria-label="ดูสมาชิกคนก่อนหน้า"
                            title="คนก่อนหน้า"
                            className="flex h-8 w-8 items-center justify-center border border-[var(--border-dark)] bg-[var(--bg-ink)] text-slate-200 hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors duration-150"
                          >
                            <ArrowLeft className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={goNextDossier}
                            aria-label="ดูสมาชิกคนถัดไป"
                            title="คนถัดไป"
                            className="flex h-8 w-8 items-center justify-center border border-[var(--border-dark)] bg-[var(--bg-ink)] text-slate-200 hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors duration-150"
                          >
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => openModal(activeDossierMember)}
                        aria-label="ขยายดูแบบเต็มหน้าจอ"
                        title="ขยายดูแบบเต็มหน้าจอ"
                        className="flex h-8 w-8 items-center justify-center border border-[var(--border-dark)] bg-[var(--bg-ink)] text-slate-200 hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors duration-150"
                      >
                        <Maximize2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Portrait Header Banner */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--border-dark)] bg-[var(--bg-surface)]">
                    <img
                      key={activeDossierMember.id}
                      src={activeDossierMember.imageUrl || FALLBACK_MEMBER_IMG}
                      alt={activeDossierMember.name}
                      onError={(e) => {
                        if (
                          !e.currentTarget.src.endsWith(FALLBACK_MEMBER_IMG)
                        ) {
                          e.currentTarget.src = FALLBACK_MEMBER_IMG;
                        }
                      }}
                      className="h-full w-full object-cover object-top animate-modal-media"
                    />
                  </div>

                  {/* Dossier Content Body */}
                  <div
                    key={activeDossierMember.id}
                    className="p-6 space-y-4 animate-batch-swap"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="bg-[var(--accent)] px-2.5 py-0.5 font-display text-xs font-bold text-[var(--ink-primary)]">
                          {activeDossierMember.role}
                        </span>
                        <span className="border border-white/25 bg-[var(--bg-surface)] px-2.5 py-0.5 font-display text-xs font-semibold text-[var(--accent)]">
                          {getMemberGroup(activeDossierMember) === "subcommittee"
                            ? "อนุกรรมการ"
                            : "กรรมการสโมสรฯ"}
                        </span>
                        <span className="border border-[var(--border-dark)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs text-slate-200">
                          {activeDossierMember.department}
                        </span>
                      </div>

                      <h3 className="pt-1 font-display text-2xl font-bold text-white leading-snug">
                        {activeDossierMember.name}
                        {activeDossierMember.nickname && (
                          <span className="ml-2 text-lg font-medium text-[var(--accent)]">
                            ({activeDossierMember.nickname})
                          </span>
                        )}
                      </h3>
                      <p className="text-sm text-slate-400">
                        {activeDossierMember.yearAndMajor}
                      </p>
                    </div>

                    <div className="space-y-1.5 border-t border-[var(--border-dark)] pt-4">
                      <h4 className="font-display text-xs font-semibold text-[var(--accent)]">
                        หน้าที่ความรับผิดชอบ
                      </h4>
                      <p className="text-sm text-slate-200 leading-relaxed">
                        {activeDossierMember.bio ||
                          "ปฏิบัติหน้าที่ร่วมขับเคลื่อนกิจกรรมและสวัสดิการนักศึกษาคณะวิทยาศาสตร์ ม.อ."}
                      </p>
                    </div>

                    {activeDossierMember.quote && (
                      <blockquote className="border-t border-b border-[var(--border-dark)] py-3 text-sm italic text-slate-300 flex gap-2.5">
                        <Quote className="h-4 w-4 shrink-0 text-[var(--accent)] mt-0.5" />
                        <span>“{activeDossierMember.quote}”</span>
                      </blockquote>
                    )}

                    <div className="pt-1">
                      <MemberContactActions
                        member={activeDossierMember}
                        copiedKey={copiedKey}
                        keyPrefix="dossier"
                        onCopy={handleCopy}
                      />
                    </div>
                  </div>
                </div>
              </aside>
            )}
          </div>
        )}
      </div>

      {/* Interactive Member Detail & Contact Modal (Mobile / Fullscreen Expand) */}
      {selectedMember && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="member-modal-title"
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#080B11]/85 ${
            closingModal ? "animate-modal-backdrop-out" : "animate-modal-backdrop"
          }`}
          onClick={closeModal}
        >
          <div
            ref={modalPanelRef}
            className={`relative w-full max-w-3xl max-h-[90vh] flex flex-col border border-white/20 bg-[var(--bg-ink)] text-[var(--ink-on-dark)] shadow-[0_32px_90px_rgba(0,0,0,0.8)] select-text ${
              closingModal ? "animate-modal-panel-out" : "animate-modal-panel"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              ref={closeBtnRef}
              type="button"
              onClick={closeModal}
              aria-label="ปิดหน้าต่าง"
              className="group absolute top-0 right-0 z-20 flex h-11 w-11 items-center justify-center bg-[var(--accent)] text-[var(--ink-primary)] hover:bg-white active:scale-95 transition-[transform,background-color] duration-150"
            >
              <X className="h-5 w-5 transition-transform duration-200 group-hover:rotate-90" />
            </button>

            <div data-modal-scroll="true" className="overflow-y-auto flex-1">
              <div className="grid grid-cols-1 md:grid-cols-12">
                <div className="md:col-span-5 bg-[var(--bg-surface)] border-b md:border-b-0 md:border-r border-[var(--border-dark)] overflow-hidden">
                  <div className="aspect-[4/5] w-full h-full">
                    <img
                      src={selectedMember.imageUrl || FALLBACK_MEMBER_IMG}
                      alt={selectedMember.name}
                      onError={(e) => {
                        if (
                          !e.currentTarget.src.endsWith(FALLBACK_MEMBER_IMG)
                        ) {
                          e.currentTarget.src = FALLBACK_MEMBER_IMG;
                        }
                      }}
                      className="h-full w-full object-cover animate-modal-media"
                    />
                  </div>
                </div>

                <div className="md:col-span-7 p-6 sm:p-8 space-y-5">
                  <div
                    style={{ animationDelay: "60ms" }}
                    className="pr-10 animate-modal-content"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="bg-[var(--accent)] px-2.5 py-1 font-display text-xs font-bold text-[var(--ink-primary)]">
                        {selectedMember.role}
                      </span>
                      <span className="border border-white/25 bg-[var(--bg-ink)] px-2.5 py-1 font-display text-xs font-semibold text-[var(--accent)]">
                        {getMemberGroup(selectedMember) === "subcommittee"
                          ? "อนุกรรมการ"
                          : "กรรมการสโมสรฯ"}
                      </span>
                      <span className="border border-[var(--border-dark)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-slate-200">
                        {selectedMember.department}
                      </span>
                    </div>

                    <h3
                      id="member-modal-title"
                      className="mt-4 font-display text-2xl font-bold text-white"
                    >
                      {selectedMember.name}
                      {selectedMember.nickname && (
                        <span className="ml-2 text-lg font-medium text-[var(--accent)]">
                          ({selectedMember.nickname})
                        </span>
                      )}
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      {selectedMember.yearAndMajor}
                    </p>
                  </div>

                  <div
                    style={{ animationDelay: "120ms" }}
                    className="space-y-1.5 border-t border-[var(--border-dark)] pt-4 animate-modal-content"
                  >
                    <h4 className="font-display text-xs font-semibold text-[var(--accent)]">
                      หน้าที่ความรับผิดชอบ
                    </h4>
                    <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                      {selectedMember.bio ||
                        "ปฏิบัติหน้าที่ร่วมขับเคลื่อนกิจกรรมและสวัสดิการนักศึกษาคณะวิทยาศาสตร์ ม.อ."}
                    </p>
                  </div>

                  {selectedMember.quote && (
                    <blockquote
                      style={{ animationDelay: "170ms" }}
                      className="border-t border-b border-[var(--border-dark)] py-3.5 text-sm italic text-slate-300 flex gap-3 animate-modal-content"
                    >
                      <Quote className="h-4 w-4 shrink-0 text-[var(--accent)] mt-0.5" />
                      <span>“{selectedMember.quote}”</span>
                    </blockquote>
                  )}

                  <div
                    style={{ animationDelay: "220ms" }}
                    className="pt-2 animate-modal-content"
                  >
                    <MemberContactActions
                      member={selectedMember}
                      copiedKey={copiedKey}
                      keyPrefix="modal"
                      onCopy={handleCopy}
                    />
                  </div>

                  {orderedVisibleMembers.length > 1 && selectedIndex >= 0 && (
                    <div className="pt-4 border-t border-[var(--border-dark)] flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={goPrevMember}
                        className="group inline-flex items-center gap-1.5 border border-[var(--border-dark)] bg-[var(--bg-surface)] px-3 py-1.5 font-display text-xs font-medium text-slate-200 hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.97] transition-[transform,border-color,color] duration-150"
                      >
                        <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-0.5" />
                        <span>คนก่อนหน้า</span>
                      </button>

                      <div className="flex items-center gap-2.5 font-mono text-xs text-slate-400">
                        <span>
                          {selectedIndex + 1} / {orderedVisibleMembers.length}
                        </span>
                        <span className="hidden sm:inline text-slate-500">
                          · ←/→ เปลี่ยนคน · ESC ปิด
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={goNextMember}
                        className="group inline-flex items-center gap-1.5 border border-[var(--border-dark)] bg-[var(--bg-surface)] px-3 py-1.5 font-display text-xs font-medium text-slate-200 hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.97] transition-[transform,border-color,color] duration-150"
                      >
                        <span>คนถัดไป</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
