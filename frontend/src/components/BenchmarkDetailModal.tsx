import React from 'react';
import { X, Play, Loader2, Scale, ShieldCheck } from 'lucide-react';
import type { BenchmarkCase } from '../types';

interface BenchmarkDetailModalProps {
  item: BenchmarkCase;
  onClose: () => void;
  onRun: () => void;
  isRunning: boolean;
}

export const BenchmarkDetailModal: React.FC<BenchmarkDetailModalProps> = ({
  item,
  onClose,
  onRun,
  isRunning,
}) => {
  const scorePct = Math.max(
    0,
    Math.min(100, Math.round(item.face_score <= 1 ? item.face_score * 100 : item.face_score))
  );

  const renderStatusTag = (status: string) => {
    if (status === 'HADIR') return <span className="hlb-tag ok">Hadir</span>;
    if (status === 'TERLAMBAT') return <span className="hlb-tag accent">Terlambat</span>;
    if (status === 'PERLU_VERIFIKASI_DOSEN') {
      return <span className="hlb-tag cyan">Verifikasi Dosen</span>;
    }
    return <span className="hlb-tag warn">{status.replace(/_/g, ' ')}</span>;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-fade-in font-sans">
      <div className="bento-card rounded-3xl max-w-lg w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--line)]">
          <div className="min-w-0">
            <span className="bento-eyebrow">KASUS {item.case_id} • MODUL 13</span>
            <h3 className="font-display font-extrabold text-2xl tracking-tight leading-tight text-[var(--ink)] mt-2">
              {item.name}
            </h3>
            <p className="font-mono text-[11px] text-[var(--soft)] mt-0.5">
              Studi Kasus Evaluasi Kepatuhan UU PDP No. 27/2022
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail kasus"
            className="hlb-theme-btn"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-alt)] p-3 space-y-1.5">
            <span className="font-mono text-[10px] text-[var(--soft)] block uppercase font-semibold">
              Skor Wajah
            </span>
            <span className="font-mono font-bold text-sm text-[var(--ink)] block tabular-nums">
              {item.face_score}
            </span>
            <div className="hlb-progress">
              <div style={{ width: `${scorePct}%` }} />
            </div>
          </div>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-alt)] p-3 flex flex-col justify-center">
            <span className="font-mono text-[10px] text-[var(--soft)] block uppercase font-semibold">
              Jarak GPS
            </span>
            <span className="font-mono font-bold text-sm text-[var(--ink)] block mt-1 tabular-nums">
              {item.distance_meters}m
            </span>
          </div>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-alt)] p-3 flex flex-col justify-center">
            <span className="font-mono text-[10px] text-[var(--soft)] block uppercase font-semibold">
              Telat
            </span>
            <span className="font-mono font-bold text-sm text-[var(--ink)] block mt-1 tabular-nums">
              {item.late_minutes}m
            </span>
          </div>
        </div>

        {/* Condition */}
        <div className="space-y-1.5">
          <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--soft)]">
            Kondisi Lapangan
          </span>
          <p className="text-sm leading-relaxed text-[var(--ink)] bg-[var(--surface-alt)] p-3.5 rounded-2xl border border-[var(--line)]">
            {item.condition_description}
          </p>
        </div>

        {/* Ethical / legal analysis */}
        <div className="space-y-1.5">
          <span className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--soft)]">
            <Scale className="w-3.5 h-3.5 text-[var(--ink)]" />
            <span>Analisis Etis &amp; Hukum</span>
          </span>
          <p className="text-sm leading-relaxed text-[var(--ink)] bg-[var(--surface-alt)] p-3.5 rounded-2xl border border-[var(--line)]">
            {item.ethical_legal_analysis}
          </p>
        </div>

        {/* PDP reference */}
        <div className="bento-sage rounded-2xl p-4 space-y-1.5">
          <span className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink)]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Rujukan Pasal UU PDP</span>
          </span>
          <p className="text-sm leading-relaxed text-[var(--ink)]">
            {item.pdp_article_reference}
          </p>
        </div>

        {/* Status comparison */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-alt)] p-3.5">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-[var(--soft)] mb-2">
              Aturan Kaku (Awal)
            </span>
            <div>{renderStatusTag(item.status_initial)}</div>
          </div>
          <div className="bento-sage rounded-2xl p-3.5">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-[var(--soft)] mb-2">
              Rancangan UU PDP
            </span>
            <div>{renderStatusTag(item.status_uupdp)}</div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--line)]">
          <button
            type="button"
            onClick={onClose}
            className="hlb-btn-secondary font-mono text-xs uppercase tracking-wider px-4 py-2.5 cursor-pointer"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={onRun}
            disabled={isRunning}
            className="hlb-btn-primary flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider px-5 py-2.5 cursor-pointer disabled:opacity-50"
          >
            {isRunning ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            <span>{isRunning ? 'Menjalankan...' : 'Jalankan Simulasi'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
