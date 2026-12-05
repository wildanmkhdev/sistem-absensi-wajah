import React, { useEffect, useState } from 'react';
import { Play, RefreshCw, Scale, X } from 'lucide-react';
import { fetchBenchmark, simulateCase } from '../api';
import { BenchmarkDetailModal } from '../components/BenchmarkDetailModal';
import {
  BentoArrowButton,
  BentoBarChart,
  BentoDonut,
} from '../components/BentoPrimitives';
import type { BenchmarkCase, SimulatedPresensiResponse } from '../types';

export const BenchmarkPage: React.FC = () => {
  const [benchmarkData, setBenchmarkData] = useState<BenchmarkCase[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [runningCaseId, setRunningCaseId] = useState<string | null>(null);
  const [detailItem, setDetailItem] = useState<BenchmarkCase | null>(null);
  const [simulationResult, setSimulationResult] = useState<SimulatedPresensiResponse | null>(null);
  const [simulationError, setSimulationError] = useState<string | null>(null);

  const loadBenchmark = async () => {
    setIsLoading(true);
    try {
      const data = await fetchBenchmark();
      setBenchmarkData(data);
    } catch (err) {
      console.error('Error fetching benchmark data', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadBenchmark();
  }, []);

  const runSimulation = async (item: BenchmarkCase) => {
    setRunningCaseId(item.case_id);
    setSimulationError(null);
    try {
      const res = await simulateCase(item.case_id);
      setSimulationResult(res);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan tidak dikenal.';
      setSimulationError(`Simulasi gagal: ${message}`);
    } finally {
      setRunningCaseId(null);
    }
  };

  const handleRunFromDetail = () => {
    if (!detailItem) return;
    const item = detailItem;
    setDetailItem(null);
    void runSimulation(item);
  };

  const renderStatusTag = (status: string) => {
    if (status === 'HADIR') {
      return <span className="hlb-tag ok">Hadir</span>;
    }
    if (status === 'TERLAMBAT') {
      return <span className="hlb-tag accent">Terlambat</span>;
    }
    if (status === 'PERLU_VERIFIKASI_DOSEN' || status === 'OVERSIGHT') {
      return <span className="hlb-tag cyan">Oversight</span>;
    }
    return <span className="hlb-tag warn">Ditolak</span>;
  };

  const toScorePercent = (score: number) => {
    const raw = score <= 1 ? score * 100 : score;
    return Math.max(0, Math.min(100, Math.round(raw)));
  };

  const totalCases = benchmarkData.length;
  const oversightCount = benchmarkData.filter(
    (item) =>
      item.requires_human_oversight || item.status_uupdp === 'PERLU_VERIFIKASI_DOSEN'
  ).length;
  const autoCount = Math.max(0, totalCases - oversightCount);
  const avgScore =
    totalCases > 0
      ? Math.round(
          benchmarkData.reduce((acc, item) => acc + toScorePercent(item.face_score), 0) /
            totalCases
        )
      : 0;

  const barItems = benchmarkData.map((item) => {
    const scorePct = toScorePercent(item.face_score);
    const isOversightOrHigh =
      item.requires_human_oversight ||
      item.status_uupdp === 'PERLU_VERIFIKASI_DOSEN' ||
      scorePct >= 85;
    return {
      label: item.case_id,
      value: scorePct,
      highlight: isOversightOrHigh,
    };
  });

  return (
    <div className="space-y-5 max-w-6xl mx-auto font-sans">
      {/* Top Asymmetric Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Hero Tile (.bento-dark, span 5) */}
        <div className="bento-dark lg:col-span-5 p-6 flex flex-col justify-between gap-5">
          <div>
            <span className="bento-eyebrow">MODUL 13 • UU PDP</span>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight leading-[1.15] mt-3">
              Matriks Evaluasi M1–M6
            </h1>
            <p className="text-sm text-[var(--soft)] mt-2 leading-relaxed">
              Komparasi aturan kaku vs prinsip Human Oversight UU PDP No. 27/2022 Pasal 10 ayat (1) &amp; Pasal 34 ayat (2).
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 flex-wrap pt-2 border-t border-white/10">
            <span className="font-mono text-[11px] text-[var(--soft)]">
              Ambang M13 ≥0.85 • Live ≥0.55
            </span>
            <button
              type="button"
              onClick={() => void loadBenchmark()}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-mono font-semibold uppercase tracking-wider bg-[var(--bento-cyan)] text-[#0A0C0F] hover:opacity-90 active:scale-[0.98] transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Segarkan</span>
            </button>
          </div>
        </div>

        {/* Donut KPI Tile (.bento-yellow, span 3) */}
        <div className="bento-yellow lg:col-span-3 p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="bento-eyebrow">AVG FACE SCORE</span>
          </div>

          <div className="flex items-center justify-between gap-3 my-1">
            <div>
              <div className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight leading-none tabular-nums">
                {totalCases > 0 ? `${avgScore}%` : '—'}
              </div>
              <p className="font-mono text-[11px] text-[var(--soft)] mt-2">
                {totalCases || 6} Skenario Uji
              </p>
            </div>
            <BentoDonut
              percent={avgScore}
              size={74}
              strokeWidth={7}
              accentColor="#0E0F12"
              trackColor="#0E0F12"
              label={totalCases > 0 ? `${avgScore}%` : '—'}
            />
          </div>

          <div className="text-[11px] font-mono text-[var(--soft)] pt-2 border-t border-black/15">
            Dry-run tanpa mengubah presensi riil
          </div>
        </div>

        {/* Bar Chart Tile (.bento-sage, span 4) */}
        <div className="bento-sage lg:col-span-4 p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="bento-eyebrow">SIMILARITY M1–M6</span>
            <span className="font-mono text-xs font-bold tabular-nums text-[var(--ink)]">
              {totalCases > 0 ? `${oversightCount}/${totalCases}` : '3/6'} Oversight
            </span>
          </div>

          <div className="space-y-1.5">
            {barItems.length > 0 ? (
              <>
                <BentoBarChart items={barItems} height={76} variant="outlined" />
                <div className="flex items-center gap-1.5 w-full">
                  {barItems.map((item) => (
                    <span
                      key={item.label}
                      className="flex-1 text-center font-mono text-[10px] font-semibold text-[var(--soft)] tabular-nums"
                    >
                      {item.label}
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-[94px] flex items-center justify-center font-mono text-xs text-[var(--soft)]">
                {isLoading ? 'Memuat grafik skor...' : 'Belum ada data kasus'}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--line)] font-mono text-[11px] text-[var(--soft)]">
            <span>
              Oversight: <strong className="text-[var(--ink)] tabular-nums">{totalCases > 0 ? oversightCount : 3}</strong>
            </span>
            <span>
              Otomatis: <strong className="text-[var(--ink)] tabular-nums">{totalCases > 0 ? autoCount : 3}</strong>
            </span>
          </div>
        </div>
      </div>

      {simulationError && (
        <div className="hlb-alert danger flex items-center justify-between gap-3 p-4 text-sm font-medium text-[var(--ink)]">
          <span>{simulationError}</span>
          <button
            type="button"
            onClick={() => setSimulationError(null)}
            className="hlb-btn-secondary text-[11px] font-mono uppercase tracking-wider px-3 py-1.5 cursor-pointer shrink-0"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Clean Bento Evaluation Table */}
      <div className="bento-card overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="bento-eyebrow">EVALUASI KEBIJAKAN</span>
            <h2 className="font-display font-bold text-lg text-[var(--ink)] tracking-tight">
              Perbandingan Rigid vs UU PDP
            </h2>
          </div>
          <span className="hlb-tag neutral font-mono">
            Dry-Run Simulation
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="hlb-table w-full text-left text-sm">
            <thead>
              <tr>
                <th className="px-6 py-3.5">Kasus</th>
                <th className="px-4 py-3.5">Mahasiswa</th>
                <th className="px-4 py-3.5 min-w-[170px]">Skor Wajah</th>
                <th className="px-3 py-3.5 text-center">Jarak GPS</th>
                <th className="px-3 py-3.5 text-center">Telat</th>
                <th className="px-3 py-3.5 text-center">Aturan Kaku</th>
                <th className="px-3 py-3.5 text-center">UU PDP</th>
                <th className="px-6 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {benchmarkData.map((item) => {
                const isRunning = runningCaseId === item.case_id;
                const scorePct = toScorePercent(item.face_score);
                const isPassedOrProtected =
                  item.status_uupdp === 'HADIR' ||
                  item.status_uupdp === 'PERLU_VERIFIKASI_DOSEN';

                return (
                  <tr key={item.case_id}>
                    <td className="px-6 py-3.5">
                      <span className="font-display font-extrabold text-lg text-[var(--ink)] tracking-tight tabular-nums">
                        {item.case_id}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-[var(--ink)]">{item.name}</div>
                      <div className="text-xs text-[var(--soft)] font-mono">NIM {item.nim}</div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="hlb-progress flex-1 min-w-[76px]">
                          <div style={{ width: `${scorePct}%` }} />
                        </div>
                        <span className="font-mono text-xs font-semibold text-[var(--ink)] tabular-nums w-11 text-right">
                          {item.face_score}
                        </span>
                      </div>
                    </td>

                    <td className="px-3 py-3.5 text-center font-mono text-xs text-[var(--soft)] tabular-nums">
                      {item.distance_meters}m
                    </td>

                    <td className="px-3 py-3.5 text-center font-mono text-xs text-[var(--soft)] tabular-nums">
                      {item.late_minutes}m
                    </td>

                    <td className="px-3 py-3.5 text-center whitespace-nowrap">
                      {renderStatusTag(item.status_initial)}
                    </td>

                    <td
                      className={`px-3 py-3.5 text-center whitespace-nowrap ${
                        isPassedOrProtected ? 'bg-[var(--surface-alt)]/60' : ''
                      }`}
                    >
                      {renderStatusTag(item.status_uupdp)}
                    </td>

                    <td className="px-6 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void runSimulation(item)}
                          disabled={isRunning || runningCaseId !== null}
                          className="hlb-btn-primary text-xs font-mono uppercase tracking-wider px-3.5 py-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <Play className="w-3 h-3" />
                          <span>{isRunning ? 'Menguji...' : 'Uji'}</span>
                        </button>
                        <BentoArrowButton
                          onClick={() => setDetailItem(item)}
                          ariaLabel={`Buka detail kasus ${item.case_id}`}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {detailItem && (
        <BenchmarkDetailModal
          item={detailItem}
          onClose={() => setDetailItem(null)}
          onRun={handleRunFromDetail}
          isRunning={runningCaseId === detailItem.case_id}
        />
      )}

      {/* Modal Hasil Simulasi Dry-Run */}
      {simulationResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-fade-in">
          <div className="bento-card rounded-3xl max-w-lg w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--line)]">
              <div>
                <span className="bento-eyebrow">
                  HASIL SIMULASI • KASUS {simulationResult.case_id}
                </span>
                <h3 className="font-display font-extrabold text-2xl text-[var(--ink)] tracking-tight mt-2 leading-tight">
                  {simulationResult.name}
                </h3>
                <p className="font-mono text-xs text-[var(--soft)] mt-0.5">
                  NIM {simulationResult.nim}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSimulationResult(null)}
                aria-label="Tutup"
                className="hlb-theme-btn"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-alt)] p-3.5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--soft)] block">
                  Aturan Kaku
                </span>
                <div className="mt-2">{renderStatusTag(simulationResult.status_awal)}</div>
              </div>

              <div className="bento-sage rounded-2xl p-3.5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--soft)] block">
                  Kepatuhan UU PDP
                </span>
                <div className="mt-2 font-mono font-bold text-xs text-[var(--ink)]">
                  {simulationResult.status_uupdp.replace(/_/g, ' ')}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-alt)] p-4 space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-wider font-semibold text-[var(--soft)] block">
                Penjelasan Sistem
              </span>
              <p className="text-[var(--ink)] leading-relaxed text-sm">
                {simulationResult.decision_reason}
              </p>
            </div>

            <div className="bento-sage rounded-2xl p-4 space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-wider font-semibold text-[var(--ink)] flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5" />
                <span>Rujukan Hukum UU PDP</span>
              </span>
              <p className="text-[var(--ink)] leading-relaxed text-sm">
                {simulationResult.legal_basis}
              </p>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => setSimulationResult(null)}
                className="hlb-btn-primary w-full h-11 text-xs font-mono uppercase tracking-wider cursor-pointer"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
