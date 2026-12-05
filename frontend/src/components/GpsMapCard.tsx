import React, { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  MapPin,
  Navigation,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { formatDistance, getCoordinatesAtDistance, haversineDistance } from '../utils/geo';
import { IconGpsRadar } from './icons/FlaticonIcons';
import { DEFAULT_CLASSROOM } from '../config';

interface TargetLocation {
  latitude: number;
  longitude: number;
  radiusMeters: number;
  roomName?: string | null;
}

interface GpsMapCardProps {
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  onGpsChange: (lat: number, lon: number, accuracy: number) => void;
  target?: TargetLocation | null;
  simulatedLateMinutes?: number;
  onLateMinutesChange?: (minutes: number) => void;
}

type ScenarioType = 'real' | 'in_class' | 'drift' | 'outside' | 'city' | null;

export const GpsMapCard: React.FC<GpsMapCardProps> = ({
  latitude,
  longitude,
  accuracy,
  onGpsChange,
  target,
  simulatedLateMinutes = 5,
  onLateMinutesChange,
}) => {
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [locatingError, setLocatingError] = useState<string | null>(null);
  const [showSimPanel, setShowSimPanel] = useState<boolean>(true);
  const [activeScenario, setActiveScenario] = useState<ScenarioType>(null);

  // Fallback ke UINSU Tuntungan bila target sesi belum dipilih
  const effectiveTarget: TargetLocation = target || {
    latitude: DEFAULT_CLASSROOM.latitude,
    longitude: DEFAULT_CLASSROOM.longitude,
    radiusMeters: DEFAULT_CLASSROOM.maxDistanceMeters,
    roomName: DEFAULT_CLASSROOM.name,
  };

  const currentDistance =
    latitude !== null && longitude !== null
      ? Math.round(
          haversineDistance(
            latitude,
            longitude,
            effectiveTarget.latitude,
            effectiveTarget.longitude
          )
        )
      : null;

  const radius = effectiveTarget.radiusMeters || 50;

  const status =
    currentDistance === null
      ? {
          label: 'Menunggu GPS',
          desc: 'Gunakan GPS asli perangkat atau pilih skenario simulasi uji coba di bawah.',
          tagClass: 'hlb-tag neutral',
          alertClass: 'hlb-alert info',
        }
      : currentDistance <= radius
      ? {
          label: `Valid ≤${radius}m`,
          desc: 'Presensi sah: posisi berada di dalam radius ruang kelas UINSU.',
          tagClass: 'hlb-tag ok',
          alertClass: 'hlb-alert success',
        }
      : currentDistance <= radius * 2
      ? {
          label: `GPS Drift (${radius + 1}–${radius * 2}m)`,
          desc: 'UU PDP Pasal 10 ayat (1): Sinyal terdegradasi beton gedung, dialihkan ke verifikasi dosen.',
          tagClass: 'hlb-tag paper',
          alertClass: 'hlb-alert info',
        }
      : {
          label: `Luar Geofence >${radius * 2}m`,
          desc: `Jarak terlalu jauh (${formatDistance(currentDistance)} dari UINSU Tuntungan). Presensi akan ditolak otomatis.`,
          tagClass: 'hlb-tag warn',
          alertClass: 'hlb-alert danger',
        };

  const isAccuracyPoor = accuracy !== null && accuracy > 50;

  // 1. Ambil GPS asli dari perangkat browser
  const handleGetLiveLocation = () => {
    if (!navigator.geolocation) {
      setLocatingError('Browser tidak mendukung sensor geolokasi GPS.');
      return;
    }

    setIsLocating(true);
    setLocatingError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const acc = pos.coords.accuracy || 10;
        setActiveScenario('real');
        onGpsChange(pos.coords.latitude, pos.coords.longitude, acc);
      },
      (err) => {
        setIsLocating(false);
        setLocatingError(`Gagal membaca sinyal GPS: ${err.message}. Pastikan izin lokasi aktif.`);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  // 2. Terapkan skenario preset simulasi prototype
  const applyPresetScenario = (scenario: 'in_class' | 'drift' | 'outside' | 'city') => {
    setLocatingError(null);
    setActiveScenario(scenario);

    if (scenario === 'in_class') {
      // 15 meter dari target UINSU Tuntungan (SAH)
      const c = getCoordinatesAtDistance(effectiveTarget.latitude, effectiveTarget.longitude, 15);
      onGpsChange(c.latitude, c.longitude, 5);
    } else if (scenario === 'drift') {
      // 70 meter dari target UINSU Tuntungan (Human Oversight UU PDP)
      const c = getCoordinatesAtDistance(effectiveTarget.latitude, effectiveTarget.longitude, 70);
      onGpsChange(c.latitude, c.longitude, 35);
    } else if (scenario === 'outside') {
      // 500 meter di luar gerbang kampus UINSU
      const c = getCoordinatesAtDistance(effectiveTarget.latitude, effectiveTarget.longitude, 500);
      onGpsChange(c.latitude, c.longitude, 15);
    } else if (scenario === 'city') {
      // Pusat Kota Medan (~18 km dari UINSU Tuntungan)
      onGpsChange(3.592200, 98.678300, 15);
    }
  };

  const gmapsDirUrl =
    latitude !== null && longitude !== null
      ? `https://www.google.com/maps/dir/?api=1&origin=${latitude},${longitude}&destination=${effectiveTarget.latitude},${effectiveTarget.longitude}`
      : `https://www.google.com/maps?q=${effectiveTarget.latitude},${effectiveTarget.longitude}`;

  return (
    <div className="bento-card p-5 space-y-4">
      {/* Target Location Header */}
      <div className="space-y-3 pb-3.5 border-b border-[var(--line)]">
        <div className="flex items-center justify-between gap-2">
          <span className="bento-eyebrow">Lokasi Geofence</span>
          <a
            href={gmapsDirUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hlb-chip"
            title="Buka titik target di Google Maps"
          >
            <ExternalLink className="w-3 h-3" />
            <span>Maps</span>
          </a>
        </div>

        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-xl bg-[var(--bento-sage)] flex items-center justify-center shrink-0 text-[var(--ink)]">
              <IconGpsRadar className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-display font-bold text-base sm:text-lg text-[var(--ink)] leading-tight truncate">
                {effectiveTarget.roomName}
              </h3>
              <p className="text-[11px] text-[var(--soft)] font-mono mt-0.5 tabular-nums truncate">
                {effectiveTarget.latitude.toFixed(5)}, {effectiveTarget.longitude.toFixed(5)} • ≤{radius}m
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGetLiveLocation}
            disabled={isLocating}
            className="hlb-btn-primary text-[11px] uppercase tracking-wider px-4 py-2 shrink-0"
            title="Deteksi posisi GPS asli perangkat saat ini"
          >
            <Navigation className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
            <span>{isLocating ? 'Mendeteksi...' : 'GPS Asli Saya'}</span>
          </button>
        </div>
      </div>

      {/* Real-time Distance & Geofence Status */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
        <div className="rounded-2xl bg-[var(--surface-alt)] border border-[var(--line)] p-3 flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--soft)]">
            Geofence
          </span>
          <span className={status.tagClass}>{status.label}</span>
        </div>

        <div className="rounded-2xl bg-[var(--surface-alt)] border border-[var(--line)] p-3 flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--soft)]">
            Jarak Kelas
          </span>
          <div className="text-right">
            <span className="font-display font-bold text-lg text-[var(--ink)] leading-none tabular-nums">
              {formatDistance(currentDistance)}
            </span>
            {currentDistance !== null && currentDistance >= 1000 && (
              <span className="text-[10px] text-[var(--soft)] font-mono block tabular-nums">
                ({currentDistance.toLocaleString('id-ID')} m)
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Status explanation callout */}
      {currentDistance !== null && (
        <div className={`${status.alertClass} p-3 text-xs leading-relaxed font-sans`}>
          <p className="font-semibold text-[var(--ink)]">{status.desc}</p>
        </div>
      )}

      {/* Coordinate Display */}
      {latitude !== null && longitude !== null && (
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-[var(--bento-sage)] text-[11px] font-mono text-[var(--ink)] tabular-nums">
          <span className="flex items-center gap-1.5 min-w-0">
            <MapPin className="w-3.5 h-3.5 text-[var(--ink)] shrink-0" />
            <span className="truncate">
              {latitude.toFixed(6)}, {longitude.toFixed(6)}
            </span>
          </span>
          {accuracy !== null && (
            <span className="flex items-center gap-1 font-semibold shrink-0">
              {isAccuracyPoor ? (
                <ShieldAlert className="w-3.5 h-3.5 text-[var(--red)]" />
              ) : (
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--green)]" />
              )}
              <span>±{Math.round(accuracy)}m</span>
            </span>
          )}
        </div>
      )}

      {/* Prototype Testing Panel */}
      <div className="pt-3 space-y-3 border-t border-[var(--line)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--ink)]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--soft)] shrink-0" />
            <span>Simulasi Uji Coba</span>
          </div>
          <button
            type="button"
            onClick={() => setShowSimPanel((prev) => !prev)}
            className="hlb-chip"
          >
            <span>{showSimPanel ? 'Sembunyikan' : 'Buka Panel'}</span>
          </button>
        </div>

        {showSimPanel && (
          <div className="space-y-3.5 p-3.5 rounded-2xl bg-[var(--surface-alt)] border border-[var(--line)]">
            <p className="font-sans text-xs text-[var(--soft)] leading-relaxed">
              Pilih preset jarak untuk menguji logika geofence &amp; Human Oversight:
            </p>

            {/* Quick Preset Buttons */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => applyPresetScenario('in_class')}
                className={`p-2.5 rounded-xl border-[1.25px] text-left transition-colors cursor-pointer text-xs ${
                  activeScenario === 'in_class'
                    ? 'bg-[var(--bento-yellow)] text-[var(--bento-accent-ink)] border-transparent'
                    : 'bg-[var(--surface)] hover:bg-[var(--hover)] text-[var(--ink)] border-[var(--line)]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <MapPin
                    className={`w-3.5 h-3.5 shrink-0 ${
                      activeScenario === 'in_class' ? 'text-[var(--bento-accent-ink)]' : 'text-[var(--green)]'
                    }`}
                  />
                  <span className="font-sans font-semibold text-xs">Dalam Kelas</span>
                </div>
                <div
                  className={`text-[10px] font-mono mt-1 ${
                    activeScenario === 'in_class' ? 'opacity-75' : 'text-[var(--soft)]'
                  }`}
                >
                  ~15 m (Sah)
                </div>
              </button>

              <button
                type="button"
                onClick={() => applyPresetScenario('drift')}
                className={`p-2.5 rounded-xl border-[1.25px] text-left transition-colors cursor-pointer text-xs ${
                  activeScenario === 'drift'
                    ? 'bg-[var(--bento-yellow)] text-[var(--bento-accent-ink)] border-transparent'
                    : 'bg-[var(--surface)] hover:bg-[var(--hover)] text-[var(--ink)] border-[var(--line)]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Compass
                    className={`w-3.5 h-3.5 shrink-0 ${
                      activeScenario === 'drift' ? 'text-[var(--bento-accent-ink)]' : 'text-[var(--orange)]'
                    }`}
                  />
                  <span className="font-sans font-semibold text-xs">GPS Drift</span>
                </div>
                <div
                  className={`text-[10px] font-mono mt-1 ${
                    activeScenario === 'drift' ? 'opacity-75' : 'text-[var(--soft)]'
                  }`}
                >
                  ~70 m (Oversight)
                </div>
              </button>

              <button
                type="button"
                onClick={() => applyPresetScenario('outside')}
                className={`p-2.5 rounded-xl border-[1.25px] text-left transition-colors cursor-pointer text-xs ${
                  activeScenario === 'outside'
                    ? 'bg-[var(--bento-yellow)] text-[var(--bento-accent-ink)] border-transparent'
                    : 'bg-[var(--surface)] hover:bg-[var(--hover)] text-[var(--ink)] border-[var(--line)]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Building2
                    className={`w-3.5 h-3.5 shrink-0 ${
                      activeScenario === 'outside' ? 'text-[var(--bento-accent-ink)]' : 'text-[var(--red)]'
                    }`}
                  />
                  <span className="font-sans font-semibold text-xs">Luar Kampus</span>
                </div>
                <div
                  className={`text-[10px] font-mono mt-1 ${
                    activeScenario === 'outside' ? 'opacity-75' : 'text-[var(--soft)]'
                  }`}
                >
                  ~500 m (Tolak)
                </div>
              </button>

              <button
                type="button"
                onClick={() => applyPresetScenario('city')}
                className={`p-2.5 rounded-xl border-[1.25px] text-left transition-colors cursor-pointer text-xs ${
                  activeScenario === 'city'
                    ? 'bg-[var(--bento-yellow)] text-[var(--bento-accent-ink)] border-transparent'
                    : 'bg-[var(--surface)] hover:bg-[var(--hover)] text-[var(--ink)] border-[var(--line)]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Navigation
                    className={`w-3.5 h-3.5 shrink-0 ${
                      activeScenario === 'city' ? 'text-[var(--bento-accent-ink)]' : 'text-[var(--red)]'
                    }`}
                  />
                  <span className="font-sans font-semibold text-xs">Medan Kota</span>
                </div>
                <div
                  className={`text-[10px] font-mono mt-1 ${
                    activeScenario === 'city' ? 'opacity-75' : 'text-[var(--soft)]'
                  }`}
                >
                  ~18.4 km (Jauh)
                </div>
              </button>
            </div>

            {/* Waktu Kedatangan / Keterlambatan */}
            {onLateMinutesChange && (
              <div className="pt-2.5 border-t border-[var(--line)] space-y-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--soft)] block">
                  Simulasi Waktu Kedatangan:
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => onLateMinutesChange(5)}
                    className={`p-2.5 rounded-xl border-[1.25px] text-center transition-colors cursor-pointer text-xs ${
                      simulatedLateMinutes <= 15
                        ? 'bg-[var(--bento-yellow)] text-[var(--bento-accent-ink)] border-transparent'
                        : 'bg-[var(--surface)] hover:bg-[var(--hover)] text-[var(--ink)] border-[var(--line)]'
                    }`}
                  >
                    <CheckCircle2
                      className={`w-4 h-4 mx-auto mb-1 ${
                        simulatedLateMinutes <= 15 ? 'text-[var(--bento-accent-ink)]' : 'text-[var(--green)]'
                      }`}
                    />
                    <span className="block font-sans font-semibold text-[11px]">Tepat</span>
                    <span
                      className={`text-[10px] font-mono ${
                        simulatedLateMinutes <= 15 ? 'opacity-75' : 'text-[var(--soft)]'
                      }`}
                    >
                      5m
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onLateMinutesChange(20)}
                    className={`p-2.5 rounded-xl border-[1.25px] text-center transition-colors cursor-pointer text-xs ${
                      simulatedLateMinutes > 15 && simulatedLateMinutes <= 30
                        ? 'bg-[var(--bento-yellow)] text-[var(--bento-accent-ink)] border-transparent'
                        : 'bg-[var(--surface)] hover:bg-[var(--hover)] text-[var(--ink)] border-[var(--line)]'
                    }`}
                  >
                    <Clock
                      className={`w-4 h-4 mx-auto mb-1 ${
                        simulatedLateMinutes > 15 && simulatedLateMinutes <= 30
                          ? 'text-[var(--bento-accent-ink)]'
                          : 'text-[var(--orange)]'
                      }`}
                    />
                    <span className="block font-sans font-semibold text-[11px]">Telat</span>
                    <span
                      className={`text-[10px] font-mono ${
                        simulatedLateMinutes > 15 && simulatedLateMinutes <= 30
                          ? 'opacity-75'
                          : 'text-[var(--soft)]'
                      }`}
                    >
                      20m
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onLateMinutesChange(35)}
                    className={`p-2.5 rounded-xl border-[1.25px] text-center transition-colors cursor-pointer text-xs ${
                      simulatedLateMinutes > 30
                        ? 'bg-[var(--bento-yellow)] text-[var(--bento-accent-ink)] border-transparent'
                        : 'bg-[var(--surface)] hover:bg-[var(--hover)] text-[var(--ink)] border-[var(--line)]'
                    }`}
                  >
                    <AlertTriangle
                      className={`w-4 h-4 mx-auto mb-1 ${
                        simulatedLateMinutes > 30 ? 'text-[var(--bento-accent-ink)]' : 'text-[var(--red)]'
                      }`}
                    />
                    <span className="block font-sans font-semibold text-[11px]">Lewat</span>
                    <span
                      className={`text-[10px] font-mono ${
                        simulatedLateMinutes > 30 ? 'opacity-75' : 'text-[var(--soft)]'
                      }`}
                    >
                      &gt;30m
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {locatingError && (
        <div className="hlb-alert danger flex items-center gap-2 p-3 text-xs font-sans">
          <AlertTriangle className="w-4 h-4 text-[var(--red)] shrink-0" />
          <span>{locatingError}</span>
        </div>
      )}
    </div>
  );
};
