import React, { useEffect, useState } from 'react';
import {
  FileCheck2,
  Loader2,
  LockKeyhole,
  LogIn,
  Moon,
  Sun,
  User,
  UserPlus,
} from 'lucide-react';
import { login, registerAccount } from '../api';
import { CameraCapture } from '../components/CameraCapture';
import { BentoBarChart, BentoDonut } from '../components/BentoPrimitives';
import type { Session } from '../auth';
import { PresenSILogo } from '../components/icons/PresenSILogo';

interface LoginPageProps {
  onLogin: (session: Session) => void;
  initialMode?: 'login' | 'register';
}

const SCENARIO_BARS = [
  { label: 'M1', value: 94, highlight: true },
  { label: 'M2', value: 88 },
  { label: 'M3', value: 96, highlight: true },
  { label: 'M4', value: 84 },
  { label: 'M5', value: 92, highlight: true },
  { label: 'M6', value: 90 },
];

const readTheme = (): 'light' | 'dark' =>
  typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark'
    ? 'dark'
    : 'light';

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin, initialMode = 'login' }) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [theme, setTheme] = useState<'light' | 'dark'>(readTheme);

  useEffect(() => {
    if (initialMode) setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    const sync = () => setTheme(readTheme());
    window.addEventListener('presensi:theme', sync);
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => {
      window.removeEventListener('presensi:theme', sync);
      observer.disconnect();
    };
  }, []);

  const handleToggleTheme = () => {
    const next = (window as unknown as { togglePresensiTheme?: () => 'light' | 'dark' })
      .togglePresensiTheme?.();
    setTheme(next ?? readTheme());
  };

  // Login form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Register form state
  const [regName, setRegName] = useState('');
  const [regNim, setRegNim] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regFaceImage, setRegFaceImage] = useState<string | null>(null);
  const [regConsent, setRegConsent] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmitLogin = username.trim() !== '' && password !== '' && !isSubmitting;
  const canSubmitRegister =
    regName.trim() !== '' &&
    regNim.trim() !== '' &&
    regUsername.trim() !== '' &&
    regPassword.length >= 4 &&
    regFaceImage !== null &&
    regConsent &&
    !isSubmitting;

  const handleLoginSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmitLogin) return;

    setIsSubmitting(true);
    setError(null);
    try {
      const session = await login(username.trim(), password);
      onLogin(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal masuk. Coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmitRegister) return;

    setIsSubmitting(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const session = await registerAccount({
        username: regUsername.trim(),
        password: regPassword,
        nim: regNim.trim(),
        name: regName.trim(),
        faceImageBase64: regFaceImage,
        consent: regConsent,
      });
      setSuccessMsg('Pendaftaran akun dan wajah berhasil. Memasuki sistem...');
      setTimeout(() => {
        onLogin(session);
      }, 800);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mendaftar akun dan wajah.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col justify-center px-4 sm:px-6 py-6 sm:py-10 relative selection:bg-[var(--bento-cyan)] selection:text-[#0A0C0F]">
      {/* Top-Right Circular Theme Toggle */}
      <div className="fixed top-4 right-4 z-30">
        <button
          type="button"
          onClick={handleToggleTheme}
          aria-label={theme === 'dark' ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
          title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
          className="hlb-theme-btn"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>

      {/* Asymmetric Modular Bento Grid */}
      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* LEFT COLUMN (Desktop): Jet Black Hero + 2-Card Bento Metric Row */}
        <section
          aria-label="Ringkasan Sistem PresenSI"
          className="lg:col-span-7 flex flex-col gap-4 sm:gap-5"
        >
          {/* Jet Black Hero Tile */}
          <div className="bento-dark flex-1 p-6 sm:p-8 flex flex-col justify-between gap-7">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3">
                <PresenSILogo className="w-11 h-11 shrink-0" label="Logo PresenSI" />
                <div className="leading-none">
                  <span className="font-display font-extrabold text-lg tracking-tight text-[var(--bento-dark-ink)] block">
                    PresenSI
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--bento-dark-soft)] block mt-1">
                    Sistem Presensi Akademik
                  </span>
                </div>
              </div>

              <span className="bento-eyebrow text-[var(--bento-cyan)]">
                UU PDP NO. 27/2022
              </span>
            </div>

            <div className="space-y-3.5 max-w-xl">
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[42px] leading-[1.08] tracking-tight text-[var(--bento-dark-ink)]">
                PresenSI — Presensi Wajah &amp; Human Oversight
              </h1>
              <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--bento-dark-soft)]">
                Verifikasi kehadiran perkuliahan berbasis vektor wajah 512-D ArcFace dan geofencing
                GPS, dilengkapi jalur eskalasi tinjauan dosen agar setiap keputusan tetap transparan
                dan akuntabel.
              </p>
            </div>

            <div className="pt-4 border-t border-white/10 grid grid-cols-3 gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--bento-dark-soft)]">
                  Representasi
                </p>
                <p className="font-display font-bold text-sm sm:text-base text-[var(--bento-dark-ink)] mt-0.5 tabular-nums">
                  512-D ArcFace
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--bento-dark-soft)]">
                  Validasi Lokasi
                </p>
                <p className="font-display font-bold text-sm sm:text-base text-[var(--bento-dark-ink)] mt-0.5">
                  GPS Geofence
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--bento-dark-soft)]">
                  Tata Kelola
                </p>
                <p className="font-display font-bold text-sm sm:text-base text-[var(--bento-cyan)] mt-0.5">
                  Review Dosen
                </p>
              </div>
            </div>
          </div>

          {/* 2-Card Bottom Bento Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {/* Tile 1: Solar Yellow (Light) / Electric Cyan (Dark) with BentoDonut */}
            <div className="bento-yellow p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="bento-eyebrow">ARCFACE 512-D</span>
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] opacity-75">
                  BIOMETRIK
                </span>
              </div>

              <div className="flex items-center gap-4">
                <BentoDonut
                  percent={98}
                  size={74}
                  strokeWidth={7}
                  accentColor="#0E0F12"
                  trackColor="#0E0F12"
                  label="98%"
                />
                <div className="min-w-0 space-y-1">
                  <p className="font-display font-extrabold text-2xl leading-none tracking-tight tabular-nums">
                    98%
                  </p>
                  <p className="text-xs font-semibold leading-snug">
                    Akurasi Pencocokan ArcFace
                  </p>
                  <p className="text-[11.5px] leading-snug opacity-80">
                    Ekstraksi embedding hypersphere tanpa menyimpan foto mentah permanen.
                  </p>
                </div>
              </div>
            </div>

            {/* Tile 2: Soft Sage with BentoBarChart (6 Skenario M1–M6 & Pasal 34) */}
            <div className="bento-sage p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="bento-eyebrow">PASAL 34 • M1–M6</span>
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--soft)] tabular-nums">
                  6 SKENARIO
                </span>
              </div>

              <div className="space-y-2.5">
                <BentoBarChart items={SCENARIO_BARS} height={58} variant="outlined" />
                <div className="grid grid-cols-6 gap-1.5 text-center">
                  {SCENARIO_BARS.map((item) => (
                    <span
                      key={item.label}
                      className="font-mono text-[10px] font-semibold text-[var(--soft)] tabular-nums"
                    >
                      {item.label}
                    </span>
                  ))}
                </div>
              </div>

              <p className="text-[11.5px] leading-snug text-[var(--soft)]">
                Uji kasus M1–M6 mencakup verifikasi normal, spoof, luar radius, dan hak keberatan
                otomatis Pasal 34.
              </p>
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: Pure White Bento Auth Card */}
        <section aria-label="Formulir Autentikasi" className="lg:col-span-5 flex flex-col">
          <div className="bento-card flex-1 p-5 sm:p-7 flex flex-col justify-between space-y-5">
            <div className="space-y-5">
              {/* Card Header */}
              <div className="space-y-2">
                <span className="bento-eyebrow text-[var(--soft)]">
                  {mode === 'login' ? 'AKSES PORTAL' : 'REGISTRASI BIOMETRIK'}
                </span>
                <div>
                  <h2 className="font-display font-extrabold text-2xl tracking-tight text-[var(--ink)]">
                    {mode === 'login' ? 'Masuk ke Akun' : 'Daftar Mahasiswa Baru'}
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--soft)] mt-1">
                    {mode === 'login'
                      ? 'Gunakan username atau NIM mahasiswa / akun dosen terdaftar.'
                      : 'Lengkapi identitas akademik dan rekam foto wajah awal Anda.'}
                  </p>
                </div>
              </div>

              {/* Segmented Mode Switcher (.hlb-switch) */}
              <div className="hlb-switch w-full grid grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                    setSuccessMsg(null);
                  }}
                  className={`hlb-switch-item w-full ${mode === 'login' ? 'on' : ''}`}
                >
                  Masuk Akun
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError(null);
                    setSuccessMsg(null);
                  }}
                  className={`hlb-switch-item w-full ${mode === 'register' ? 'on' : ''}`}
                >
                  Daftar Mahasiswa
                </button>
              </div>

              {error && (
                <div className="hlb-alert danger text-xs sm:text-sm font-medium leading-snug">
                  {error}
                </div>
              )}

              {successMsg && (
                <div className="hlb-alert success text-xs sm:text-sm font-medium leading-snug">
                  {successMsg}
                </div>
              )}

              {/* LOGIN FORM */}
              {mode === 'login' && (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <label className="block space-y-1.5">
                    <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--soft)] block">
                      Username atau NIM
                    </span>
                    <div className="relative">
                      <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--soft)] pointer-events-none" />
                      <input
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Contoh: ahmad / 2024001 / dosen"
                        autoCapitalize="none"
                        spellCheck={false}
                        className="hlb-input pl-10 pr-3.5 py-2.5"
                      />
                    </div>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--soft)] block">
                      Kata Sandi
                    </span>
                    <div className="relative">
                      <LockKeyhole className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--soft)] pointer-events-none" />
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="hlb-input pl-10 pr-3.5 py-2.5"
                      />
                    </div>
                  </label>

                  <button
                    type="submit"
                    disabled={!canSubmitLogin}
                    className="hlb-btn-primary w-full h-11"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Memverifikasi Akun...</span>
                      </>
                    ) : (
                      <>
                        <LogIn className="w-4 h-4" />
                        <span>Masuk ke Akun</span>
                      </>
                    )}
                  </button>

                  <div className="pt-1 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('register');
                        setError(null);
                      }}
                      className="font-mono text-xs text-[var(--soft)] hover:text-[var(--ink)] underline underline-offset-4 cursor-pointer"
                    >
                      Belum punya akun? Daftar sebagai mahasiswa baru
                    </button>
                  </div>
                </form>
              )}

              {/* REGISTER FORM */}
              {mode === 'register' && (
                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <label className="block space-y-1">
                      <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--soft)] block">
                        Nama Lengkap
                      </span>
                      <input
                        type="text"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Nama mahasiswa"
                        className="hlb-input px-3.5 py-2"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--soft)] block">
                        NIM
                      </span>
                      <input
                        type="text"
                        required
                        value={regNim}
                        onChange={(e) => setRegNim(e.target.value)}
                        placeholder="Contoh: 2024007"
                        className="hlb-input px-3.5 py-2 font-mono"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--soft)] block">
                        Username
                      </span>
                      <input
                        type="text"
                        required
                        value={regUsername}
                        onChange={(e) => setRegUsername(e.target.value)}
                        placeholder="Username akun"
                        autoCapitalize="none"
                        spellCheck={false}
                        className="hlb-input px-3.5 py-2"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--soft)] block">
                        Password (min. 4 char)
                      </span>
                      <input
                        type="password"
                        required
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="••••••••"
                        className="hlb-input px-3.5 py-2"
                      />
                    </label>
                  </div>

                  {/* Camera Capture for Initial Face */}
                  <div className="space-y-1.5 pt-1">
                    <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--soft)] block">
                      Foto Wajah Awal (Perekaman Landmark Biometrik)
                    </span>
                    <CameraCapture
                      onCapture={(img) => setRegFaceImage(img)}
                      capturedImage={regFaceImage}
                      onClearCapture={() => setRegFaceImage(null)}
                      disabled={isSubmitting}
                      enableRealtimePreview
                      previewMode="register"
                    />
                  </div>

                  {/* UU PDP Consent Gate */}
                  <div className="hlb-alert info space-y-2">
                    <div className="flex items-center gap-2 text-[var(--ink)]">
                      <FileCheck2 className="w-4 h-4 shrink-0" />
                      <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em]">
                        Persetujuan Biometrik UU PDP No. 27/2022
                      </span>
                    </div>
                    <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[var(--ink)]">
                      <input
                        type="checkbox"
                        checked={regConsent}
                        onChange={(e) => setRegConsent(e.target.checked)}
                        className="mt-0.5 w-4 h-4 accent-[var(--ink)] cursor-pointer shrink-0"
                      />
                      <span className="leading-snug">
                        Saya menyetujui pemrosesan data biometrik wajah (ekstraksi vektor 512-D
                        ArcFace) khusus untuk absensi perkuliahan, dan memahami hak atas penghapusan
                        atau pembaruan data (Pasal 8).
                      </span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={!canSubmitRegister}
                    className="hlb-btn-primary w-full h-11"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Mengekstrak Wajah &amp; Membuat Akun...</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        <span>Daftar Akun &amp; Wajah</span>
                      </>
                    )}
                  </button>

                  <div className="pt-1 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('login');
                        setError(null);
                      }}
                      className="font-mono text-xs text-[var(--soft)] hover:text-[var(--ink)] underline underline-offset-4 cursor-pointer"
                    >
                      Sudah punya akun? Masuk di sini
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Card Footer Colophon */}
            <div className="pt-4 border-t border-[var(--line)] flex items-center justify-between gap-2 text-[11px] font-mono text-[var(--soft)]">
              <span>UU PDP No. 27/2022</span>
              <span>Vektor 512-D Terenkripsi</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default LoginPage;
