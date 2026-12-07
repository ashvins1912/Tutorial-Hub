import React from 'react';

const artifacts = [
  ['01','Rail topology and trust boundaries','Physical track graph, service-path versioning, source provenance and explicit offline/online guarantees.'],
  ['02','Cell identity and binary map','Android radio adapter, versioned 18-byte record prototype, signed manifest and measured <10 MiB release report.'],
  ['03','Probabilistic offline locator','Beam/Viterbi candidate trace, uncertainty interval, parallel-track and tunnel failure tests.'],
  ['04','Android offline client','Permission-aware collector, Room queue, cached schedule, atomic map activation and rollback evidence.'],
  ['05','Cloud ingestion and live consensus','Idempotent telemetry, event-time reducer, robust median, contributor-diversity gate and map quality report.'],
  ['06','Production operations dossier','OpenAPI contract, SQL migration, load-test results, SLO dashboard, threat model and incident runbooks.'],
] as const;

function Diagram({ index }: { index: number }) {
  const nodes = [
    ['Cell API','Normalize','Candidate','Track state'],
    ['GPS + Cell','Map match','Cluster','Binary map'],
    ['Observation','Beam search','Filter','Confidence'],
    ['Telephony','Room queue','Local map','Offline UI'],
    ['Kafka','Flink','Redis','API'],
    ['SLO','Load test','Failure','Recovery'],
  ][index];
  return <svg viewBox="0 0 360 132" role="img" aria-label={nodes.join(' to ')} className="h-32 w-full">
    <g fill="none" stroke="#64748b" strokeWidth="1.4">
      {nodes.map((_, i) => i < 3 ? <path key={i} d={`M ${48+i*88} 65 h 34 m -7 -5 7 5 -7 5`} /> : null)}
      {nodes.map((n,i) => <g key={n}><rect x={8+i*88} y="38" width="76" height="54" rx="8" stroke={['#38bdf8','#a78bfa','#34d399','#fbbf24'][i]}/><text x={46+i*88} y="69" textAnchor="middle" fill="#e2e8f0" stroke="none" fontSize="9">{n}</text></g>)}
    </g>
    <text x="180" y="116" textAnchor="middle" fill="#94a3b8" fontSize="9">Evidence-driven engineering artifact</text>
  </svg>;
}

export function AIAcademyOfflineRailwayGallery() {
  return <section aria-labelledby="offline-railway-gallery" className="my-8">
    <div className="mb-4"><p className="text-xs font-bold uppercase tracking-[.18em] text-cyan-600 dark:text-cyan-400">Offline railway tracking capstone</p>
      <h2 id="offline-railway-gallery" className="mt-1 text-xl font-bold text-slate-900 dark:text-white">Six reviewable engineering deliverables</h2>
      <p className="mt-1 max-w-3xl text-sm text-slate-600 dark:text-slate-400">A submission is complete only when source, tests, measurements, assumptions, privacy controls and failure evidence are reviewable.</p></div>
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {artifacts.map(([id,title,evidence], index) => <article key={id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="bg-slate-950 px-3 pt-3"><Diagram index={index}/></div>
        <div className="p-4"><div className="text-[11px] font-bold tracking-widest text-cyan-700 dark:text-cyan-300">ARTIFACT {id}</div>
          <h3 className="mt-2 font-bold text-slate-900 dark:text-white">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{evidence}</p></div>
      </article>)}
    </div>
  </section>;
}
