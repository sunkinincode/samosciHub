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
  LayoutGrid,
  List,
  Mail,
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

function ContactBadges({ member }: { member: Member }) {
  const { line, instagram, facebook, email } = member.contacts;
  const hasAny = Boolean(line || instagram || facebook || email);
  if (!hasAny) {
    return (
      <span className="font-mono text-[10px] text-[var(--ink-secondary)]">
        สโมสรกลาง
      </span>
    );
  }
  return (
    <div className="flex items-center gap-1.5 text-[var(--ink-secondary)]">
      {line && (
        <span
          title={`LINE: ${line}`}
          className="inline-flex h-6 w-6 items-center justify-center border border-[var(--border-light)] bg-[var(--bg-paper)] text-[var(--ink-primary)]"
        >
          <MessageCircle className="h-3 w-3" />
        </span>
      )}
      {instagram && (
        <span
          title="Instagram"
          className="inline-flex h-6 w-6 items-center justify-center border border-[var(--border-light)] bg-[var(--bg-paper)] text-[var(--ink-primary)]"
        >
          <Instagram className="h-3 w-3" />
        </span>
      )}
      {facebook && (
        <span
          title="Facebook"
          className="inline-flex h-6 w-6 items-center justify-center border border-[var(--border-light)] bg-[var(--bg-paper)] text-[var(--ink-primary)]"
        >
          <Share2 className="h-3 w-3" />
        </span>
      )}
      {email && (
        <span
          title={email}
          className="inline-flex h-6 w-6 items-center justify-center border border-[var(--border-light)] bg-[var(--bg-paper)] text-[var(--ink-primary)]"
        >
          <Mail className="h-3 w-3" />
        </span>
      )}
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
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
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
    () =>
      filteredMembers.filter((m) => getMemberGroup(m) === "committee"),
    [filteredMembers]
  );

  const subcommitteeList = useMemo(
    () =>
      filteredMembers.filter((m) => getMemberGroup(m) === "subcommittee"),
    [filteredMembers]
  );

  const orderedVisibleMembers = useMemo(
    () => [...committeeList, ...subcommitteeList],
    [committeeList, subcommitteeList]
  );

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
    setCopiedKey(null);
    setSelectedMember(orderedVisibleMembers[prevIdx]);
  }, [orderedVisibleMembers, selectedIndex]);

  const goNextMember = useCallback(() => {
    if (orderedVisibleMembers.length <= 1 || selectedIndex < 0) return;
    const nextIdx = (selectedIndex + 1) % orderedVisibleMembers.length;
    setCopiedKey(null);
    setSelectedMember(orderedVisibleMembers[nextIdx]);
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

  const memberZones = [
    {
      id: "committee" as const,
      code: "01",
      title: "คณะกรรมการสโมสรนักศึกษา",
      subtitle: "บริหารงาน กำกับนโยบาย และขับเคลื่อนกิจกรรมสโมสรฯ",
      list: committeeList,
      isSub: false,
    },
    {
      id: "subcommittee" as const,
      code: "02",
      title: "คณะอนุกรรมการประจำฝ่าย",
      subtitle: "ร่วมปฏิบัติงาน สนับสนุนโครงการ และประสานงานเฉพาะฝ่าย",
      list: subcommitteeList,
      isSub: true,
    },
  ].filter((zone) => zone.list.length > 0);

  return (
    <section
      id="members"
      aria-label="ทำเนียบสโมสรนักศึกษา กรรมการและอนุกรรมการ"
      className="w-full bg-[var(--bg-paper)] bg-architectural-grid text-[var(--ink-primary)] py-20 sm:py-28 border-t border-[var(--border-light)]"
    >
      <div className="mx-auto max-w-[1280px] w-full px-5 sm:px-8 lg:px-12 space-y-8 sm:space-y-10">
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-wider text-[var(--ink-secondary)]">
              <span className="h-2 w-2 bg-[var(--accent)] border border-[var(--ink-primary)]" />
              <span>03 · SAMO SCI 69 · DIRECTORY</span>
            </div>
            <ScrollReveal variant="clip-up">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.025em] text-[var(--ink-primary)]">
                ทำเนียบสโมสรนักศึกษา
              </h2>
            </ScrollReveal>
            <p className="text-sm sm:text-base text-[var(--ink-secondary)]">
              แบ่งสัดส่วนชัดเจนระหว่าง{" "}
              <strong className="font-semibold text-[var(--ink-primary)]">
                กรรมการสโมสรฯ
              </strong>{" "}
              และ{" "}
              <strong className="font-semibold text-[var(--ink-primary)]">
                อนุกรรมการ
              </strong>{" "}
              กดที่บัตรเพื่อดูบทบาทเต็มและช่องทางติดต่อโดยตรง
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

        {/* Segmented Group Switch + View Switcher + Search + Department Tabs */}
        <div className="space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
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

            <div className="flex items-center gap-2.5 w-full lg:w-auto">
              <div className="relative flex-1 lg:w-72">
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

              <div
                role="group"
                aria-label="สลับมุมมองทำเนียบ"
                className="inline-flex shrink-0 border border-[var(--border-light)] bg-[var(--bg-card)] divide-x divide-black/15"
              >
                <button
                  type="button"
                  aria-pressed={viewMode === "grid"}
                  aria-label="มุมมองการ์ด"
                  title="มุมมองการ์ด"
                  onClick={() => setViewMode("grid")}
                  className={`flex h-9 w-9 items-center justify-center transition-colors duration-150 ${
                    viewMode === "grid"
                      ? "bg-[var(--bg-ink)] text-[var(--accent)]"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === "list"}
                  aria-label="มุมมองรายชื่อ"
                  title="มุมมองรายชื่อ"
                  onClick={() => setViewMode("list")}
                  className={`flex h-9 w-9 items-center justify-center transition-colors duration-150 ${
                    viewMode === "list"
                      ? "bg-[var(--bg-ink)] text-[var(--accent)]"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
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

        {/* 2-Zone Editorial Directory (01 กรรมการสโมสรฯ / 02 อนุกรรมการ) */}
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
            key={`${activeGroup}-${activeDept}-${viewMode}`}
            className="space-y-12 sm:space-y-14"
          >
            {memberZones.map((zone) => (
              <div key={zone.id} className="space-y-5">
                {/* Zone Header */}
                <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border-light)] pb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center font-mono text-xs font-bold ${
                        zone.isSub
                          ? "bg-[var(--bg-ink)] text-[var(--accent)]"
                          : "bg-[var(--accent)] text-[var(--ink-primary)] border border-[var(--ink-primary)]"
                      }`}
                    >
                      {zone.code}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--ink-primary)] leading-tight">
                        {zone.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
                        {zone.subtitle}
                      </p>
                    </div>
                  </div>

                  <span className="border border-[var(--border-light)] bg-[var(--bg-card)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--ink-primary)]">
                    {zone.list.length} คน
                  </span>
                </div>

                {viewMode === "grid" ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
                    {zone.list.map((member, index) => (
                      <article
                        key={member.id}
                        style={{ animationDelay: `${Math.min(index, 7) * 40}ms` }}
                        className="group min-w-0 flex flex-col border border-[var(--border-light)] bg-[var(--bg-card)] hover:border-[var(--ink-primary)] hover:-translate-y-1 transition-[transform,border-color] duration-200 animate-card-swap"
                      >
                        {/* Architectural Portrait + Hover Reveal Drawer */}
                        <button
                          type="button"
                          onClick={() => openModal(member)}
                          aria-label={`ดูรายละเอียดและช่องทางติดต่อของ ${member.name}`}
                          className="relative aspect-[4/5] w-full overflow-hidden bg-[var(--bg-ink)] border-b border-[var(--border-light)] text-left cursor-pointer"
                        >
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-0 inset-x-0 z-10 h-[2px] bg-[var(--accent)] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"
                          />

                          <span className="absolute top-2.5 left-2.5 z-10 border border-white/20 bg-[#080B11]/85 px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--accent)]">
                            #{String(index + 1).padStart(2, "0")}
                          </span>

                          <img
                            src={member.imageUrl || FALLBACK_MEMBER_IMG}
                            alt={`${member.name} (${member.nickname}) - ${member.role}`}
                            onError={(e) => {
                              if (!e.currentTarget.src.endsWith(FALLBACK_MEMBER_IMG)) {
                                e.currentTarget.src = FALLBACK_MEMBER_IMG;
                              }
                            }}
                            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                          />

                          {/* Hover Quote / CTA Reveal Drawer */}
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-[#080B11]/92 border-t border-[var(--accent)]/60 px-3.5 py-2.5 pr-12 translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-[transform,opacity] duration-300 ease-out">
                            <p className="font-display text-[11px] leading-snug text-white line-clamp-2">
                              {member.quote
                                ? `“${member.quote}”`
                                : "กดเพื่อดูหน้าที่รับผิดชอบและช่องทางติดต่อ"}
                            </p>
                          </div>

                          <span className="absolute bottom-0 right-0 z-20 flex h-9 w-9 items-center justify-center bg-[var(--accent)] text-[var(--ink-primary)] group-hover:bg-[var(--bg-ink)] group-hover:text-[var(--accent)] transition-colors duration-150">
                            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </span>
                        </button>

                        {/* Architectural ID Card Body */}
                        <div className="p-4 flex-1 flex flex-col justify-between gap-3 select-text min-w-0">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`px-2 py-0.5 font-display text-[11px] font-semibold ${
                                  zone.isSub
                                    ? "border border-[var(--border-light)] bg-[var(--bg-paper)] text-[var(--ink-primary)]"
                                    : "bg-[var(--accent)] text-[var(--ink-primary)]"
                                }`}
                              >
                                {member.role}
                              </span>
                              <span className="text-[11px] text-[var(--ink-secondary)] truncate">
                                {member.department}
                              </span>
                            </div>

                            <h4 className="font-display text-base sm:text-lg font-bold text-[var(--ink-primary)] leading-snug">
                              {member.name}
                              {member.nickname && (
                                <span className="ml-1.5 text-sm font-medium text-[var(--ink-secondary)]">
                                  ({member.nickname})
                                </span>
                              )}
                            </h4>

                            <p className="text-xs text-[var(--ink-secondary)]">
                              {member.yearAndMajor}
                            </p>

                            {member.bio && (
                              <p className="pt-1 text-xs text-[var(--ink-primary)]/80 leading-relaxed line-clamp-2">
                                {member.bio}
                              </p>
                            )}
                          </div>

                          <div className="pt-2.5 border-t border-[var(--border-light)] flex items-center justify-between gap-2">
                            <ContactBadges member={member} />
                            <button
                              type="button"
                              onClick={() => openModal(member)}
                              className="font-mono text-[11px] font-semibold text-[var(--ink-primary)] hover:underline underline-offset-4 shrink-0"
                            >
                              รายละเอียด ↗
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="border border-[var(--border-light)] bg-[var(--bg-card)] divide-y divide-[var(--border-light)]">
                    {zone.list.map((member, index) => (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => openModal(member)}
                        style={{ animationDelay: `${Math.min(index, 7) * 25}ms` }}
                        className="group w-full p-3.5 sm:p-4 flex items-center justify-between gap-3 sm:gap-4 text-left hover:bg-[var(--bg-paper)] transition-colors duration-150 animate-card-swap"
                      >
                        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                          <span className="hidden sm:inline-flex w-7 shrink-0 font-mono text-xs font-bold text-[var(--ink-secondary)]">
                            #{String(index + 1).padStart(2, "0")}
                          </span>
                          <img
                            src={member.imageUrl || FALLBACK_MEMBER_IMG}
                            alt={`${member.name} (${member.nickname})`}
                            onError={(e) => {
                              if (!e.currentTarget.src.endsWith(FALLBACK_MEMBER_IMG)) {
                                e.currentTarget.src = FALLBACK_MEMBER_IMG;
                              }
                            }}
                            className="h-14 w-12 shrink-0 border border-[var(--border-light)] bg-[var(--bg-ink)] object-cover"
                          />
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`px-2 py-0.5 font-display text-[11px] font-semibold ${
                                  zone.isSub
                                    ? "border border-[var(--border-light)] bg-[var(--bg-paper)] text-[var(--ink-primary)]"
                                    : "bg-[var(--accent)] text-[var(--ink-primary)]"
                                }`}
                              >
                                {member.role}
                              </span>
                              <span className="text-xs text-[var(--ink-secondary)] truncate">
                                {member.department}
                              </span>
                            </div>
                            <p className="font-display text-sm sm:text-base font-bold text-[var(--ink-primary)] truncate">
                              {member.name}
                              {member.nickname && (
                                <span className="ml-1.5 text-xs sm:text-sm font-medium text-[var(--ink-secondary)]">
                                  ({member.nickname})
                                </span>
                              )}
                            </p>
                            {member.bio && (
                              <p className="hidden md:block text-xs text-[var(--ink-secondary)] truncate max-w-2xl">
                                {member.bio}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="hidden sm:block">
                            <ContactBadges member={member} />
                          </div>
                          <span className="flex h-9 w-9 items-center justify-center bg-[var(--accent)] text-[var(--ink-primary)] group-hover:bg-[var(--bg-ink)] group-hover:text-[var(--accent)] transition-colors duration-150">
                            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Interactive Member Detail & Contact Modal */}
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
                      if (!e.currentTarget.src.endsWith(FALLBACK_MEMBER_IMG)) {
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
                  className="pt-2 space-y-3 animate-modal-content"
                >
                  <h4 className="font-display text-xs font-semibold text-slate-300">
                    ช่องทางติดต่อส่วนตัว
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {selectedMember.contacts.line && (
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(selectedMember.contacts.line!, "line")
                        }
                        className="group flex items-center justify-between gap-2 border border-[var(--accent)]/50 bg-[var(--accent)]/10 px-3.5 py-2.5 text-left text-xs sm:text-sm text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--ink-primary)] active:scale-[0.98] transition-[transform,background-color,color] duration-150"
                      >
                        <span className="flex items-center gap-2 truncate">
                          <MessageCircle className="h-4 w-4 shrink-0" />
                          <span className="font-mono truncate">
                            LINE: {selectedMember.contacts.line}
                          </span>
                        </span>
                        {copiedKey === "line" ? (
                          <Check className="h-4 w-4 shrink-0 animate-copy-pop" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 shrink-0 opacity-75" />
                        )}
                      </button>
                    )}

                    {selectedMember.contacts.instagram && (
                      <a
                        href={
                          selectedMember.contacts.instagram.startsWith("http")
                            ? selectedMember.contacts.instagram
                            : `https://instagram.com/${selectedMember.contacts.instagram.replace(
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

                    {selectedMember.contacts.facebook && (
                      <a
                        href={
                          selectedMember.contacts.facebook.startsWith("http")
                            ? selectedMember.contacts.facebook
                            : `https://facebook.com/${selectedMember.contacts.facebook}`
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

                    {selectedMember.contacts.email && (
                      <a
                        href={`mailto:${selectedMember.contacts.email}`}
                        className="group flex items-center justify-between gap-2 border border-[var(--border-dark)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs sm:text-sm text-white hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.98] transition-[transform,border-color,color] duration-150"
                      >
                        <span className="flex items-center gap-2 truncate">
                          <Mail className="h-4 w-4 shrink-0" />
                          <span className="truncate">
                            {selectedMember.contacts.email}
                          </span>
                        </span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    )}
                  </div>

                  {!selectedMember.contacts.line &&
                    !selectedMember.contacts.instagram &&
                    !selectedMember.contacts.facebook &&
                    !selectedMember.contacts.email && (
                      <p className="text-xs text-slate-400">
                        ยังไม่ได้ระบุช่องทางติดต่อส่วนตัว สามารถติดต่อผ่านช่องทางกลางของสโมสรในส่วนท้ายได้
                      </p>
                    )}
                  <span className="sr-only" role="status" aria-live="polite">
                    {copiedKey ? "คัดลอกข้อมูลติดต่อเรียบร้อยแล้ว" : ""}
                  </span>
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
