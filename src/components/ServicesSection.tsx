"use client";

import React, { useMemo, useState } from "react";
import { ArrowUpRight, Globe, Search, Star } from "lucide-react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { ServiceStatus, ServiceWebsite } from "@/types/hub";

interface ServicesSectionProps {
  services: ServiceWebsite[];
}

const FALLBACK_SERVICE_IMG = "/assets/services/service-1.svg";

function getStatusBadge(status: ServiceStatus) {
  switch (status) {
    case "active":
      return {
        label: "เปิดใช้งาน",
        className: "border-[#FFE600]/45 bg-[#080B11]/90 text-[#FFE600]",
      };
    case "coming_soon":
      return {
        label: "เร็วๆ นี้",
        className: "border-white/25 bg-[#080B11]/90 text-slate-200",
      };
    case "maintenance":
      return {
        label: "ปิดปรับปรุง",
        className: "border-rose-400/40 bg-[#080B11]/90 text-rose-200",
      };
  }
}

export function ServicesSection({ services }: ServicesSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("ทั้งหมด");
  const [searchQuery, setSearchQuery] = useState("");

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(services.map((s) => s.category).filter(Boolean))
    );
    return ["ทั้งหมด", ...unique];
  }, [services]);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return services.filter((srv) => {
      const matchCat =
        selectedCategory === "ทั้งหมด" || srv.category === selectedCategory;
      const matchSearch =
        !q ||
        srv.title.toLowerCase().includes(q) ||
        srv.description.toLowerCase().includes(q) ||
        srv.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [services, selectedCategory, searchQuery]);

  return (
    <section
      id="services"
      aria-label="เว็บไซต์บริการของทางสโมสร"
      className="relative overflow-hidden w-full bg-[var(--bg-ink)] text-[var(--ink-on-dark)] py-20 sm:py-28 border-t border-[var(--border-dark)]"
    >
      {/* Subtle Dome Pavilion Architectural Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute -top-6 right-0 w-[420px] sm:w-[560px] lg:w-[680px] opacity-[0.07]"
      >
        <img
          src="/assets/dome-blueprint.png"
          alt=""
          className="w-full h-auto object-contain invert"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1280px] w-full px-5 sm:px-8 lg:px-12 space-y-8 sm:space-y-10">
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2">
          <div className="max-w-2xl space-y-2.5">
            <ScrollReveal variant="clip-up">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.025em] text-white">
                เว็บไซต์บริการของทางสโมสร
              </h2>
            </ScrollReveal>
            <p className="text-sm sm:text-base text-[var(--ink-on-dark-muted)]">
              ศูนย์รวมเว็บแอปและระบบบริการออนไลน์สำหรับนักศึกษาคณะวิทยาศาสตร์ ม.อ.
              อัปเดตและจัดการได้จากระบบหลังบ้าน
            </p>
          </div>

          <span className="font-display text-xs sm:text-sm text-slate-300 shrink-0">
            แสดง {filteredServices.length} จาก {services.length} บริการ
          </span>
        </ScrollReveal>

        <ScrollReveal
          variant="line-x"
          className="h-[1px] w-full bg-[var(--border-dark)]"
        />

        {/* Category Filter + Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex overflow-x-auto no-scrollbar max-w-full sm:flex-wrap gap-2 pr-3 pb-1 sm:pr-0 sm:pb-0">
            {categories.map((cat) => {
              const active = cat === selectedCategory;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 px-3 py-1.5 font-display text-xs border active:scale-[0.97] transition-[transform,background-color,color,border-color] duration-150 ${
                    active
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--ink-primary)] font-semibold"
                      : "border-[var(--border-dark)] bg-[var(--bg-surface)] text-slate-300 hover:border-white/50 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72 shrink-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="search"
              aria-label="ค้นหาบริการหรือเว็บไซต์"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาเว็บไซต์บริการ..."
              className="w-full border border-[var(--border-dark)] bg-[var(--bg-surface)] pl-9 pr-3 py-2 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:border-[var(--accent)] focus:outline-none transition-colors duration-200"
            />
          </div>
        </div>

        {/* Services Bento Grid */}
        {filteredServices.length === 0 ? (
          <div className="border border-dashed border-white/20 bg-[var(--bg-surface)] p-12 text-center space-y-3">
            <Globe className="mx-auto h-8 w-8 text-slate-500" />
            <p className="text-slate-300">
              ไม่พบเว็บไซต์บริการที่ตรงกับคำค้นหาหรือหมวดหมู่ที่เลือก
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("ทั้งหมด");
                setSearchQuery("");
              }}
              className="border border-[var(--accent)]/50 bg-[var(--accent)]/10 px-4 py-2 font-display text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--ink-primary)] active:scale-[0.97] transition-[transform,background-color,color] duration-150"
            >
              ล้างตัวกรองทั้งหมด
            </button>
          </div>
        ) : (
          <div
            key={selectedCategory}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredServices.map((service, index) => {
              const statusBadge = getStatusBadge(service.status);
              const isMaintenance = service.status === "maintenance";
              const isComingSoon = service.status === "coming_soon";
              return (
                <article
                  key={service.id}
                  style={{ animationDelay: `${Math.min(index, 5) * 50}ms` }}
                  className={`group relative min-w-0 flex flex-col border border-[var(--border-dark)] bg-[var(--bg-surface)] hover:border-white/30 hover:-translate-y-1 transition-[transform,border-color] duration-200 animate-card-swap ${
                    service.featured ? "border-t-2 border-t-[var(--accent)]" : ""
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 inset-x-0 z-10 h-[2px] bg-[var(--accent)] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"
                  />
                  {/* Preview Cover */}
                  <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-[var(--bg-ink)] border-b border-[var(--border-dark)]">
                    <img
                      src={service.imageUrl || FALLBACK_SERVICE_IMG}
                      alt={service.title}
                      onError={(e) => {
                        if (!e.currentTarget.src.endsWith(FALLBACK_SERVICE_IMG)) {
                          e.currentTarget.src = FALLBACK_SERVICE_IMG;
                        }
                      }}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />

                    <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span className="border border-white/20 bg-[#080B11]/90 px-2.5 py-1 font-display text-[11px] text-slate-200 truncate max-w-full">
                          {service.category}
                        </span>
                        {service.featured && (
                          <span className="inline-flex items-center gap-1 bg-[var(--accent)] px-2 py-1 font-display text-[11px] font-semibold text-[var(--ink-primary)] shrink-0">
                            <Star className="h-3 w-3 fill-[var(--ink-primary)]" />
                            <span>แนะนำ</span>
                          </span>
                        )}
                      </div>

                      <span
                        className={`shrink-0 border px-2.5 py-1 font-display text-[11px] font-medium ${statusBadge.className}`}
                      >
                        {statusBadge.label}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4 select-text min-w-0">
                    <div className="space-y-2">
                      <h3 className="font-display text-lg font-bold text-white leading-snug">
                        {service.title}
                      </h3>
                      <p className="text-sm text-[var(--ink-on-dark-muted)] leading-relaxed">
                        {service.description}
                      </p>
                    </div>

                    <div className="pt-3.5 border-t border-[var(--border-dark)] flex items-center justify-between gap-3">
                      <span className="font-mono text-[11px] text-slate-400 truncate">
                        {service.url.replace(/^https?:\/\//, "")}
                      </span>

                      {isMaintenance ? (
                        <span className="shrink-0 border border-[var(--border-dark)] bg-[var(--bg-ink)] px-3 py-2 font-display text-xs text-slate-400 cursor-not-allowed">
                          ปิดปรับปรุง
                        </span>
                      ) : isComingSoon ? (
                        <span className="shrink-0 border border-[var(--border-dark)] bg-[var(--bg-ink)] px-3 py-2 font-display text-xs text-slate-300 cursor-not-allowed">
                          เร็วๆ นี้
                        </span>
                      ) : (
                        <a
                          href={service.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group/cta inline-flex shrink-0 items-center gap-2 bg-[var(--accent)] px-3.5 py-2 font-display text-xs font-semibold text-[var(--ink-primary)] hover:bg-white active:scale-[0.98] transition-[transform,background-color] duration-150"
                        >
                          <span>เข้าสู่เว็บไซต์</span>
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
