import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle,
  CheckCircle2,
  FileCheck2,
  Lock,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { CameraCapture } from '../components/CameraCapture';
import { BentoPulseBadge, BentoStepBar } from '../components/BentoPrimitives';
import { deleteBiometric, fetchMyProfile, registerStudent } from '../api';
import type { Session } from '../auth';
import type { Student } from '../types';
import { IconStudentCard } from '../components/icons/FlaticonIcons';

interface RegisterPageProps {
  currentUser?: Session | null;
  onRegisteredSuccess: () => void;
  onOpenRegisterAccount?: () => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({
  currentUser,
  onRegisteredSuccess,
  onOpenRegisterAccount,
}) => {
  const isStudent = currentUser?.role === 'mahasiswa';
  const [nim, setNim] = useState<string>(isStudent ? currentUser?.nim || '' : '');
  const [name, setName] = useState<string>(isStudent ? currentUser?.name || '' : '');
  const [consent, setConsent] = useState<boolean>(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [existingProfile, setExistingProfile] = useState<Student | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const reloadProfile = () => {
    if (isStudent && currentUser?.nim) {
      setNim(currentUser.nim);
      setName(currentUser.name);
      fetchMyProfile()
        .then((p) => setExistingProfile(p))
        .catch(() => setExistingProfile(null));
    }
  };

  useEffect(() => {
    reloadProfile();
  }, [isStudent, currentUser]);

  const hasExistingFace = Boolean(existingProfile?.has_embedding);

  const effectiveNimValue = (isStudent ? currentUser?.nim : nim) || nim;
  const effectiveNameValue = (isStudent ? currentUser?.name : name) || name;
  const hasIdentityReady = Boolean(effectiveNimValue.trim() && effectiveNameValue.trim());
  const hasPhotoReady = Boolean(capturedImage);
  const enrollmentSteps = [
    { key: 'identity', label: 'Identitas NIM & Nama', done: hasIdentityReady },
    { key: 'photo', label: 'Swafoto Referensi', done: hasPhotoReady },
    { key: 'consent', label: 'Persetujuan UU PDP', done: consent },
  ];
  const completedSteps = enrollmentSteps.filter((s) => s.done).length;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const effectiveNim = (isStudent ? currentUser?.nim : nim) || nim;
    const effectiveName = (isStudent ? currentUser?.name : name) || name;

    if (!effectiveNim.trim() || !effectiveName.trim()) {
      setStatusMessage({ type: 'error', text: 'NIM dan Nama Mahasiswa wajib diisi.' });
      return;
    }

    if (!consent) {
      setStatusMessage({
        type: 'error',
        text: 'Persetujuan pemrosesan data biometrik (UU PDP Pasal 20) wajib dicentang.',
      });
      return;
    }

    if (!capturedImage) {
      setStatusMessage({
        type: 'error',
        text: 'Silakan ambil foto wajah dengan kamera terlebih dahulu.',
      });
      return;
    }

    setIsSubmitting(true);
    setStatusMessage(null);

    try {
      const res = await registerStudent(effectiveNim.trim(), effectiveName.trim(), capturedImage, consent);
      if (res.success) {
        setStatusMessage({
          type: 'success',
          text: res.message || `Wajah untuk ${effectiveName} (${effectiveNim}) berhasil disimpan.`,
        });
        setCapturedImage(null);
        reloadProfile();
        setTimeout(() => {
          onRegisteredSuccess();
        }, 1500);
      } else {
        setStatusMessage({
          type: 'error',
          text: res.message || 'Gagal memproses pendaftaran wajah.',
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Terjadi kegagalan pendaftaran.';
      setStatusMessage({ type: 'error', text: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteBiometric = async () => {
    const effectiveNim = (isStudent ? currentUser?.nim : nim) || nim;
    if (!effectiveNim.trim()) return;

    const confirm = window.confirm(
      `Hapus data biometrik wajah untuk NIM ${effectiveNim}? Sesuai Pasal 8 UU PDP (Hak Penghapusan Data Pribadi).`
    );
    if (!confirm) return;

    setIsDeleting(true);
    setStatusMessage(null);
    try {
      const res = await deleteBiometric(effectiveNim.trim());
      if (res.success) {
        setStatusMessage({
          type: 'success',
          text: `Data biometrik NIM ${effectiveNim} telah dihapus dari basis data sesuai hak penghapusan UU PDP.`,
        });
        setExistingProfile(null);
      } else {
        setStatusMessage({
          type: 'error',
          text: res.message || 'Gagal menghapus data biometrik.',
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal menghapus data biometrik.';
      setStatusMessage({ type: 'error', text: msg });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4 sm:space-y-5">
      {/* Top Bento Banner */}
      <div className="bento-yellow p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-[#0E0F12] text-[#FFE169] dark:text-[#00D4FF] flex items-center justify-center shrink-0">
            <IconStudentCard className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <span className="bento-eyebrow">Enrollment Biometrik</span>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl leading-tight tracking-tight mt-1">
              {isStudent ? 'Data Wajah & Biometrik' : 'Pendaftaran Biometrik Mahasiswa'}
            </h1>
            <p className="font-sans text-xs opacity-85 mt-0.5">
              Pendaftaran template vektor wajah 512-D • Kepatuhan UU PDP No. 27/2022.
            </p>
          </div>
        </div>

        {isStudent && onOpenRegisterAccount && (
          <button
            type="button"
            onClick={onOpenRegisterAccount}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0E0F12] text-[#F6F7F9] px-4 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider hover:opacity-90 transition cursor-pointer shrink-0 self-start sm:self-center"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Akun Baru</span>
          </button>
        )}
      </div>

      {/* Bento 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left 7 Columns: Face Enrollment Form & Camera */}
        <div className="bento-card p-5 sm:p-6 lg:col-span-7 space-y-5 min-w-0">
          <div className="space-y-1">
            <span className="bento-eyebrow">
              {hasExistingFace ? 'Pembaruan Template' : 'Registrasi Baru'}
            </span>
            <h2 className="font-display font-bold text-xl text-[var(--ink)] leading-tight">
              {hasExistingFace ? 'Perbarui Foto Wajah' : 'Form Pendaftaran Wajah'}
            </h2>
            <p className="font-sans text-xs text-[var(--soft)]">
              {hasExistingFace
                ? 'Foto baru akan menimpa template biometrik wajah Anda saat ini.'
                : 'Pastikan pencahayaan cukup dan posisikan wajah lurus menghadap kamera.'}
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--soft)] mb-1.5">
                  NIM
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    readOnly={isStudent}
                    value={isStudent ? currentUser?.nim || '' : nim}
                    onChange={(e) => setNim(e.target.value)}
                    placeholder="Contoh: 2024001"
                    className={`hlb-input text-xs font-mono px-3.5 py-2.5 ${
                      isStudent ? 'text-[var(--soft)] cursor-not-allowed pr-9' : ''
                    }`}
                  />
                  {isStudent && (
                    <Lock className="w-3.5 h-3.5 text-[var(--soft)] absolute right-3 top-3" />
                  )}
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--soft)] mb-1.5">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    readOnly={isStudent}
                    value={isStudent ? currentUser?.name || '' : name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama Mahasiswa"
                    className={`hlb-input text-xs font-sans px-3.5 py-2.5 ${
                      isStudent ? 'text-[var(--soft)] cursor-not-allowed pr-9' : ''
                    }`}
                  />
                  {isStudent && (
                    <Lock className="w-3.5 h-3.5 text-[var(--soft)] absolute right-3 top-3" />
                  )}
                </div>
              </div>
            </div>

            {/* Camera Capture */}
            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--soft)] mb-2">
                {hasExistingFace ? 'Ambil Foto Baru untuk Replace Wajah' : 'Foto Wajah Referensi Resmi'}
              </label>
              <CameraCapture
                onCapture={(img) => setCapturedImage(img)}
                capturedImage={capturedImage}
                onClearCapture={() => setCapturedImage(null)}
                disabled={isSubmitting}
                enableRealtimePreview
                previewMode="register"
              />
            </div>

            {/* Biometric Consent Gate */}
            <div className="rounded-2xl bg-[var(--surface-alt)] border border-[var(--line)] p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-[var(--ink)]">
                <FileCheck2 className="w-4 h-4 text-[var(--ink)] shrink-0" />
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider">
                  Persetujuan Pemrosesan Biometrik (UU PDP No. 27/2022)
                </span>
              </div>
              <label className="flex items-start gap-2.5 cursor-pointer text-xs font-sans text-[var(--soft)]">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border border-[var(--edge)] accent-[var(--ink)] cursor-pointer shrink-0"
                />
                <span className="leading-relaxed">
                  Saya memberikan <strong className="text-[var(--ink)]">persetujuan eksplisit</strong> (Pasal 20) atas ekstraksi fitur matematis wajah (vektor 512-D) untuk verifikasi absensi perkuliahan, dan memahami hak atas penghapusan atau pembaruan data (Pasal 8).
                </span>
              </label>
            </div>

            {/* Status Message Alert */}
            {statusMessage && (
              <div
                className={`hlb-alert flex items-center gap-2.5 text-xs p-3.5 ${
                  statusMessage.type === 'success' ? 'success' : 'danger'
                }`}
              >
                {statusMessage.type === 'success' ? (
                  <CheckCircle className="w-4 h-4 text-[var(--green)] shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-[var(--red)] shrink-0" />
                )}
                <span className="font-sans font-semibold text-[var(--ink)] leading-relaxed">
                  {statusMessage.text}
                </span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || !consent || !capturedImage}
              className="w-full h-12 hlb-btn-primary text-xs uppercase tracking-wider"
            >
              {hasExistingFace ? (
                <RefreshCw className={`w-4 h-4 ${isSubmitting ? 'animate-spin' : ''}`} />
              ) : (
                <UserPlus className="w-4 h-4" />
              )}
              <span>
                {isSubmitting
                  ? 'Mengekstrak Vektor SCRFD & ArcFace...'
                  : hasExistingFace
                  ? 'Perbarui Foto Wajah'
                  : 'Simpan & Daftarkan Wajah'}
              </span>
            </button>
          </form>
        </div>

        {/* Right 5 Columns: Dark Step & Biometric Status + Sage UU PDP Privacy */}
        <div className="lg:col-span-5 space-y-4 min-w-0">
          {/* Obsidian Step Indicator & Current Status Tile */}
          <div className="bento-dark p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="bento-eyebrow">Progres Pendaftaran</span>
              <BentoPulseBadge size={36} active={hasExistingFace || completedSteps === 3} />
            </div>

            <BentoStepBar
              current={completedSteps}
              total={3}
              label="Langkah Enrollment"
            />

            <div className="space-y-2">
              {enrollmentSteps.map((step, idx) => (
                <div
                  key={step.key}
                  className={`rounded-xl px-3.5 py-2.5 border flex items-center justify-between gap-2 text-xs ${
                    step.done
                      ? 'bg-[var(--bento-cyan)]/15 border-[var(--bento-cyan)]/45 text-[#F6F7F9]'
                      : 'bg-white/5 border-white/10 text-[var(--bento-dark-soft)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-[10px] opacity-70 tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="font-sans font-semibold truncate">{step.label}</span>
                  </div>
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      step.done ? 'text-[var(--bento-cyan)]' : 'opacity-30'
                    }`}
                  />
                </div>
              ))}
            </div>

            {/* Current Biometric Template Status for Students */}
            {isStudent && (
              <div className="pt-3 border-t border-white/10 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--bento-dark-soft)]">
                    Status Saat Ini
                  </span>
                  <span className={hasExistingFace ? 'hlb-tag cyan' : 'hlb-tag neutral'}>
                    {hasExistingFace ? 'TERDAFTAR' : 'BELUM TERDAFTAR'}
                  </span>
                </div>
                <p className="font-sans text-xs text-[var(--bento-dark-soft)] leading-relaxed">
                  {hasExistingFace
                    ? `Model ${existingProfile?.model_version || 'ArcFace 512-D'} aktif. Anda dapat menimpa dengan foto baru atau menghapus template kapan saja.`
                    : 'Ambil foto wajah Anda di formulir kiri untuk mengaktifkan presensi biometrik.'}
                </p>

                {hasExistingFace && (
                  <button
                    type="button"
                    onClick={handleDeleteBiometric}
                    disabled={isDeleting}
                    className="hlb-btn-danger w-full h-10 text-xs"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isDeleting ? 'Menghapus...' : 'Hapus Biometrik (Pasal 8)'}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Soft Sage UU PDP Privacy Tile */}
          <div className="bento-sage p-5 sm:p-6 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="bento-eyebrow">Privasi UU PDP</span>
              <ShieldCheck className="w-4 h-4 text-[var(--ink)]" />
            </div>

            <h3 className="font-display font-bold text-lg text-[var(--ink)] leading-tight">
              Keamanan Data Biometrik
            </h3>

            <div className="space-y-2.5 text-xs font-sans text-[var(--soft)] leading-relaxed">
              <div className="rounded-2xl bg-[var(--surface)]/80 border border-[var(--edge)]/15 p-3">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink)] block mb-0.5">
                  Vektor Non-Reversibel (Pasal 4)
                </span>
                Foto wajah langsung diekstrak menjadi embedding 512-D ArcFace dan tidak disimpan sebagai citra mentah untuk pelacakan.
              </div>
              <div className="rounded-2xl bg-[var(--surface)]/80 border border-[var(--edge)]/15 p-3">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink)] block mb-0.5">
                  Hak Penghapusan Penuh (Pasal 8)
                </span>
                Mahasiswa berhak memperbarui atau menghapus template biometriknya sewaktu-waktu melalui halaman ini atau Profil.
              </div>
              <div className="rounded-2xl bg-[var(--surface)]/80 border border-[var(--edge)]/15 p-3">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink)] block mb-0.5">
                  Persetujuan Eksplisit (Pasal 20)
                </span>
                Pemrosesan hanya berjalan setelah subjek data menyetujui secara sadar tujuan verifikasi kehadiran akademik.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
