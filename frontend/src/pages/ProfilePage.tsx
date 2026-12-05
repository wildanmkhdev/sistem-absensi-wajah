import React, { useEffect, useState } from 'react';
import {
  FileCheck2,
  Loader2,
  LogOut,
  RefreshCw,
  Trash2,
  User,
} from 'lucide-react';
import type { Session } from '../auth';
import type { Student } from '../types';
import { deleteBiometric, fetchMyProfile } from '../api';
import { BentoPulseBadge } from '../components/BentoPrimitives';
import {
  IconAcademicShield,
  IconAuditScale,
  IconStudentCard,
  IconVerifiedCheck,
} from '../components/icons/FlaticonIcons';

interface ProfilePageProps {
  session: Session;
  onLogout: () => void;
  onNavigateTab: (tab: string) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  session,
  onLogout,
  onNavigateTab,
}) => {
  const isMahasiswa = session.role === 'mahasiswa';
  const isDosen = session.role === 'dosen';

  const [studentProfile, setStudentProfile] = useState<Student | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState<boolean>(isMahasiswa);
  const [isDeletingBiometric, setIsDeletingBiometric] = useState<boolean>(false);
  const [actionMessage, setActionMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (isMahasiswa) {
      setIsLoadingProfile(true);
      fetchMyProfile()
        .then((data) => setStudentProfile(data))
        .catch(() => setStudentProfile(null))
        .finally(() => setIsLoadingProfile(false));
    }
  }, [isMahasiswa]);

  const handleDeleteBiometric = async () => {
    if (!session.nim) return;
    const confirm = window.confirm(
      `Apakah Anda yakin ingin menghapus seluruh data biometrik wajah Anda (NIM: ${session.nim})? Tindakan ini dijamin oleh Pasal 8 UU PDP No. 27/2022 (Hak Penghapusan Data Pribadi).`
    );
    if (!confirm) return;

    setIsDeletingBiometric(true);
    setActionMessage(null);
    try {
      const res = await deleteBiometric(session.nim);
      if (res.success) {
        setActionMessage({
          type: 'success',
          text: 'Data biometrik wajah Anda telah dihapus dari basis data sesuai hak penghapusan UU PDP.',
        });
        setStudentProfile(null);
      } else {
        setActionMessage({
          type: 'error',
          text: res.message || 'Gagal menghapus data biometrik.',
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Terjadi kegagalan saat menghapus biometrik.';
      setActionMessage({ type: 'error', text: msg });
    } finally {
      setIsDeletingBiometric(false);
    }
  };

  const hasFaceEmbedding = Boolean(studentProfile?.has_embedding);

  return (
    <div className="max-w-5xl mx-auto space-y-4 sm:space-y-5">
      {/* Top Bento Row: Solar Yellow Hero Profile + Obsidian Biometric Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Hero Profile Tile */}
        <div className="bento-yellow p-6 lg:col-span-7 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between gap-3">
            <span className="bento-eyebrow">Profil Akun</span>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0E0F12] text-[#F6F7F9] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider hover:opacity-90 active:scale-[0.98] transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar Sesi</span>
            </button>
          </div>

          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 rounded-2xl bg-[#0E0F12] text-[#FFE169] dark:text-[#00D4FF] flex items-center justify-center shrink-0">
              {isDosen ? (
                <IconAcademicShield className="w-8 h-8" />
              ) : (
                <IconStudentCard className="w-8 h-8" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display font-extrabold text-2xl sm:text-3xl leading-tight tracking-tight truncate">
                  {session.name}
                </h1>
                <span className="inline-flex items-center rounded-full bg-[#0E0F12] text-[#F6F7F9] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider">
                  {isDosen ? 'Dosen Pengampu' : 'Mahasiswa'}
                </span>
              </div>
              <p className="text-xs font-mono mt-1 opacity-85 tabular-nums">
                {isMahasiswa ? `NIM ${session.nim} • @${session.username}` : `@${session.username} • Sesi Aktif`}
              </p>
            </div>
          </div>
        </div>

        {/* Biometric / Authority Status Tile */}
        <div className="bento-dark p-6 lg:col-span-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-3">
            <span className="bento-eyebrow">
              {isMahasiswa ? 'Status Biometrik' : 'Otoritas Pengawasan'}
            </span>
            <BentoPulseBadge size={38} active={isMahasiswa ? hasFaceEmbedding : true} />
          </div>

          {isMahasiswa ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-bold text-xl sm:text-2xl leading-tight">
                  {isLoadingProfile ? (
                    <span className="inline-flex items-center gap-2 text-base font-mono text-[var(--bento-dark-soft)]">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Memeriksa template...
                    </span>
                  ) : hasFaceEmbedding ? (
                    'Wajah Terdaftar'
                  ) : (
                    'Belum Terdaftar'
                  )}
                </span>
                {!isLoadingProfile && (
                  <span className={hasFaceEmbedding ? 'hlb-tag cyan' : 'hlb-tag neutral'}>
                    {hasFaceEmbedding ? 'Aktif' : 'Kosong'}
                  </span>
                )}
              </div>
              <p className="font-sans text-xs text-[var(--bento-dark-soft)] leading-relaxed">
                Model <span className="font-mono text-[#F6F7F9]">ArcFace 512-D MobileFaceNet</span>. Vektor matematis hypersphere non-reversibel tanpa menyimpan foto mentah.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <IconVerifiedCheck className="w-5 h-5 text-[var(--bento-cyan)] shrink-0" />
                <span className="font-display font-bold text-xl leading-tight">
                  Human Oversight Aktif
                </span>
              </div>
              <p className="font-sans text-xs text-[var(--bento-dark-soft)] leading-relaxed">
                Mandat verifikasi anomali biometrik &amp; geofence sesuai UU PDP Pasal 10 ayat (1) &amp; Pasal 34.
              </p>
            </div>
          )}
        </div>
      </div>

      {actionMessage && (
        <div
          className={`hlb-alert p-4 text-xs font-sans font-semibold text-[var(--ink)] ${
            actionMessage.type === 'success' ? 'success' : 'danger'
          }`}
        >
          {actionMessage.text}
        </div>
      )}

      {/* Bottom Bento Row: Account Identity + UU PDP Biometric Governance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Account Identity Details Tile */}
        <div className="bento-card p-5 sm:p-6 lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="space-y-1">
              <span className="bento-eyebrow">Identitas</span>
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-[var(--ink)]" />
                <h2 className="font-display font-bold text-lg sm:text-xl text-[var(--ink)] leading-none">
                  Informasi Akun &amp; Identitas
                </h2>
              </div>
            </div>
            <span className="hlb-tag ok">Aktif</span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-[var(--surface-alt)] border border-[var(--line)]">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--soft)]">
                Nama Lengkap
              </span>
              <span className="font-sans font-semibold text-[var(--ink)] text-right">
                {session.name}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-[var(--surface-alt)] border border-[var(--line)]">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--soft)]">
                Username
              </span>
              <span className="font-mono font-semibold text-[var(--ink)]">
                @{session.username}
              </span>
            </div>

            {isMahasiswa && (
              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-[var(--surface-alt)] border border-[var(--line)]">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--soft)]">
                  NIM
                </span>
                <span className="font-mono font-semibold text-[var(--ink)] tabular-nums">
                  {session.nim}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-[var(--surface-alt)] border border-[var(--line)]">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--soft)]">
                Peran Sistem
              </span>
              <span className="hlb-tag paper">
                {isDosen ? 'Dosen Pengampu' : 'Mahasiswa'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-[var(--surface-alt)] border border-[var(--line)]">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--soft)]">
                Otorisasi Sesi
              </span>
              <span className="font-mono text-[11px] text-[var(--soft)]">JWT Bearer HS256</span>
            </div>
          </div>
        </div>

        {/* Governance & Biometric Controls Tile */}
        <div className="bento-sage p-5 sm:p-6 lg:col-span-6 flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <span className="bento-eyebrow">Tata Kelola UU PDP</span>
            <div className="flex items-center gap-2">
              <IconAuditScale className="w-5 h-5 text-[var(--ink)]" />
              <h2 className="font-display font-bold text-lg sm:text-xl text-[var(--ink)] leading-none">
                {isMahasiswa ? 'Tata Kelola Biometrik Wajah' : 'Akses Cepat Pengawasan'}
              </h2>
            </div>
          </div>

          {isMahasiswa ? (
            <div className="space-y-4 text-xs">
              <div className="rounded-2xl bg-[var(--surface)] border border-[var(--edge)]/20 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--soft)]">
                    Hak Subjek Data (UU PDP No. 27/2022)
                  </span>
                  <span className={hasFaceEmbedding ? 'hlb-tag ok' : 'hlb-tag neutral'}>
                    {hasFaceEmbedding ? 'Terdaftar' : 'Belum Ada'}
                  </span>
                </div>
                <p className="font-sans text-xs text-[var(--soft)] leading-relaxed">
                  Anda memiliki kendali penuh untuk memperbarui foto referensi biometrik atau menghapus seluruh vektor wajah Anda dari basis data kampus (Pasal 8).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigateTab('register')}
                  className="hlb-btn-primary h-11 px-4 text-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Ganti Foto Wajah</span>
                </button>

                <button
                  type="button"
                  onClick={handleDeleteBiometric}
                  disabled={isDeletingBiometric || !hasFaceEmbedding}
                  className="hlb-btn-danger h-11 px-4 text-xs"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isDeletingBiometric ? 'Menghapus...' : 'Hapus Biometrik (Ps. 8)'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="rounded-2xl bg-[var(--surface)] border border-[var(--edge)]/20 p-4 space-y-1.5">
                <div className="font-sans font-semibold text-[var(--ink)] flex items-center gap-1.5">
                  <IconVerifiedCheck className="w-4 h-4 text-[var(--ink)]" />
                  <span>Mandat Human Oversight (Pasal 10 &amp; 34)</span>
                </div>
                <p className="font-sans text-xs text-[var(--soft)] leading-relaxed">
                  Sebagai Dosen Pengampu, Anda berwenang meninjau dan menetapkan keputusan final atas anomali biometrik (skor ambang batas) dan geofence (degradasi GPS beton gedung).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigateTab('oversight')}
                  className="hlb-btn-primary h-11 px-4 text-xs"
                >
                  <IconAcademicShield className="w-4 h-4" />
                  <span>Antrean Review</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigateTab('benchmark')}
                  className="hlb-btn-secondary h-11 px-4 text-xs"
                >
                  <IconAuditScale className="w-4 h-4" />
                  <span>Kasus M1–M6</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Compliance Bento Row */}
      <div className="bento-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <FileCheck2 className="w-4 h-4 text-[var(--ink)]" />
            <h2 className="font-display font-bold text-lg sm:text-xl text-[var(--ink)] leading-none">
              Jaminan Pelindungan Data Pribadi
            </h2>
          </div>
          <span className="bento-eyebrow">UU PDP No. 27/2022</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-2xl bg-[var(--surface-alt)] border border-[var(--line)] p-4 space-y-2">
            <span className="hlb-tag accent">Pasal 4 Ayat (2) huruf b</span>
            <p className="font-sans text-xs leading-relaxed text-[var(--soft)]">
              Data biometrik diklasifikasikan sebagai data pribadi spesifik berisiko tinggi yang diproses sebagai vektor matematis non-reversibel.
            </p>
          </div>
          <div className="rounded-2xl bg-[var(--surface-alt)] border border-[var(--line)] p-4 space-y-2">
            <span className="hlb-tag accent">Pasal 20 Ayat (2)</span>
            <p className="font-sans text-xs leading-relaxed text-[var(--soft)]">
              Dasar pemrosesan meliputi persetujuan eksplisit mahasiswa dan pelaksanaan tugas pelayanan publik pendidikan oleh universitas.
            </p>
          </div>
          <div className="rounded-2xl bg-[var(--surface-alt)] border border-[var(--line)] p-4 space-y-2">
            <span className="hlb-tag accent">Pasal 10 &amp; 34</span>
            <p className="font-sans text-xs leading-relaxed text-[var(--soft)]">
              Hak keberatan atas keputusan otomatis berdampak signifikan (Pasal 10 ayat 1) dan kewajiban penilaian dampak / DPIA (Pasal 34 ayat 2).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
