import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  History,
  Info,
  RefreshCw,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { CameraCapture } from '../components/CameraCapture';
import { PresensiStatusCard } from '../components/PresensiStatusCard';
import { CourseSelect } from '../components/CourseSelect';
import { GpsMapCard } from '../components/GpsMapCard';
import { AttendanceSuccessModal } from '../components/AttendanceSuccessModal';
import { BentoStepBar } from '../components/BentoPrimitives';
import { fetchActiveSessions, fetchAttendances, submitPresensi } from '../api';
import { DEFAULT_CLASSROOM } from '../config';
import { formatDistance } from '../utils/geo';
import type { AttendanceRecord, AttendanceStatus, PresensiResponse, SessionInfo } from '../types';
import type { Session } from '../auth';
import { IconClassroom } from '../components/icons/FlaticonIcons';

interface PresensiPageProps {
  student: Session;
}

const STATUS_LABEL: Record<AttendanceStatus, string> = {
  HADIR: 'Hadir',
  TERLAMBAT: 'Terlambat',
  PERLU_VERIFIKASI_DOSEN: 'Review Dosen',
  TIDAK_SAH: 'Ditolak',
};

const formatTimestamp = (timestamp: string): string => {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return timestamp;
  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const PresensiPage: React.FC<PresensiPageProps> = ({ student }) => {
  const [activeSessions, setActiveSessions] = useState<SessionInfo[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<number | null>(null);
  const [isLoadingSessions, setIsLoadingSessions] = useState<boolean>(true);

  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [isLoadingRecords, setIsLoadingRecords] = useState<boolean>(true);

  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<PresensiResponse | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [simulatedLateMinutes, setSimulatedLateMinutes] = useState<number>(5);

  const loadSessions = useCallback(async () => {
    setIsLoadingSessions(true);
    try {
      const sessions = await fetchActiveSessions();
      setActiveSessions(sessions);
      if (sessions.length > 0) {
        setSelectedSessionId((prev) => {
          if (prev && sessions.some((s) => s.id === prev)) return prev;
          return sessions[0].id;
        });
      } else {
        setSelectedSessionId(null);
      }
    } catch (err) {
      console.error('Gagal memuat sesi aktif:', err);
    } finally {
      setIsLoadingSessions(false);
    }
  }, []);

  const loadRecords = useCallback(async () => {
    setIsLoadingRecords(true);
    try {
      const data = await fetchAttendances();
      setRecords(data.filter((record) => record.nim === student.nim));
    } catch (err) {
      console.error('Gagal memuat riwayat presensi', err);
    } finally {
      setIsLoadingRecords(false);
    }
  }, [student.nim]);

  useEffect(() => {
    void loadSessions();
    void loadRecords();
  }, [loadSessions, loadRecords]);

  const selectedSession = activeSessions.find((s) => s.id === selectedSessionId) ?? null;

  const targetLocation = selectedSession
    ? {
        latitude: selectedSession.room_lat,
        longitude: selectedSession.room_lon,
        radiusMeters: selectedSession.radius_m || 50,
        roomName: selectedSession.room_name || DEFAULT_CLASSROOM.name,
      }
    : {
        latitude: DEFAULT_CLASSROOM.latitude,
        longitude: DEFAULT_CLASSROOM.longitude,
        radiusMeters: DEFAULT_CLASSROOM.maxDistanceMeters,
        roomName: DEFAULT_CLASSROOM.name,
      };

  const alreadyAttendedThisSession =
    selectedSessionId !== null &&
    records.some((record) => record.session_id === selectedSessionId);

  const handleSubmit = async () => {
    setErrorMessage(null);

    if (!selectedSessionId) {
      setErrorMessage('Pilih sesi perkuliahan aktif terlebih dahulu.');
      return;
    }

    if (!capturedImage) {
      setErrorMessage('Ambil atau unggah foto wajah terlebih dahulu.');
      return;
    }

    if (latitude === null || longitude === null) {
      setErrorMessage('Koordinat GPS belum dipilih. Klik tombol "GPS Asli Saya" atau gunakan preset simulasi uji coba pada kartu lokasi.');
      return;
    }

    const currentLat = latitude;
    const currentLon = longitude;

    setIsSubmitting(true);

    try {
      const res = await submitPresensi({
        session_id: selectedSessionId,
        face_image: capturedImage,
        latitude: currentLat,
        longitude: currentLon,
        gps_accuracy: accuracy ?? 10,
        simulated_late_minutes: simulatedLateMinutes,
      });

      setResult(res);
      setIsModalOpen(true);
      await loadRecords();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Terjadi kendala saat mengirim presensi.';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const recentRecords = records.slice(0, 3);

  const hasSessionReady = selectedSessionId !== null;
  const hasPhotoReady = Boolean(capturedImage);
  const hasGpsReady = latitude !== null && longitude !== null;
  const readinessSteps = [
    { key: 'sesi', label: 'Sesi', ready: hasSessionReady },
    { key: 'foto', label: 'Foto Wajah', ready: hasPhotoReady },
    { key: 'gps', label: 'GPS', ready: hasGpsReady },
  ];
  const readyCount = readinessSteps.filter((step) => step.ready).length;

  return (
    <div className="max-w-6xl mx-auto space-y-4 sm:space-y-5">
      {/* Top: Asymmetric 3-Tile Bento Status Strip */}
      <PresensiStatusCard student={student} records={records} />

      {/* Middle: 12-Column Responsive Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left 7 Columns: Course Session Selector + Live Camera Capture */}
        <div className="lg:col-span-7 space-y-4 min-w-0">
          {/* Active Course Session Tile */}
          <div className="bento-card p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-1.5 min-w-0">
                <span className="bento-eyebrow">Sesi Aktif</span>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[var(--bento-sage)] flex items-center justify-center text-[var(--ink)] shrink-0">
                    <IconClassroom className="w-4 h-4" />
                  </div>
                  <h2 className="font-display font-bold text-lg sm:text-xl text-[var(--ink)] leading-tight truncate">
                    Sesi Perkuliahan Aktif
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void loadSessions()}
                disabled={isLoadingSessions}
                className="hlb-chip shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingSessions ? 'animate-spin' : ''}`} />
                <span>Segarkan</span>
              </button>
            </div>

            {isLoadingSessions ? (
              <div className="py-6 text-center font-mono text-xs text-[var(--soft)]">
                Memeriksa jadwal sesi perkuliahan...
              </div>
            ) : activeSessions.length === 0 ? (
              <div className="hlb-alert info p-4 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Info className="w-4 h-4 text-[var(--ink)] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-sans font-semibold text-[var(--ink)]">
                      Belum Ada Sesi Kuliah Terbuka
                    </p>
                    <p className="mt-0.5 font-sans text-[var(--soft)] text-xs leading-relaxed">
                      Dosen belum membuka jendela presensi untuk hari ini. Klik tombol di samping untuk memuat sesi terbaru.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void loadSessions()}
                  disabled={isLoadingSessions}
                  className="hlb-btn-secondary font-mono text-[11px] uppercase tracking-wider px-4 py-2 shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingSessions ? 'animate-spin' : ''}`} />
                  <span>Muat Sesi</span>
                </button>
              </div>
            ) : (
              <CourseSelect
                sessions={activeSessions}
                selectedSessionId={selectedSessionId}
                onSelectSession={(id) => setSelectedSessionId(id)}
                records={records}
              />
            )}
          </div>

          {/* Live Camera Capture Tile */}
          <CameraCapture
            onCapture={(image) => setCapturedImage(image)}
            capturedImage={capturedImage}
            onClearCapture={() => setCapturedImage(null)}
            disabled={isSubmitting}
            enableRealtimePreview
          />
        </div>

        {/* Right 5 Columns: Readiness & CTA + GPS Map + Recent History */}
        <div className="lg:col-span-5 space-y-4 min-w-0">
          {/* Verification Readiness Step Bar & Submit CTA Tile */}
          <div className="bento-dark p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="bento-eyebrow">Kesiapan Verifikasi</span>
              <span className="font-mono text-[11px] font-semibold text-[var(--bento-cyan)] tabular-nums">
                {readyCount}/3 Siap
              </span>
            </div>

            <BentoStepBar
              current={readyCount}
              total={3}
              label="Kelengkapan Data Presensi"
            />

            <div className="grid grid-cols-3 gap-2">
              {readinessSteps.map((step) => (
                <div
                  key={step.key}
                  className={`rounded-xl px-2.5 py-2 border text-center transition-colors ${
                    step.ready
                      ? 'bg-[var(--bento-cyan)]/15 border-[var(--bento-cyan)]/50 text-[#F6F7F9]'
                      : 'bg-white/5 border-white/10 text-[var(--bento-dark-soft)]'
                  }`}
                >
                  <div className="flex items-center justify-center gap-1">
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${
                        step.ready ? 'text-[var(--bento-cyan)]' : 'opacity-35'
                      }`}
                    />
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider truncate">
                      {step.label}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {alreadyAttendedThisSession && (
              <div className="rounded-2xl bg-white/10 border border-white/15 p-3 text-xs flex items-start gap-2.5">
                <Info className="w-4 h-4 text-[var(--bento-cyan)] shrink-0 mt-0.5" />
                <div>
                  <span className="font-sans font-semibold text-[#F6F7F9] block">
                    Sesi Sudah Pernah Tercatat
                  </span>
                  <p className="mt-0.5 font-sans leading-relaxed text-[var(--bento-dark-soft)]">
                    Anda telah mengirim presensi untuk sesi ini. Mengirim ulang akan memperbarui status secara idempoten.
                  </p>
                </div>
              </div>
            )}

            {errorMessage && (
              <div className="rounded-2xl bg-[#3B1D20] border border-[#F87171]/60 p-3 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-[#F87171] shrink-0 mt-0.5" />
                <div>
                  <span className="font-sans font-semibold text-[#F6F7F9] block">
                    Presensi Gagal
                  </span>
                  <p className="mt-0.5 font-sans leading-relaxed text-[#FCA5A5]">
                    {errorMessage}
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting || activeSessions.length === 0}
                className={`w-full h-12 px-5 rounded-full font-display font-bold text-xs sm:text-sm tracking-tight transition-all flex items-center justify-center gap-2 ${
                  isSubmitting || activeSessions.length === 0
                    ? 'bg-white/10 text-white/40 border border-white/15 cursor-not-allowed'
                    : 'bg-[var(--bento-cyan)] text-[#0A0C0F] hover:opacity-90 active:scale-[0.985] cursor-pointer'
                }`}
              >
                <Send className={`w-4 h-4 ${isSubmitting ? 'animate-spin' : ''}`} />
                <span>{isSubmitting ? 'Memproses Biometrik...' : 'Kirim Presensi Wajah & GPS'}</span>
              </button>

              {activeSessions.length === 0 && (
                <p className="font-sans text-[11px] text-[var(--bento-dark-soft)] text-center leading-relaxed">
                  Tombol aktif setelah sesi perkuliahan dibuka. Klik &quot;Segarkan&quot; di panel kiri.
                </p>
              )}
            </div>
          </div>

          {/* GPS Location Tile */}
          <GpsMapCard
            latitude={latitude}
            longitude={longitude}
            accuracy={accuracy}
            target={targetLocation}
            simulatedLateMinutes={simulatedLateMinutes}
            onLateMinutesChange={(mins) => setSimulatedLateMinutes(mins)}
            onGpsChange={(lat, lon, acc) => {
              setLatitude(lat);
              setLongitude(lon);
              setAccuracy(acc);
            }}
          />

          {/* Recent Attendance Tile */}
          <div className="bento-lilac p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="space-y-1">
                <span className="bento-eyebrow">Riwayat Terbaru</span>
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-[var(--ink)]" />
                  <h3 className="font-display font-bold text-lg text-[var(--ink)] leading-none">
                    Riwayat Terakhir Anda
                  </h3>
                </div>
              </div>
              <span className="hlb-tag dark tabular-nums">
                {records.length} Catatan
              </span>
            </div>

            <div className="space-y-2">
              {isLoadingRecords ? (
                <div className="rounded-2xl bg-[var(--surface)]/75 py-5 text-center font-mono text-[var(--soft)] text-xs">
                  Memuat riwayat presensi...
                </div>
              ) : recentRecords.length === 0 ? (
                <div className="rounded-2xl bg-[var(--surface)]/75 py-5 px-4 text-center font-sans text-[var(--soft)] text-xs">
                  Belum ada presensi tercatat. Pilih sesi aktif lalu kirim swafoto dan GPS untuk memulai.
                </div>
              ) : (
                recentRecords.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-[var(--surface)] border border-[var(--edge)]/20 px-3.5 py-3 flex items-center justify-between gap-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-sans font-semibold text-[var(--ink)] block truncate">
                        {item.course_name ? `${item.course_name} • ` : ''}
                        {formatTimestamp(item.timestamp)}
                      </span>
                      <span className="text-[11px] text-[var(--soft)] font-mono mt-0.5 block tabular-nums">
                        Skor {(item.similarity_score * 100).toFixed(1)}% • {formatDistance(item.distance_meters)}
                        {item.late_minutes > 0 ? ` • +${item.late_minutes}m` : ''}
                      </span>
                    </div>

                    <span
                      className={`shrink-0 inline-flex items-center gap-1 ${
                        item.status === 'HADIR'
                          ? 'hlb-tag ok'
                          : item.status === 'TERLAMBAT'
                          ? 'hlb-tag accent'
                          : item.status === 'PERLU_VERIFIKASI_DOSEN'
                          ? 'hlb-tag paper'
                          : 'hlb-tag warn'
                      }`}
                    >
                      {item.status === 'HADIR' && <CheckCircle2 className="w-3 h-3 shrink-0" />}
                      {item.status === 'TERLAMBAT' && <Clock className="w-3 h-3 shrink-0" />}
                      {item.status === 'PERLU_VERIFIKASI_DOSEN' && (
                        <ShieldAlert className="w-3 h-3 shrink-0" />
                      )}
                      {item.status === 'TIDAK_SAH' && <AlertCircle className="w-3 h-3 shrink-0" />}
                      <span>{STATUS_LABEL[item.status]}</span>
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && result && (
        <AttendanceSuccessModal result={result} onClose={() => setIsModalOpen(false)} />
      )}
    </div>
  );
};
