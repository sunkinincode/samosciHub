import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  return (
    <main className="min-h-screen bg-[#080B11] bg-architectural-grid-dark text-white flex items-center justify-center p-6">
      <div className="max-w-lg w-full border border-white/15 border-t-2 border-t-[#FFE600] bg-[#0D131F] p-8 sm:p-10 space-y-6 shadow-[0_24px_80px_rgba(0,0,0,0.6)]">
        <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-5">
          <img
            src="/assets/logo-text-white.svg"
            alt="SAMO SCI PSU"
            className="h-9 w-auto object-contain"
          />
          <span className="border border-[#FFE600] bg-[#FFE600] px-2.5 py-0.5 font-mono text-xs font-bold text-[#080B11]">
            404
          </span>
        </div>

        <div className="space-y-2.5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-[-0.02em]">
            ไม่พบหน้าที่คุณกำลังค้นหา
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            ลิงก์ที่เปิดอาจมีการเปลี่ยนแปลง ถูกย้าย หรือพิมพ์ที่อยู่เว็บไซต์ไม่ถูกต้อง
            สามารถกลับไปยังหน้าหลักเพื่อเข้าดูเว็บไซต์บริการและช่องทางติดต่อสโมสรได้ทันที
          </p>
        </div>

        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-[#FFE600] px-5 py-3 font-display text-sm font-semibold text-[#080B11] hover:bg-white transition-colors duration-150"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>กลับสู่หน้าหลัก SAMO SCI 69</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
