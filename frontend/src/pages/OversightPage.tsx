import React, { useState, useEffect } from 'react';
import { CheckCircle, RefreshCw, Scale, Search } from 'lucide-react';
import { fetchOversightAttendances, resolveOversight } from '../api';
import { LecturerResolveModal } from '../components/LecturerResolveModal';
import { BentoArrowButton, BentoPulseBadge } from '../components/BentoPrimitives';
import type { AttendanceRecord } from '../types';
import { formatDistance } from '../utils/geo';

interface OversightPageProps {
  lecturerName: string;
  onOversightUpdated?: () => void;
}

export const OversightPage: React.FC<OversightPageProps> = ({
  lecturerName,
  onOversightUpdated,
}) => {
  const [pendingList, setPendingList] = useState<AttendanceRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [selectedAttendance, setSelectedAttendance] = useState<AttendanceRecord | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const loadData = async () => {
    setIsLoading(true);
    try {
      const pending = await fetchOversightAttendances();
      setPendingList(pending);
    } catch (err) {
      console.error('Failed to load oversight list', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleResolve = async (approved: boolean, note: string) => {
    if (!selectedAttendance) return;

    setIsSubmitting(true);
    try {
      const res = await resolveOversight({
        attendance_id: selectedAttendance.id,
        approved,
        lecturer_note: note,
        lecturer_name: lecturerName,
      });

      if (res.success) {
        setNotification({
          type: 'success',
          message: `Presensi ${selectedAttendance.name || selectedAttendance.nim} berhasil ${
            approved ? 'disetujui sebagai HADIR' : 'ditolak (TIDAK SAH)'
          }.`,
        });
        setSelectedAttendance(null);
        await loadData();
        if (onOversightUpdated) {
          onOversightUpdated();
        }
      }
    } catch (err) {
      console.error(err);
      setNotification({
        type: 'error',
        message: 'Gagal menyimpan keputusan verifikasi dosen.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredPending = pendingList.filter(
    (item) =>
      item.nim.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.name && item.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.simulated_case && item.simulated_case.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-5 max-w-6xl mx-auto font-sans">
      {/* Bento Header Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Hero Tile (.bento-dark, span 5) */}
        <div className="bento-dark lg:col-span-5 p-6 flex flex-col justify-between gap-4">
          <div>
            <span className="bento-eyebrow">HUMAN OVERSIGHT</span>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight leading-[1.15] mt-3">
              Review Verifikasi Dosen
            </h1>
            <p className="text-sm text-[var(--soft)] mt-2 leading-relaxed">
              Intervensi manusia atas anomali biometrik wajah &amp; geofence sebelum status presensi dikunci.
            </p>
          </div>
          <div className="font-mono text-[11px] text-[var(--soft)] pt-2 border-t border-white/10">
            Pengampu: <span className="text-[var(--ink)] font-semibold">{lecturerName}</span>
          </div>
        </div>

        {/* Pending Queue Count Tile (.bento-yellow, span 3) */}
        <div className="bento-yellow lg:col-span-3 p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="bento-eyebrow">ANTREAN PENDING</span>
            <BentoPulseBadge size={36} active={pendingList.length > 0} />
          </div>

          <div>
            <div className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight leading-none tabular-nums">
              {pendingList.length}
            </div>
            <p className="font-mono text-[11px] text-[var(--soft)] mt-2">
              {pendingList.length > 0
                ? 'Menunggu verifikasi manual'
                : 'Semua antrean terselesaikan'}
            </p>
          </div>
        </div>

        {/* UU PDP Pasal 34 Notice Tile (.bento-sage, span 4) */}
        <div className="bento-sage lg:col-span-4 p-6 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="bento-eyebrow">UU PDP PASAL 34</span>
            <Scale className="w-4 h-4 text-[var(--ink)] opacity-75" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display font-bold text-base text-[var(--ink)] tracking-tight">
              Kepatuhan Peninjauan Manusia
            </h2>
            <p className="text-xs text-[var(--soft)] leading-relaxed">
              UU PDP No. 27/2022 Pasal 10 ayat (1) &amp; Pasal 34 ayat (2) menjamin hak subjek data atas verifikasi manusia untuk keputusan otomatis.
            </p>
          </div>
          <div className="font-mono text-[11px] font-semibold text-[var(--ink)] pt-2 border-t border-[var(--line)]">
            SLA Keputusan: Maksimal 1×24 Jam
          </div>
        </div>
      </div>

      {/* Search & Refresh Toolbar */}
      <div className="bento-card p-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--soft)]" />
          <input
            type="text"
            placeholder="Cari NIM, Nama Mahasiswa, atau Kasus..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="hlb-input w-full text-sm pl-10 pr-3.5 py-2.5"
          />
        </div>
        <button
          type="button"
          onClick={loadData}
          disabled={isLoading}
          className="hlb-btn-secondary text-xs font-mono uppercase tracking-wider px-4 py-2.5 shrink-0 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Segarkan Antrean</span>
        </button>
      </div>

      {notification && (
        <div
          className={`hlb-alert ${
            notification.type === 'success' ? 'success' : 'danger'
          } flex items-center justify-between gap-3 p-4 text-sm font-medium text-[var(--ink)]`}
        >
          <span>{notification.message}</span>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="hlb-btn-secondary text-[11px] font-mono uppercase tracking-wider px-3 py-1.5 cursor-pointer shrink-0"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Queue Items */}
      {isLoading ? (
        <div className="bento-card py-14 flex flex-col items-center justify-center text-[var(--soft)] gap-2.5">
          <RefreshCw className="w-6 h-6 animate-spin text-[var(--soft)]" />
          <span className="font-mono text-xs uppercase tracking-wider">
            Memuat antrean verifikasi...
          </span>
        </div>
      ) : filteredPending.length === 0 ? (
        <div className="bento-card py-14 px-6 text-center space-y-2.5">
          <div className="w-12 h-12 rounded-full bg-[var(--mint)] border border-[var(--line)] flex items-center justify-center mx-auto">
            <CheckCircle className="w-6 h-6 text-[var(--green)]" />
          </div>
          <p className="font-display font-bold text-xl text-[var(--ink)] tracking-tight">
            Tidak Ada Antrean Verifikasi
          </p>
          <p className="text-sm text-[var(--soft)] max-w-md mx-auto">
            {searchQuery.trim()
              ? 'Tidak ada mahasiswa dalam antrean yang cocok dengan kata kunci pencarian.'
              : 'Semua presensi telah tervalidasi atau tidak ada anomali yang membutuhkan intervensi dosen.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPending.map((item) => {
            const scorePct = Math.max(
              0,
              Math.min(100, Math.round(item.similarity_score * 100))
            );
            return (
              <div
                key={item.id}
                className="bento-card p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3.5">
                  {/* Top Eyebrows + Arrow */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="bento-eyebrow">PENDING REVIEW</span>
                      {item.simulated_case && (
                        <span className="hlb-tag accent font-mono">
                          Kasus {item.simulated_case}
                        </span>
                      )}
                    </div>
                    <BentoArrowButton
                      onClick={() => setSelectedAttendance(item)}
                      ariaLabel={`Periksa presensi ${item.name || item.nim}`}
                    />
                  </div>

                  {/* Student Identity */}
                  <div>
                    <h3 className="font-display font-bold text-lg text-[var(--ink)] tracking-tight leading-snug">
                      {item.name || 'Mahasiswa'}
                    </h3>
                    <p className="font-mono text-xs text-[var(--soft)] mt-0.5">
                      NIM {item.nim}
                    </p>
                  </div>

                  {/* Similarity Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="text-[var(--soft)] uppercase tracking-wider">
                        Skor Kemiripan Wajah
                      </span>
                      <span className="font-bold text-[var(--ink)] tabular-nums">
                        {scorePct}%
                      </span>
                    </div>
                    <div className="hlb-progress">
                      <div style={{ width: `${scorePct}%` }} />
                    </div>
                  </div>

                  {/* Metrics Row */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-2xl bg-[var(--surface-alt)] border border-[var(--line)] px-3.5 py-2.5">
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-[var(--soft)]">
                        Jarak GPS
                      </span>
                      <span className="font-mono font-bold text-xs text-[var(--ink)] tabular-nums mt-0.5 block">
                        {formatDistance(item.distance_meters)}
                      </span>
                    </div>
                    <div className="rounded-2xl bg-[var(--surface-alt)] border border-[var(--line)] px-3.5 py-2.5">
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-[var(--soft)]">
                        Keterlambatan
                      </span>
                      <span className="font-mono font-bold text-xs text-[var(--ink)] tabular-nums mt-0.5 block">
                        {item.late_minutes} menit
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                <div className="pt-2 border-t border-[var(--line)] flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] text-[var(--soft)] truncate">
                    {item.decision_reason || 'Perlu tinjauan visual dosen'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedAttendance(item)}
                    className="hlb-btn-primary text-xs font-mono uppercase tracking-wider px-4 py-2 shrink-0 cursor-pointer"
                  >
                    Periksa
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {selectedAttendance && (
        <LecturerResolveModal
          attendance={selectedAttendance}
          onClose={() => setSelectedAttendance(null)}
          onResolve={handleResolve}
          isSubmitting={isSubmitting}
        />
      )}
    </div>
  );
};
