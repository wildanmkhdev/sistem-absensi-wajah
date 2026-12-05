import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, ShieldAlert, XCircle } from 'lucide-react';
import type { AttendanceRecord } from '../types';
import type { Session } from '../auth';
import { IconStudentCard } from './icons/FlaticonIcons';
import { BentoBarChart, BentoDonut, BentoStepBar } from './BentoPrimitives';

interface PresensiStatusCardProps {
  student: Session;
  records: AttendanceRecord[];
}

export const PresensiStatusCard: React.FC<PresensiStatusCardProps> = ({ student, records }) => {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const currentDate = now.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const currentTime = `${now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  })} WIB`;

  const counts = useMemo(() => {
    return records.reduce(
      (acc, record) => {
        if (record.status === 'HADIR') acc.hadir += 1;
        else if (record.status === 'TERLAMBAT') acc.terlambat += 1;
        else if (record.status === 'PERLU_VERIFIKASI_DOSEN') acc.review += 1;
        else acc.tidakSah += 1;
        return acc;
      },
      { hadir: 0, terlambat: 0, review: 0, tidakSah: 0 }
    );
  }, [records]);

  const total = records.length;
  const totalValid = counts.hadir + counts.terlambat;
  const attendanceRate = total > 0 ? Math.round((totalValid / total) * 100) : 0;

  const pct = (count: number) => (total > 0 ? (count / total) * 100 : 0);

  const segments = [
    {
      key: 'hadir',
      label: 'Hadir',
      count: counts.hadir,
      percent: pct(counts.hadir),
      icon: CheckCircle2,
      iconColor: 'text-[var(--green)]',
      highlight: true,
    },
    {
      key: 'terlambat',
      label: 'Terlambat',
      count: counts.terlambat,
      percent: pct(counts.terlambat),
      icon: Clock,
      iconColor: 'text-[var(--orange)]',
      highlight: false,
    },
    {
      key: 'review',
      label: 'Review',
      count: counts.review,
      percent: pct(counts.review),
      icon: ShieldAlert,
      iconColor: 'text-[var(--blue)]',
      highlight: false,
    },
    {
      key: 'tidakSah',
      label: 'Ditolak',
      count: counts.tidakSah,
      percent: pct(counts.tidakSah),
      icon: XCircle,
      iconColor: 'text-[var(--red)]',
      highlight: false,
    },
  ];

  const chartItems = segments.map((seg) => ({
    label: seg.label,
    value: total > 0 ? Math.round(seg.percent) : 12,
    highlight: seg.highlight && seg.count > 0,
  }));

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
      {/* Tile 1: Solar Yellow Profile Hero (Span 5 on md+) */}
      <div className="bento-yellow p-5 sm:p-6 md:col-span-5 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-2">
          <span className="bento-eyebrow">Profil Mahasiswa</span>
          <span className="font-mono text-[11px] font-semibold px-2.5 py-1 rounded-full bg-black/10 tabular-nums">
            {currentTime}
          </span>
        </div>

        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-[#0E0F12] text-[#FFE169] dark:text-[#00D4FF] flex items-center justify-center shrink-0">
            <IconStudentCard className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display font-extrabold text-2xl sm:text-[26px] leading-tight tracking-tight truncate">
              {student.name}
            </h1>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1">
              <span className="font-mono text-xs font-semibold tabular-nums">
                NIM {student.nim}
              </span>
              <span className="opacity-45">•</span>
              <span className="font-sans text-xs opacity-80 truncate">{currentDate}</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-[#0E0F12] text-[#F6F7F9] px-4 py-3">
          <BentoStepBar
            current={total > 0 ? totalValid : 0}
            total={Math.max(1, total)}
            label={total > 0 ? `Kehadiran Sah (${attendanceRate}%)` : 'Belum Ada Catatan'}
          />
        </div>
      </div>

      {/* Tile 2: Obsidian / Jet Black KPI Donut (Span 3 on md+) */}
      <div className="bento-dark p-5 sm:p-6 md:col-span-3 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-2">
          <span className="bento-eyebrow">Kehadiran</span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--bento-dark-soft)] tabular-nums">
            {total} Total
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <BentoDonut
            percent={attendanceRate}
            size={76}
            strokeWidth={7}
            accentColor="var(--bento-cyan)"
            trackColor="#FFFFFF"
            label={`${attendanceRate}%`}
          />
          <div className="text-right min-w-0">
            <div className="font-display font-extrabold text-3xl leading-none tabular-nums">
              {totalValid}
            </div>
            <p className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--bento-dark-soft)] mt-1.5">
              Hadir Sah
            </p>
            <p className="font-sans text-[11px] text-[var(--bento-dark-soft)] mt-0.5">
              {counts.hadir} tepat · {counts.terlambat} telat
            </p>
          </div>
        </div>
      </div>

      {/* Tile 3: Soft Sage Breakdown (Span 4 on md+) */}
      <div className="bento-sage p-5 sm:p-6 md:col-span-4 flex flex-col justify-between gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="bento-eyebrow">Distribusi Status</span>
          <span className="font-mono text-[10.5px] font-semibold text-[var(--soft)] tabular-nums">
            {total} Catatan
          </span>
        </div>

        <BentoBarChart items={chartItems} height={46} variant="pill" />

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-2 gap-2">
          {segments.map((seg) => {
            const Icon = seg.icon;
            return (
              <div
                key={seg.key}
                className="rounded-xl bg-[var(--surface)]/80 border border-[var(--edge)]/15 px-2.5 py-2 flex items-center justify-between gap-1.5 min-w-0"
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${seg.iconColor}`} />
                  <span className="font-mono text-[10px] font-semibold text-[var(--soft)] truncate">
                    {seg.label}
                  </span>
                </span>
                <span className="font-display font-bold text-sm text-[var(--ink)] tabular-nums shrink-0">
                  {seg.count}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
