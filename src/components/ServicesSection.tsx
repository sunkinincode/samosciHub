"use client";

import React, { useMemo, useState } from "react";
import { ArrowUpRight, Globe, Search, Star } from "lucide-react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { ServiceStatus, ServiceWebsite } from "@/types/hub";

interface ServicesSectionProps {
  services: ServiceWebsite[];
  isActive?: boolean;
}

const FALLBACK_SERVICE_IMG = "/assets/services/service-1.svg";

function getStatusBadge(status: ServiceStatus) {
  switch (status) {
    case "active":
      return {
        label: "เปิดใช้งาน",
        className: "border-[#FFE600]/45 bg-[#FFE600]/15 text-[#FFE600]",
      };
    case "coming_soon":
      return {
        label: "เร็วๆ นี้",
        className: "border-white/25 bg-white/10 text-slate-200",
      };
    case "maintenance":
      return {
        label: "ปิดปรับปรุง",
        className: "border-rose-400/40 bg-rose-500/15 text-rose-200",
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
      className="w-full bg-[#080B11] text-white py-20 sm:py-24 lg:py-28 px-5 sm:px-10 lg:px-14 border-t border-white/15"
    >
      <div className="mx-auto max-w-[1360px] w-full space-y-6 sm:space-y-8">
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/15 pb-5">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-xs tracking-widest text-[#FFE600] uppercase">
              04 / 05 · CLUB SERVICES
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.025em] text-white">
              เว็บไซต์บริการของทางสโมสร
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              ศูนย์รวมเว็บแอปและระบบบริการออนไลน์สำหรับนักศึกษาคณะวิทยาศาสตร์ ม.อ.
              พร้อมอัปเดตและเพิ่มบริการใหม่ ๆ ผ่านระบบหลังบ้านได้ตลอดเวลา
            </p>
          </div>

          <span className="font-mono text-xs text-slate-300 border border-white/15 bg-[#0D131F] px-3 py-1.5 shrink-0 w-fit">
            แสดง {filteredServices.length} จาก {services.length} บริการ
          </span>
        </ScrollReveal>

        {/* Category Filter + Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex overflow-x-auto no-scrollbar max-w-full sm:flex-wrap gap-1.5 pr-3 pb-1 sm:pr-0 sm:pb-0">
            {categories.map((cat) => {
              const active = cat === selectedCategory;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 px-3 py-1.5 text-xs font-medium border active:scale-[0.97] transition-all duration-150 ${
                    active
                      ? "border-[#FFE600] bg-[#FFE600] text-[#080B11] font-semibold"
                      : "border-white/15 bg-[#0D131F] text-slate-300 hover:border-white/50 hover:text-white"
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
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาเว็บไซต์บริการ..."
              className="w-full border border-white/20 bg-[#0D131F] pl-9 pr-3 py-2 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:border-[#FFE600] focus:outline-none transition-colors duration-200"
            />
          </div>
        </div>

        {/* Full Services Bento Grid */}
        {filteredServices.length === 0 ? (
          <div className="border border-dashed border-white/20 bg-[#0D131F] p-12 text-center space-y-3">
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
              className="border border-[#FFE600]/45 bg-[#FFE600]/10 px-4 py-2 text-xs font-medium text-[#FFE600] hover:bg-[#FFE600] hover:text-[#080B11] active:scale-[0.97] transition-all duration-150"
            >
              ล้างตัวกรองทั้งหมด
            </button>
          </div>
        ) : (
          <div
            key={selectedCategory}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-white/15"
          >
            {filteredServices.map((service, index) => {
              const statusBadge = getStatusBadge(service.status);
              const isMaintenance = service.status === "maintenance";
              return (
                <article
                  key={service.id}
                  style={{ animationDelay: `${Math.min(index, 5) * 50}ms` }}
                  className={`group relative flex flex-col border-r border-b border-white/15 bg-[#0D131F] hover:bg-[#111A2B] hover:-translate-y-0.5 transition-[transform,background-color] duration-200 animate-card-swap ${
                    service.featured ? "border-t-2 border-t-[#FFE600]" : ""
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 inset-x-0 z-10 h-[2px] bg-[#FFE600] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"
                  />

                  {/* Preview Cover */}
                  <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-[#080B11] border-b border-white/15">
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
                        <span className="border border-white/20 bg-[#080B11]/90 px-2.5 py-1 font-mono text-[11px] text-slate-200 truncate max-w-full">
                          {service.category}
                        </span>
                        {service.featured && (
                          <span className="inline-flex items-center gap-1 bg-[#FFE600] px-2 py-1 font-mono text-[11px] font-bold text-[#080B11] shrink-0">
                            <Star className="h-3 w-3 fill-[#080B11]" />
                            <span>แนะนำ</span>
                          </span>
                        )}
                      </div>

                      <span
                        className={`shrink-0 border px-2.5 py-1 font-mono text-[11px] font-medium ${statusBadge.className}`}
                      >
                        {statusBadge.label}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4 select-text">
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                        {service.title}
                      </h3>
                      <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {service.description}
                      </p>
                    </div>

                    <div className="pt-3.5 border-t border-white/10 flex items-center justify-between gap-3">
                      <span className="font-mono text-[11px] text-slate-400 truncate">
                        {service.url.replace(/^https?:\/\//, "")}
                      </span>

                      {isMaintenance ? (
                        <span className="shrink-0 border border-white/15 bg-[#080B11] px-3 py-2 font-mono text-xs text-slate-400 cursor-not-allowed">
                          ปิดปรับปรุง
                        </span>
                      ) : (
                        <a
                          href={service.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group/cta inline-flex shrink-0 items-center gap-2 bg-[#FFE600] px-3.5 py-2 text-xs font-bold text-[#080B11] hover:bg-white active:scale-[0.98] transition-all duration-150"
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
