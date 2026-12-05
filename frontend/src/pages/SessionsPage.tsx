import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Navigation,
  PlusCircle,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { createSession, fetchSessions } from '../api';
import { DEFAULT_CLASSROOM } from '../config';
import { BentoPulseBadge } from '../components/BentoPrimitives';
import type { SessionCreateInput, SessionInfo } from '../types';

export const SessionsPage: React.FC = () => {
  const [sessions, setSessions] = useState<SessionInfo[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [showCreateForm, setShowCreateForm] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  // Form State
  const now = new Date();
  const later = new Date(now.getTime() + 90 * 60 * 1000); // +90 mins

  const toInputDateTime = (d: Date) => {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
      d.getHours()
    )}:${pad(d.getMinutes())}`;
  };

  const [formData, setFormData] = useState<SessionCreateInput>({
    course_code: 'IF3201',
    course_name: 'Kecerdasan Buatan & Pengenalan Pola',
    room_name: DEFAULT_CLASSROOM.name,
    latitude: DEFAULT_CLASSROOM.latitude,
    longitude: DEFAULT_CLASSROOM.longitude,
    radius_m: DEFAULT_CLASSROOM.maxDistanceMeters,
    starts_at: toInputDateTime(now),
    ends_at: toInputDateTime(later),
  });

  const loadSessionsList = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchSessions(50);
      setSessions(data);
    } catch (err) {
      console.error('Gagal mengambil daftar sesi:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSessionsList();
  }, [loadSessionsList]);

  const handleGetCurrentGps = () => {
    if (!navigator.geolocation) {
      alert('Browser tidak mendukung geolokasi GPS.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setFormData((prev) => ({
          ...prev,
          latitude: Number(pos.coords.latitude.toFixed(6)),
          longitude: Number(pos.coords.longitude.toFixed(6)),
        }));
      },
      (err) => alert(`Gagal membaca GPS: ${err.message}`),
      { enableHighAccuracy: true }
    );
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.course_code.trim() || !formData.course_name.trim()) {
      setFeedback({ type: 'error', message: 'Kode dan nama mata kuliah wajib diisi.' });
      return;
    }

    setIsCreating(true);
    setFeedback(null);

    try {
      const newSession = await createSession({
        ...formData,
        starts_at: new Date(formData.starts_at).toISOString(),
        ends_at: new Date(formData.ends_at).toISOString(),
      });
      setFeedback({
        type: 'success',
        message: `Sesi "${newSession.course_name}" berhasil dibuka!`,
      });
      setShowCreateForm(false);
      await loadSessionsList();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal membuat sesi perkuliahan.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setIsCreating(false);
    }
  };

  const formatDateTime = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const activeCount = sessions.filter((s) => s.is_open).length;
  const closedCount = Math.max(0, sessions.length - activeCount);

  return (
    <div className="max-w-6xl mx-auto space-y-5 font-sans">
      {/* Bento Header & Active Summary Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Hero Tile (.bento-dark, span 6) */}
        <div className="bento-dark lg:col-span-6 p-6 flex flex-col justify-between gap-5">
          <div>
            <span className="bento-eyebrow">MANAJEMEN SESI • GEOFENCE</span>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight leading-[1.15] mt-3">
              Sesi Perkuliahan
            </h1>
            <p className="text-sm text-[var(--soft)] mt-2 leading-relaxed">
              Pengaturan ruang kelas, koordinat geofence GPS, dan jendela waktu presensi mahasiswa.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => setShowCreateForm((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider bg-[var(--bento-cyan)] text-[#0A0C0F] hover:opacity-90 active:scale-[0.98] transition cursor-pointer"
            >
              {showCreateForm ? (
                <X className="w-3.5 h-3.5" />
              ) : (
                <PlusCircle className="w-3.5 h-3.5" />
              )}
              <span>{showCreateForm ? 'Tutup Formulir' : 'Buka Sesi Kuliah'}</span>
            </button>
            <button
              type="button"
              onClick={() => void loadSessionsList()}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-mono font-semibold uppercase tracking-wider border border-white/25 text-[var(--ink)] hover:bg-white/10 transition cursor-pointer disabled:opacity-50"
              title="Segarkan data"
              aria-label="Segarkan data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Segarkan</span>
            </button>
          </div>
        </div>

        {/* Active Sessions Tile (.bento-yellow, span 3) */}
        <div className="bento-yellow lg:col-span-3 p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="bento-eyebrow">SESI AKTIF</span>
            <BentoPulseBadge size={34} active={activeCount > 0} />
          </div>
          <div>
            <div className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight leading-none tabular-nums">
              {activeCount}
            </div>
            <p className="font-mono text-[11px] text-[var(--soft)] mt-2">
              {activeCount > 0 ? 'Jendela presensi terbuka' : 'Belum ada kelas aktif'}
            </p>
          </div>
        </div>

        {/* Total / Closed Sessions Tile (.bento-sage, span 3) */}
        <div className="bento-sage lg:col-span-3 p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="bento-eyebrow">TOTAL TERDAFTAR</span>
            <Calendar className="w-4 h-4 text-[var(--ink)] opacity-75" />
          </div>
          <div>
            <div className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight leading-none tabular-nums text-[var(--ink)]">
              {sessions.length}
            </div>
            <p className="font-mono text-[11px] text-[var(--soft)] mt-2 tabular-nums">
              {closedCount} sesi telah selesai
            </p>
          </div>
        </div>
      </div>

      {feedback && (
        <div
          className={`hlb-alert ${
            feedback.type === 'success' ? 'success' : 'danger'
          } flex items-center justify-between gap-3 p-4 text-sm font-medium text-[var(--ink)]`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[var(--green)] shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-[var(--red)] shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="hlb-btn-secondary text-[11px] font-mono uppercase tracking-wider px-3 py-1 cursor-pointer shrink-0"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Form Pembuatan Sesi (.bento-card) */}
      {showCreateForm && (
        <div className="bento-card p-6 space-y-5">
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--line)]">
            <div>
              <span className="bento-eyebrow">FORMULIR SESI BARU</span>
              <h2 className="font-display font-bold text-xl text-[var(--ink)] tracking-tight mt-2">
                Konfigurasi Ruang &amp; Geofence GPS
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              aria-label="Tutup formulir"
              className="hlb-theme-btn"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--soft)] mb-1.5">
                  Kode Mata Kuliah
                </label>
                <input
                  type="text"
                  required
                  value={formData.course_code}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, course_code: e.target.value }))
                  }
                  placeholder="IF3201"
                  className="hlb-input w-full text-sm font-mono px-3.5 py-2.5"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--soft)] mb-1.5">
                  Nama Mata Kuliah
                </label>
                <input
                  type="text"
                  required
                  value={formData.course_name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, course_name: e.target.value }))
                  }
                  placeholder="Kecerdasan Buatan"
                  className="hlb-input w-full text-sm px-3.5 py-2.5"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--soft)] mb-1.5">
                  Ruang Kelas / Lokasi
                </label>
                <input
                  type="text"
                  value={formData.room_name || ''}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, room_name: e.target.value }))
                  }
                  placeholder="Lab Komputer Lt. 3"
                  className="hlb-input w-full text-sm px-3.5 py-2.5"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--soft)] mb-1.5">
                  Radius Geofence (meter)
                </label>
                <input
                  type="number"
                  min={10}
                  max={500}
                  required
                  value={formData.radius_m}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, radius_m: Number(e.target.value) }))
                  }
                  className="hlb-input w-full text-sm font-mono tabular-nums px-3.5 py-2.5"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--soft)]">
                    Latitude Kelas
                  </label>
                  <button
                    type="button"
                    onClick={handleGetCurrentGps}
                    className="hlb-chip text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Navigation className="w-3 h-3" />
                    <span>Gunakan Posisi Saya</span>
                  </button>
                </div>
                <input
                  type="number"
                  step="0.000001"
                  required
                  value={formData.latitude}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, latitude: Number(e.target.value) }))
                  }
                  className="hlb-input w-full text-sm font-mono tabular-nums px-3.5 py-2.5"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--soft)] mb-1.5">
                  Longitude Kelas
                </label>
                <input
                  type="number"
                  step="0.000001"
                  required
                  value={formData.longitude}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, longitude: Number(e.target.value) }))
                  }
                  className="hlb-input w-full text-sm font-mono tabular-nums px-3.5 py-2.5"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--soft)] mb-1.5">
                  Waktu Mulai Kuliah
                </label>
                <input
                  type="datetime-local"
                  required
                  value={formData.starts_at}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, starts_at: e.target.value }))
                  }
                  className="hlb-input w-full text-sm font-mono px-3.5 py-2.5"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--soft)] mb-1.5">
                  Waktu Selesai (Batas Akhir)
                </label>
                <input
                  type="datetime-local"
                  required
                  value={formData.ends_at}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, ends_at: e.target.value }))
                  }
                  className="hlb-input w-full text-sm font-mono px-3.5 py-2.5"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--line)] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="hlb-btn-secondary text-xs font-mono uppercase tracking-wider px-4 py-2.5 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isCreating}
                className="hlb-btn-primary text-xs font-mono uppercase tracking-wider px-5 py-2.5 cursor-pointer disabled:opacity-50"
              >
                {isCreating ? 'Menyimpan Sesi...' : 'Aktifkan Sesi Kuliah'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Sessions List Section */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5">
            <span className="bento-eyebrow">DAFTAR SESI</span>
            <h2 className="font-display font-bold text-lg text-[var(--ink)] tracking-tight">
              Sesi Kuliah Terdaftar
            </h2>
          </div>
          <span className="font-mono text-xs text-[var(--soft)] tabular-nums">
            {sessions.length} Sesi
          </span>
        </div>

        {isLoading ? (
          <div className="bento-card py-14 flex flex-col items-center justify-center text-[var(--soft)] gap-2.5">
            <RefreshCw className="w-6 h-6 animate-spin text-[var(--soft)]" />
            <span className="font-mono text-xs uppercase tracking-wider">
              Memuat data sesi perkuliahan...
            </span>
          </div>
        ) : sessions.length === 0 ? (
          <div className="bento-card py-14 px-6 text-center space-y-2">
            <p className="font-display font-bold text-xl text-[var(--ink)] tracking-tight">
              Belum Ada Sesi Perkuliahan
            </p>
            <p className="text-sm text-[var(--soft)] max-w-md mx-auto">
              Klik &quot;Buka Sesi Kuliah&quot; di atas untuk membuka jendela presensi baru.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sessions.map((item) => (
              <div
                key={item.id}
                className={`${
                  item.is_open ? 'bento-sage' : 'bento-card'
                } p-5 flex flex-col justify-between gap-4`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="bento-eyebrow">
                        {item.is_open ? 'AKTIF' : 'TUTUP'}
                      </span>
                      <span className="hlb-tag neutral font-mono">
                        {item.course_code}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[var(--soft)] tabular-nums">
                      ID #{item.id}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-lg text-[var(--ink)] tracking-tight leading-snug">
                    {item.course_name}
                  </h3>

                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-2xl bg-[var(--surface)]/80 border border-[var(--line)] px-3 py-2 flex items-center gap-2 min-w-0">
                      <MapPin className="w-3.5 h-3.5 text-[var(--ink)] shrink-0" />
                      <span className="truncate text-[var(--ink)] font-medium">
                        {item.room_name || 'Ruang Kuliah'}
                      </span>
                    </div>
                    <div className="rounded-2xl bg-[var(--surface)]/80 border border-[var(--line)] px-3 py-2 flex items-center gap-2 font-mono tabular-nums">
                      <ShieldCheck className="w-3.5 h-3.5 text-[var(--ink)] shrink-0" />
                      <span className="text-[var(--ink)] font-semibold">
                        Radius ≤{item.radius_m}m
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--line)] flex items-center justify-between gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--soft)] tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-[var(--ink)] shrink-0" />
                    <span>
                      {formatDateTime(item.starts_at)} – {formatDateTime(item.ends_at)}
                    </span>
                  </span>

                  {item.is_open && item.seconds_until_close ? (
                    <span className="hlb-tag ok font-mono tabular-nums">
                      Tutup dlm {Math.round(item.seconds_until_close / 60)}m
                    </span>
                  ) : (
                    <span className={`hlb-tag ${item.is_open ? 'ok' : 'neutral'}`}>
                      {item.is_open ? 'Terbuka' : 'Selesai'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
