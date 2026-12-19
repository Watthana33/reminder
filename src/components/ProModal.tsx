import React from 'react';
import { Check, Cloud, Crown, ShieldCheck, Sparkles, X } from 'lucide-react';

interface ProModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProModal: React.FC<ProModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const features = [
    'ใช้ฟรี 100% บน Supabase Free Tier (Database 500MB + Storage 1GB)',
    'Deploy เว็บฟรีบน Vercel หรือ Cloudflare Pages เปิดได้ทั้งมือถือและคอม',
    'เก็บลิงก์ Facebook / บทความเรียนรู้แทนการส่งเข้ากลุ่มไลน์คนเดียว',
    'กด Ctrl+V วางลิงก์หรือลากไฟล์ลง Reminder เพื่อจัดหมวดหมู่ทันที',
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#112A22]/45 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-3xl bg-white border border-[#D6F3E3] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-gradient-to-br from-[#169C58] via-[#0F7A43] to-[#0B4F2C] p-6 text-white">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 rounded-xl p-1.5 text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#C8A858]/30 border border-[#DFC276]/40 px-3 py-1 text-[11.5px] font-semibold backdrop-blur-sm text-[#F7E8BD]">
            <Crown className="h-3.5 w-3.5 text-[#DFC276] fill-[#DFC276]" />
            Reminder Free Stack
          </div>
          <h2 className="mt-3 text-[22px] font-extrabold leading-tight">
            100% Free Cloud Ready
          </h2>
          <p className="mt-1 text-[13px] text-white/90">
            เชื่อมต่อ Supabase Free Tier เพื่อซิงค์ลิงก์ระหว่างมือถือและคอมได้ฟรี
          </p>
        </div>

        <div className="p-6 space-y-4">
          <div className="space-y-2.5">
            {features.map((feat) => (
              <div key={feat} className="flex items-start gap-2.5 text-[13px] text-[#354E45]">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E6FAF0] text-[#169C58]">
                  <Check className="h-3 w-3 stroke-[3]" />
                </span>
                <span>{feat}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2.5 rounded-2xl bg-[#F3FBF6] border border-[#D6F3E3] p-3 text-[12px] text-[#354E45]">
            <Cloud className="h-4 w-4 text-[#169C58] shrink-0" />
            <span>
              ตอนนี้ข้อมูลบันทึกใน <strong>LocalStorage</strong> อัตโนมัติ และพร้อมต่อกับโปรเจกต์ใหม่บน <strong>Supabase</strong> ได้ทันที
            </span>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-1.5 text-[11.5px] text-[#526B62]">
              <ShieldCheck className="h-4 w-4 text-[#169C58]" />
              Free Forever Stack
            </div>
            <button
              onClick={onClose}
              className="btn-brand inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-[13.5px] font-bold cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              เข้าใจแล้ว!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
