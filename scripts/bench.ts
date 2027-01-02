import { performance } from 'node:perf_hooks';
import { buildClinicalReport, calculatePhenoAge } from '../src/lib/clinical/engine';
import { parseLabReportText, SAMPLE_CN_REPORT, SAMPLE_US_REPORT } from '../src/lib/clinical/parser';

const SAMPLE_PANEL = {
  age: 42,
  sex: 'male' as const,
  valuesSi: {
    albumin: 43.0,
    creatinine: 82.0,
    glucose: 5.4,
    crp: 1.8,
    lymphocytePct: 28.0,
    mcv: 91.5,
    rdw: 13.4,
    alp: 76.0,
    wbc: 6.4,
    hba1c: 5.45,
    fastingInsulin: 48.0,
    triglycerides: 1.45,
    hdl: 1.25,
    ldl: 2.65,
    totalCholesterol: 4.55,
    apob: 0.92,
    ast: 24,
    alt: 29,
    platelets: 235,
    neutrophilPct: 60.5,
  },
};

const COMBINED_REPORT = `${SAMPLE_CN_REPORT}\n${SAMPLE_US_REPORT}`;

function bench(name: string, iterations: number, fn: () => unknown) {
  // Warm up JIT
  for (let i = 0; i < 200; i += 1) fn();

  const t0 = performance.now();
  let sink = 0;
  for (let i = 0; i < iterations; i += 1) {
    const res = fn();
    if (res) sink += 1;
  }
  const elapsedMs = performance.now() - t0;
  const opsPerSec = Math.round((iterations / elapsedMs) * 1000);
  const usPerOp = Number(((elapsedMs * 1000) / iterations).toFixed(2));
  return { name, iterations, elapsedMs: Number(elapsedMs.toFixed(2)), opsPerSec, usPerOp, sink };
}

const results = [
  bench('calculatePhenoAge', 10_000, () => calculatePhenoAge(SAMPLE_PANEL)),
  bench('buildClinicalReport', 5_000, () => buildClinicalReport(SAMPLE_PANEL)),
  bench('parseLabReportText(CN+US)', 2_000, () => parseLabReportText(COMBINED_REPORT, 'SI')),
];

console.log('=== VelaBio Clinical Benchmark ===');
for (const r of results) {
  console.log(
    `${r.name.padEnd(28)} ${String(r.opsPerSec).padStart(10)} ops/sec | ${String(r.usPerOp).padStart(8)} µs/op | ${r.elapsedMs} ms (${r.iterations} runs)`
  );
}
console.log(JSON.stringify({ timestamp: new Date().toISOString(), results }));
