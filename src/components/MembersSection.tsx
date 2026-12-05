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

  const showLeadFeature =
    !searchQuery.trim() &&
    activeDept === "ทั้งหมด" &&
    committeeList.length > 0;
  const leadMember = showLeadFeature ? committeeList[0] : null;
  const gridCommitteeMembers = showLeadFeature
    ? committeeList.slice(1)
    : committeeList;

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

  return (
    <section
      id="members"
      aria-label="ทำเนียบสโมสรนักศึกษา กรรมการและอนุกรรมการ"
      className="w-full bg-[var(--bg-paper)] text-[var(--ink-primary)] py-20 sm:py-28 border-t border-[var(--border-light)]"
    >
      <div className="mx-auto max-w-[1280px] w-full px-5 sm:px-8 lg:px-12 space-y-8 sm:space-y-10">
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2">
          <div className="max-w-2xl space-y-2.5">
            <ScrollReveal variant="clip-up">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.025em] text-[var(--ink-primary)]">
                ทำเนียบสโมสรนักศึกษา
              </h2>
            </ScrollReveal>
            <p className="text-sm sm:text-base text-[var(--ink-secondary)]">
              รู้จัก{" "}
              <strong className="font-semibold text-[var(--ink-primary)]">
                กรรมการสโมสรฯ
              </strong>{" "}
              และ{" "}
              <strong className="font-semibold text-[var(--ink-primary)]">
                อนุกรรมการ
              </strong>{" "}
              แต่ละฝ่าย กดที่ภาพเพื่อดูหน้าที่และช่องทางติดต่อโดยตรง
            </p>
          </div>

          <span className="font-display text-xs sm:text-sm font-medium text-[var(--ink-secondary)] shrink-0">
            ทั้งหมด {orderedVisibleMembers.length} คน
          </span>
        </ScrollReveal>

        <ScrollReveal
          variant="line-x"
          className="h-[1px] w-full bg-[var(--border-light)]"
        />

        {/* Segmented Group Switch + Search + Department Tabs */}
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

        {/* Museum Monograph Gallery */}
        {orderedVisibleMembers.length === 0 ? (
          <div className="border border-dashed border-[var(--border-light)] bg-[var(--bg-card)] p-12 text-center space-y-3">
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
            className="space-y-14 sm:space-y-16"
          >
            {/* Zone 1: Committee (Lead Monograph + Clean 4-Column Portrait Grid) */}
            {committeeList.length > 0 && (
              <div className="space-y-8 sm:space-y-10">
                <div className="flex items-center gap-4">
                  <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[var(--ink-primary)] shrink-0">
                    กรรมการสโมสรฯ
                  </h3>
                  <span
                    aria-hidden="true"
                    className="h-[1px] flex-1 bg-[var(--border-light)]"
                  />
                  <span className="font-display text-xs sm:text-sm text-[var(--ink-secondary)] shrink-0">
                    {committeeList.length} คน
                  </span>
                </div>

                {/* Lead Executive Monograph Strip */}
                {leadMember && (
                  <article className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10 items-center pb-10 border-b border-[var(--border-light)]">
                    <button
                      type="button"
                      onClick={() => openModal(leadMember)}
                      aria-label={`ดูรายละเอียดและช่องทางติดต่อของ ${leadMember.name}`}
                      className="group md:col-span-4 relative aspect-[4/5] w-full overflow-hidden bg-[var(--bg-ink)] border border-[var(--border-light)] text-left cursor-pointer transition-transform duration-200 ease-out hover:-translate-y-1"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 inset-x-0 z-10 h-[2px] bg-[var(--accent)] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"
                      />
                      <img
                        src={leadMember.imageUrl || FALLBACK_MEMBER_IMG}
                        alt={`${leadMember.name} (${leadMember.nickname}) - ${leadMember.role}`}
                        onError={(e) => {
                          if (
                            !e.currentTarget.src.endsWith(FALLBACK_MEMBER_IMG)
                          ) {
                            e.currentTarget.src = FALLBACK_MEMBER_IMG;
                          }
                        }}
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                      <span className="absolute bottom-0 right-0 z-10 flex h-10 w-10 items-center justify-center bg-[var(--accent)] text-[var(--ink-primary)] group-hover:bg-[var(--bg-ink)] group-hover:text-[var(--accent)] transition-colors duration-150">
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </button>

                    <div className="md:col-span-8 space-y-4 min-w-0 select-text">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="bg-[var(--accent)] px-2.5 py-1 font-display text-xs font-semibold text-[var(--ink-primary)]">
                          {leadMember.role}
                        </span>
                        <span className="font-display text-xs sm:text-sm text-[var(--ink-secondary)]">
                          {leadMember.department}
                        </span>
                      </div>

                      <h4 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.02em] text-[var(--ink-primary)] leading-tight">
                        {leadMember.name}
                        {leadMember.nickname && (
                          <span className="ml-2 text-lg sm:text-xl font-medium text-[var(--ink-secondary)]">
                            ({leadMember.nickname})
                          </span>
                        )}
                      </h4>

                      <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
                        {leadMember.yearAndMajor}
                      </p>

                      {leadMember.bio && (
                        <p className="max-w-[56ch] text-sm sm:text-base text-[var(--ink-primary)]/85 leading-relaxed">
                          {leadMember.bio}
                        </p>
                      )}

                      {leadMember.quote && (
                        <blockquote className="border-l-2 border-[var(--accent)] pl-3.5 text-sm italic text-[var(--ink-secondary)]">
                          “{leadMember.quote}”
                        </blockquote>
                      )}

                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => openModal(leadMember)}
                          className="group inline-flex items-center gap-2 bg-[var(--bg-ink)] px-4 py-2.5 font-display text-xs sm:text-sm font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--ink-primary)] active:scale-[0.98] transition-[transform,background-color,color] duration-150"
                        >
                          <span>ดูหน้าที่และช่องทางติดต่อ</span>
                          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                )}

                {/* Committee Uncluttered 4-Column Portrait Grid */}
                {gridCommitteeMembers.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-[repeat(4,minmax(0,1fr))] gap-x-5 gap-y-8 sm:gap-x-6 sm:gap-y-10">
                    {gridCommitteeMembers.map((member, index) => (
                      <article
                        key={member.id}
                        style={{ animationDelay: `${Math.min(index, 7) * 40}ms` }}
                        className="group min-w-0 flex flex-col animate-card-swap"
                      >
                        <button
                          type="button"
                          onClick={() => openModal(member)}
                          aria-label={`ดูรายละเอียดและช่องทางติดต่อของ ${member.name}`}
                          className="relative aspect-[4/5] w-full overflow-hidden bg-[var(--bg-ink)] border border-[var(--border-light)] text-left cursor-pointer transition-transform duration-200 ease-out group-hover:-translate-y-1.5"
                        >
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-0 inset-x-0 z-10 h-[2px] bg-[var(--accent)] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"
                          />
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
                            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.045]"
                          />

                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[var(--bg-ink)]/75 via-[var(--bg-ink)]/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                          />

                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute bottom-2.5 left-3 z-10 font-display text-xs font-medium text-[var(--ink-on-dark)] opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-[transform,opacity] duration-200 ease-out"
                          >
                            ดูโปรไฟล์
                          </span>

                          <span className="absolute bottom-0 right-0 z-10 flex h-9 w-9 items-center justify-center bg-[var(--accent)] text-[var(--ink-primary)] group-hover:bg-[var(--bg-ink)] group-hover:text-[var(--accent)] transition-colors duration-150">
                            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </span>
                        </button>

                        <div className="pt-3.5 space-y-1 select-text min-w-0">
                          <p className="border-l-2 border-[var(--accent)] pl-2 font-display text-xs font-semibold text-[var(--ink-primary)]">
                            {member.role}
                          </p>

                          <h4 className="pt-0.5 font-display text-base sm:text-lg font-bold text-[var(--ink-primary)] leading-snug">
                            {member.name}
                            {member.nickname && (
                              <span className="ml-1.5 text-sm font-medium text-[var(--ink-secondary)]">
                                ({member.nickname})
                              </span>
                            )}
                          </h4>

                          <p className="text-xs text-[var(--ink-secondary)] truncate">
                            {member.department}
                          </p>
                          <p className="text-xs text-[var(--ink-secondary)]/80">
                            {member.yearAndMajor}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Zone 2: Subcommittee Hairline Architectural Ledger */}
            {subcommitteeList.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[var(--ink-primary)] shrink-0">
                    อนุกรรมการ
                  </h3>
                  <span
                    aria-hidden="true"
                    className="h-[1px] flex-1 bg-[var(--border-light)]"
                  />
                  <span className="font-display text-xs sm:text-sm text-[var(--ink-secondary)] shrink-0">
                    {subcommitteeList.length} คน
                  </span>
                </div>

                <div className="border-y border-[var(--border-light)] divide-y divide-[var(--border-light)]">
                  {subcommitteeList.map((member, index) => (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => openModal(member)}
                      aria-label={`ดูรายละเอียดและช่องทางติดต่อของ ${member.name}`}
                      style={{ animationDelay: `${Math.min(index, 7) * 30}ms` }}
                      className="group w-full grid grid-cols-[auto_minmax(0,1fr)_auto] md:grid-cols-[auto_minmax(0,1.25fr)_minmax(0,0.9fr)_minmax(0,0.9fr)_auto] items-center gap-4 sm:gap-6 py-4 px-2 sm:px-3 text-left hover:bg-[var(--bg-card)]/80 transition-colors duration-150 animate-card-swap"
                    >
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
                        className="h-14 w-12 shrink-0 border border-[var(--border-light)] bg-[var(--bg-ink)] object-cover"
                      />

                      <div className="min-w-0">
                        <p className="font-display text-sm sm:text-base font-bold text-[var(--ink-primary)] leading-snug truncate">
                          {member.name}
                          {member.nickname && (
                            <span className="ml-1.5 text-xs sm:text-sm font-medium text-[var(--ink-secondary)]">
                              ({member.nickname})
                            </span>
                          )}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--ink-secondary)] truncate">
                          {member.yearAndMajor}
                        </p>
                        <p className="mt-1 md:hidden font-display text-xs font-medium text-[var(--ink-primary)] truncate">
                          {member.role} — {member.department}
                        </p>
                      </div>

                      <div className="hidden md:block min-w-0">
                        <p className="font-display text-sm font-semibold text-[var(--ink-primary)] truncate">
                          {member.role}
                        </p>
                      </div>

                      <div className="hidden md:block min-w-0">
                        <p className="font-display text-xs sm:text-sm text-[var(--ink-secondary)] truncate">
                          {member.department}
                        </p>
                      </div>

                      <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-[var(--accent)] text-[var(--ink-primary)] group-hover:bg-[var(--bg-ink)] group-hover:text-[var(--accent)] transition-colors duration-150">
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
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
            className={`relative w-full max-w-4xl max-h-[90vh] flex flex-col border border-white/20 bg-[var(--bg-ink)] text-[var(--ink-on-dark)] shadow-[0_32px_90px_rgba(0,0,0,0.8)] select-text ${
              closingModal ? "animate-modal-panel-out" : "animate-modal-panel"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Architectural #FFE600 Corner Ticks */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-[1px] -left-[1px] z-20 h-3 w-3 border-t-2 border-l-2 border-[var(--accent)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[1px] -left-[1px] z-20 h-3 w-3 border-b-2 border-l-2 border-[var(--accent)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[1px] -right-[1px] z-20 h-3 w-3 border-b-2 border-r-2 border-[var(--accent)]"
            />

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
              <div className="md:col-span-5 bg-[#06080D] border-b md:border-b-0 md:border-r border-[var(--border-dark)] flex items-center justify-center p-4 sm:p-5 md:p-6">
                <div className="aspect-[4/5] w-full max-w-[290px] md:max-w-none overflow-hidden border border-[var(--border-dark)] bg-[var(--bg-surface)]">
                  <img
                    src={selectedMember.imageUrl || FALLBACK_MEMBER_IMG}
                    alt={selectedMember.name}
                    onError={(e) => {
                      if (!e.currentTarget.src.endsWith(FALLBACK_MEMBER_IMG)) {
                        e.currentTarget.src = FALLBACK_MEMBER_IMG;
                      }
                    }}
                    className={`h-full w-full animate-modal-media ${
                      (selectedMember.imageUrl || FALLBACK_MEMBER_IMG)
                        .toLowerCase()
                        .endsWith(".svg")
                        ? "object-contain"
                        : "object-cover object-top"
                    }`}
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
                        className="group sm:col-span-2 flex items-center justify-between gap-3 border border-[var(--accent)]/50 bg-[var(--accent)]/10 px-3.5 py-2.5 text-left text-xs sm:text-sm text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--ink-primary)] active:scale-[0.98] transition-[transform,background-color,color] duration-150"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <MessageCircle className="h-4 w-4 shrink-0" />
                          <span className="font-mono break-all">
                            LINE: {selectedMember.contacts.line}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 shrink-0 font-display text-xs font-semibold">
                          {copiedKey === "line" ? (
                            <>
                              <Check className="h-4 w-4 animate-copy-pop" />
                              <span>คัดลอกแล้ว</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 opacity-80" />
                              <span>คัดลอก</span>
                            </>
                          )}
                        </span>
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
                        className="group sm:col-span-2 flex items-center justify-between gap-2 border border-[var(--border-dark)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs sm:text-sm text-white hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.98] transition-[transform,border-color,color] duration-150"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <Mail className="h-4 w-4 shrink-0" />
                          <span className="font-mono text-xs sm:text-sm break-all">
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
                  <div className="pt-4 border-t border-[var(--border-dark)] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={goPrevMember}
                        className="group inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 border border-[var(--border-dark)] bg-[var(--bg-surface)] px-3 py-2 font-display text-xs font-medium text-slate-200 hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.97] transition-[transform,border-color,color] duration-150"
                      >
                        <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-0.5" />
                        <span>คนก่อนหน้า</span>
                      </button>

                      <span className="font-mono text-xs font-medium text-slate-300 shrink-0">
                        {selectedIndex + 1} / {orderedVisibleMembers.length}
                      </span>

                      <button
                        type="button"
                        onClick={goNextMember}
                        className="group inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 border border-[var(--border-dark)] bg-[var(--bg-surface)] px-3 py-2 font-display text-xs font-medium text-slate-200 hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.97] transition-[transform,border-color,color] duration-150"
                      >
                        <span>คนถัดไป</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                      </button>
                    </div>

                    <p className="hidden sm:block text-center font-mono text-[11px] text-slate-500">
                      ใช้ปุ่ม ← / → เพื่อเปลี่ยนคน · กด ESC เพื่อปิด
                    </p>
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
