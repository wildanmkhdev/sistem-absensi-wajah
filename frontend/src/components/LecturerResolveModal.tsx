import React, { useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import type { AttendanceRecord } from '../types';
import { formatDistance } from '../utils/geo';

interface LecturerResolveModalProps {
  attendance: AttendanceRecord;
  onClose: () => void;
  onResolve: (approved: boolean, note: string) => Promise<void>;
  isSubmitting: boolean;
}

export const LecturerResolveModal: React.FC<LecturerResolveModalProps> = ({
  attendance,
  onClose,
  onResolve,
  isSubmitting,
}) => {
  const placeholderNote =
    attendance.simulated_case === 'M3'
      ? 'Contoh: Mahasiswa terverifikasi hadir fisik di kelas; skor turun akibat kacamata baru dan pencahayaan redup.'
      : attendance.simulated_case === 'M4'
      ? 'Contoh: Terkonfirmasi hadir fisik di sudut ruang kelas; jarak GPS 70m disebabkan drift sinyal gedung beton.'
      : attendance.simulated_case === 'M5'
      ? 'Contoh: Identitas cocok secara visual langsung; disetujui hadir dengan arahan pembaruan foto profil.'
      : 'Tuliskan alasan pemeriksaan visual dan dasar keputusan Anda (wajib diisi, mencegah automation bias)...';

  const [note, setNote] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleAction = async (approved: boolean) => {
    if (note.trim().length < 3) {
      setError('Catatan alasan dosen wajib ditulis sendiri (minimal 3 karakter) untuk mencegah pengawasan formalitas.');
      return;
    }
    setError(null);
    await onResolve(approved, note.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-fade-in font-sans">
      <div className="bento-card rounded-3xl max-w-lg w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--line)]">
          <div className="min-w-0">
            <span className="bento-eyebrow">HUMAN OVERSIGHT • SLA 1×24 JAM</span>
            <h3 className="font-display font-extrabold text-2xl tracking-tight leading-tight text-[var(--ink)] mt-2">
              Verifikasi Kehadiran
            </h3>
            <p className="font-mono text-[11px] text-[var(--soft)] mt-0.5">
              UU PDP No. 27/2022 Pasal 10 ayat (1) &amp; Pasal 34 ayat (2)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="hlb-theme-btn"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Student & Anomaly Info Bento Block */}
        <div className="bento-sage rounded-2xl p-4 space-y-3.5">
          <div className="flex justify-between items-start gap-2">
            <div>
              <div className="font-display font-bold text-base text-[var(--ink)]">
                {attendance.name || 'Mahasiswa'}
              </div>
              <div className="text-xs text-[var(--soft)] font-mono">
                NIM {attendance.nim}
              </div>
            </div>
            {attendance.simulated_case && (
              <span className="hlb-tag accent font-mono">
                Kasus {attendance.simulated_case}
              </span>
            )}
          </div>

          {/* Side-by-side Face Comparison / Biometric Capture Frame */}
          {attendance.face_image_preview && (
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-2.5 space-y-1.5">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-[var(--soft)] text-center">
                  Tangkapan Presensi
                </span>
                <img
                  src={attendance.face_image_preview}
                  alt={`Tangkapan wajah ${attendance.name || attendance.nim}`}
                  className="w-full h-28 object-cover rounded-xl border border-[var(--line)]"
                />
              </div>
              <div className="bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-3.5 flex flex-col justify-between">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-[var(--soft)]">
                  Skor Kecocokan
                </span>
                <div className="font-display font-extrabold text-3xl text-[var(--ink)] tracking-tight tabular-nums">
                  {(attendance.similarity_score * 100).toFixed(1)}%
                </div>
                <div className="hlb-progress">
                  <div
                    style={{
                      width: `${Math.max(
                        0,
                        Math.min(100, Math.round(attendance.similarity_score * 100))
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-[var(--surface)] p-2.5 rounded-2xl border border-[var(--line)]">
              <span className="font-mono text-[10px] text-[var(--soft)] block uppercase font-semibold">
                Skor Wajah
              </span>
              <span className="font-bold text-[var(--ink)] font-mono text-xs block mt-0.5 tabular-nums">
                {(attendance.similarity_score * 100).toFixed(1)}%
              </span>
            </div>
            <div className="bg-[var(--surface)] p-2.5 rounded-2xl border border-[var(--line)]">
              <span className="font-mono text-[10px] text-[var(--soft)] block uppercase font-semibold">
                Jarak GPS
              </span>
              <span className="font-bold text-[var(--ink)] font-mono text-xs block mt-0.5 tabular-nums">
                {formatDistance(attendance.distance_meters)}
              </span>
            </div>
            <div className="bg-[var(--surface)] p-2.5 rounded-2xl border border-[var(--line)]">
              <span className="font-mono text-[10px] text-[var(--soft)] block uppercase font-semibold">
                Telat
              </span>
              <span className="font-bold text-[var(--ink)] font-mono text-xs block mt-0.5 tabular-nums">
                {attendance.late_minutes}m
              </span>
            </div>
          </div>

          <div className="text-xs bg-[var(--surface)] p-3.5 rounded-2xl border border-[var(--line)]">
            <span className="font-mono text-[10px] uppercase tracking-wider font-semibold text-[var(--soft)] block mb-1">
              Indikasi Sistem
            </span>
            <p className="text-xs leading-relaxed text-[var(--ink)]">
              {attendance.decision_reason}
            </p>
          </div>
        </div>

        {/* Note Input */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--soft)]">
              Catatan Alasan Dosen Pengampu <span className="text-[var(--red)]">*</span>
            </label>
            <span className="font-mono text-[10px] text-[var(--soft)]">
              Wajib diisi mandiri
            </span>
          </div>
          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={placeholderNote}
            className="hlb-input w-full text-sm p-3.5"
          />
          <p className="text-[11px] text-[var(--soft)] leading-relaxed">
            Batas waktu keputusan (SLA): maksimal <strong className="text-[var(--ink)]">1×24 jam</strong> atau sebelum pertemuan berikutnya. Jika ditolak, mahasiswa berhak mengajukan keberatan sesuai Pasal 10 ayat (1) UU PDP.
          </p>
        </div>

        {error && (
          <div className="hlb-alert danger flex items-center gap-2 text-xs text-[var(--ink)] p-3.5">
            <AlertCircle className="w-4 h-4 shrink-0 text-[var(--red)]" />
            <span>{error}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleAction(false)}
            className="hlb-btn-danger h-11 px-4 font-mono text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50"
          >
            Tolak (Tidak Sah)
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleAction(true)}
            className="hlb-btn-primary h-11 px-4 font-mono text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50"
          >
            Setujui Hadir (Sah)
          </button>
        </div>
      </div>
    </div>
  );
};
