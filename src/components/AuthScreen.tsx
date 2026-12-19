import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { supabase } from '../services/supabaseClient';
import type { ThemeId } from '../types/theme';
import { PinoraLogo } from './PinoraLogo';

interface AuthScreenProps {
  theme: ThemeId;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ theme }) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    setLoading(true);
    setErrorMsg(null);
    setInfoMsg(null);

    try {
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setErrorMsg(
            error.message.includes('Invalid login credentials')
              ? 'อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง'
              : error.message,
          );
        }
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (error) {
          setErrorMsg(error.message);
        } else if (!data.session) {
          setInfoMsg(
            'สร้างบัญชีเรียบร้อยแล้ว! กรุณาเช็กอีเมลเพื่อกดยืนยัน (หรือปิด Confirm email ใน Supabase Auth Settings)',
          );
        }
      }
    } catch {
      setErrorMsg('เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-4">
      <div className="glass-surface w-full max-w-[420px] rounded-3xl p-6 sm:p-8 shadow-2xl">
        {/* Header Logo */}
        <div className="flex flex-col items-center text-center mb-6">
          <PinoraLogo theme={theme} />
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-soft)] px-3 py-1 text-[11.5px] font-semibold text-[var(--brand-dark)]">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--brand)]" />
            <span>Personal Private Workspace</span>
          </div>
          <p className="mt-2 text-[13px] text-[var(--text-muted)]">
            ล็อกอินครั้งเดียว ระบบจะจำการใช้งานให้อัตโนมัติเหมือนแอปทั่วไป
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[var(--brand-tint)] p-1 mb-5 border border-[var(--brand-border)]">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-[13px] font-bold transition-all cursor-pointer ${
              mode === 'signin'
                ? 'bg-white text-[var(--brand-dark)] shadow-xs'
                : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            <LogIn className="h-3.5 w-3.5" />
            เข้าสู่ระบบ
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-[13px] font-bold transition-all cursor-pointer ${
              mode === 'signup'
                ? 'bg-white text-[var(--brand-dark)] shadow-xs'
                : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            สมัครครั้งแรก
          </button>
        </div>

        {/* Error / Info Alerts */}
        {errorMsg && (
          <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-[12.5px] font-medium text-rose-700">
            {errorMsg}
          </div>
        )}
        {infoMsg && (
          <div className="mb-4 rounded-xl bg-[var(--brand-soft)] border border-[var(--brand-border)] px-3.5 py-2.5 text-[12.5px] font-medium text-[var(--brand-dark)]">
            {infoMsg}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[12px] font-semibold text-[var(--text-muted)] mb-1.5">
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-subtle)]" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="w-full rounded-xl border border-[var(--brand-border)] bg-white py-2.5 pl-10 pr-3.5 text-[14px] text-[var(--text-main)] outline-none focus:border-[var(--brand)] focus:ring-4 focus:ring-[var(--brand-soft)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[var(--text-muted)] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-subtle)]" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="อย่างน้อย 6 ตัวอักษร"
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                minLength={6}
                required
                className="w-full rounded-xl border border-[var(--brand-border)] bg-white py-2.5 pl-10 pr-10 text-[14px] text-[var(--text-main)] outline-none focus:border-[var(--brand)] focus:ring-4 focus:ring-[var(--brand-soft)]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-subtle)] hover:text-[var(--brand)] cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-brand flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-[14px] font-bold transition-all active:scale-[0.98] disabled:opacity-60 cursor-pointer"
          >
            {loading
              ? 'กำลังตรวจสอบ...'
              : mode === 'signin'
              ? 'เข้าสู่ระบบ Reminder'
              : 'สร้างบัญชีส่วนตัว'}
          </button>
        </form>

        <p className="mt-5 text-center text-[11.5px] text-[var(--text-subtle)] leading-relaxed">
          ข้อมูลทั้งหมดถูกป้องกันด้วย <strong>Supabase Auth &amp; RLS</strong>
          <br />
          เข้าถึงได้เฉพาะบัญชีของคุณเท่านั้น
        </p>
      </div>
    </div>
  );
};
